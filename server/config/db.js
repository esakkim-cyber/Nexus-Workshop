const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

let memoryServer = null;
let usingMemory = false;

/**
 * Connection options tuned for production resilience against a managed
 * cluster (e.g. MongoDB Atlas): a bounded connection pool, warm connections,
 * aggressive-but-sane timeouts, and retryable writes/reads.
 */
const MONGOOSE_OPTIONS = {
  maxPoolSize: Number(process.env.MONGODB_MAX_POOL) || 10,
  minPoolSize: Number(process.env.MONGODB_MIN_POOL) || 2,
  maxIdleTimeMS: 30000,
  serverSelectionTimeoutMS: 8000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  heartbeatFrequencyMS: 10000,
  retryWrites: true,
  retryReads: true,
};

/**
 * Attempts to connect, retrying with linear backoff. Atlas/cluster failovers
 * are usually transient, so a few retries significantly improve startup
 * reliability without hanging indefinitely.
 */
const connectWithRetry = async (uri, attempts = 3) => {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await mongoose.connect(uri, MONGOOSE_OPTIONS);
      return;
    } catch (err) {
      lastError = err;
      if (attempt < attempts) {
        const delay = 1000 * attempt;
        console.warn(
          `[db] Connection attempt ${attempt}/${attempts} failed (${err.message}). Retrying in ${delay}ms…`
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }
  }
  throw lastError;
};

/**
 * Connect to MongoDB.
 * Uses MONGODB_URI when available. If it is missing or unreachable, it falls
 * back to an in-memory MongoDB instance so the app runs locally with zero
 * external configuration. The in-memory instance persists to disk so data
 * survives dev-server restarts.
 */
const connectDB = async () => {
  mongoose.connection.on('error', (err) => {
    console.error('[db] MongoDB connection error:', err.message);
  });
  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected');
  });
  mongoose.connection.on('reconnected', () => {
    console.log('[db] MongoDB reconnected');
  });

  const uri = process.env.MONGODB_URI;
  const isProduction = process.env.NODE_ENV === 'production';

  if (uri) {
    try {
      await connectWithRetry(uri);
      console.log(
        `[db] Connected to MongoDB at ${redact(uri)} (pool ${MONGOOSE_OPTIONS.minPoolSize}-${MONGOOSE_OPTIONS.maxPoolSize})`
      );
      return { usingMemory: false };
    } catch (err) {
      console.error(`[db] Could not reach MONGODB_URI (${err.message}).`);
      if (isProduction) {
        // Never silently run production on an ephemeral database: surface a
        // clear, actionable error instead of crashing later on a missing module.
        throw new Error(
          'MONGODB_URI is unreachable in production. Verify the connection string and ensure this host is allowed in your MongoDB Atlas Network Access (IP allowlist).'
        );
      }
      console.warn('[db] Falling back to in-memory MongoDB for local development.');
    }
  } else if (isProduction) {
    throw new Error('MONGODB_URI must be configured in production.');
  } else {
    console.warn('[db] MONGODB_URI is not set. Starting in-memory MongoDB for local development.');
  }

  // The in-memory fallback relies on `mongodb-memory-server`, which is a
  // devDependency and therefore not installed in production. Guard the require
  // so a missing module reports a clear reason instead of MODULE_NOT_FOUND.
  let MongoMemoryServer;
  try {
    ({ MongoMemoryServer } = require('mongodb-memory-server'));
  } catch {
    throw new Error(
      'In-memory MongoDB fallback is unavailable (mongodb-memory-server is not installed) and no reachable MONGODB_URI was provided.'
    );
  }
  const dataDir = process.env.MEMORY_DB_PATH || path.join(__dirname, '..', '.mongo-data');

  try {
    // mongodb-memory-server requires the dbPath directory to already exist.
    fs.mkdirSync(dataDir, { recursive: true });
    memoryServer = await MongoMemoryServer.create({
      instance: { dbName: 'nexus_workspace', dbPath: dataDir, storageEngine: 'wiredTiger' },
    });
  } catch (err) {
    console.warn(`[db] Persistent in-memory MongoDB failed (${err.message}). Using ephemeral storage.`);
    memoryServer = await MongoMemoryServer.create({ instance: { dbName: 'nexus_workspace' } });
  }

  const memUri = memoryServer.getUri('nexus_workspace');
  await mongoose.connect(memUri);
  usingMemory = true;
  console.log('[db] In-memory MongoDB is ready (development fallback).');
  return { usingMemory: true };
};

const disconnectDB = async () => {
  await mongoose.connection.close();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

const isUsingMemory = () => usingMemory;

const redact = (value) => value.replace(/\/\/([^@]+)@/, '//***:***@');

module.exports = { connectDB, disconnectDB, isUsingMemory, MONGOOSE_OPTIONS };
