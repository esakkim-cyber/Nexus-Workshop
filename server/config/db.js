const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

let memoryServer = null;
let usingMemory = false;

/**
 * Connection options tuned for production resilience against a managed
 * cluster (e.g. MongoDB Atlas): a bounded connection pool, warm connections,
 * aggressive-but-sane timeouts, and retryable writes/reads.
 *
 * TLS is intentionally left at the driver default — certificate validation is
 * never disabled, and `tlsAllowInvalidCertificates` is never used.
 */
const MONGOOSE_OPTIONS = {
  appName: 'nexus-workspace',
  maxPoolSize: Number(process.env.MONGODB_MAX_POOL) || 10,
  minPoolSize: Number(process.env.MONGODB_MIN_POOL) || 2,
  maxIdleTimeMS: 30000,
  serverSelectionTimeoutMS: Number(process.env.MONGODB_SERVER_SELECTION_MS) || 8000,
  connectTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  heartbeatFrequencyMS: 10000,
  retryWrites: true,
  retryReads: true,
};

/** Masks the credentials in a connection string before it reaches the logs. */
const redact = (value) => String(value).replace(/\/\/([^@]+)@/, '//***:***@');

/** Removes credentials from any driver message that may embed the URI. */
const safeMessage = (message) => redact(String(message || '')).replace(/\s+/g, ' ').trim().slice(0, 300);

/**
 * Classifies a connection failure into an actionable category. The driver
 * surfaces many causes through the same generic "server selection" wrapper,
 * so we inspect the underlying message/code to point at the real fix.
 */
const classifyDbError = (err) => {
  const raw = [err && err.message, err && err.cause && err.cause.message, err && err.code]
    .filter(Boolean)
    .join(' ');
  const code = (err && (err.code || (err.cause && err.cause.code))) || '';

  if (/querySrv|ENOTFOUND|EAI_AGAIN|ENODATA/i.test(raw) || ['ENOTFOUND', 'EAI_AGAIN', 'ENODATA'].includes(code)) {
    return {
      kind: 'DNS',
      hint: 'The cluster hostname could not be resolved. Verify the SRV hostname in MONGODB_URI and that this network permits SRV/DNS lookups.',
    };
  }
  if (/authentication failed|bad auth|scram|auth error/i.test(raw)) {
    return {
      kind: 'AUTH',
      hint: 'Atlas rejected the credentials. Verify the database user and password in MONGODB_URI (percent-encode special characters) and that the user exists in this project.',
    };
  }
  if (/alert number 80|internal error|ssl3_read_bytes|tlsv1|self[- ]signed|certificate/i.test(raw)) {
    return {
      kind: 'TLS/NETWORK_ACCESS',
      hint: 'Atlas refused the TLS handshake. This normally means the source IP is not permitted in Atlas → add this host to Network Access (use 0.0.0.0/0 for Render\'s free tier).',
    };
  }
  if (/whitelist|not allowed to access|ip address/i.test(raw)) {
    return {
      kind: 'NETWORK_ACCESS',
      hint: 'The source IP is not on the Atlas allowlist. Add this host in Atlas → Security → Network Access.',
    };
  }
  if (/ECONNREFUSED/i.test(raw) || code === 'ECONNREFUSED') {
    return {
      kind: 'REFUSED',
      hint: 'The connection was refused. Confirm the cluster is running and that MONGODB_URI points at the correct host/port.',
    };
  }
  if (/timed out|server selection|serverSelection/i.test(raw)) {
    return {
      kind: 'SERVER_SELECTION',
      hint: 'No cluster member responded in time (network/firewall/allowlist or a paused cluster). Confirm the cluster is running and reachable from this host.',
    };
  }
  return {
    kind: 'UNKNOWN',
    hint: 'Unclassified connection failure — see the driver message logged above.',
  };
};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Exponential backoff with a small jitter and a hard cap. Backoff (rather than
 * a fixed delay) avoids hammering Atlas during a transient outage while still
 * recovering quickly when the cluster is healthy again.
 */
const backoffDelay = (attempt, base = 500, cap = 10000) => {
  const exponential = Math.min(cap, base * 2 ** (attempt - 1));
  return exponential + Math.floor(Math.random() * 250);
};

/**
 * Attempts to connect, retrying with exponential backoff. Atlas failovers and
 * cold starts are often transient, so a few retries improve startup
 * reliability without hanging indefinitely.
 */
const connectWithRetry = async (uri, attempts) => {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      await mongoose.connect(uri, MONGOOSE_OPTIONS);
      return;
    } catch (err) {
      lastError = err;
      const { kind } = classifyDbError(err);
      if (attempt < attempts) {
        const delay = backoffDelay(attempt);
        console.warn(
          `[db] Connection attempt ${attempt}/${attempts} failed (${kind}: ${safeMessage(err.message)}). Retrying in ${delay}ms…`
        );
        await sleep(delay);
      }
    }
  }
  throw lastError;
};

/**
 * Connect to MongoDB.
 * Uses MONGODB_URI when available. If it is missing or unreachable, it falls
 * back to an in-memory MongoDB instance so the app runs locally with zero
 * external configuration. In production a reachable database is mandatory, so
 * an unreachable URI fails loudly instead of silently using ephemeral storage.
 */
const connectDB = async () => {
  mongoose.connection.on('error', (err) => {
    console.error('[db] MongoDB connection error:', safeMessage(err.message));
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
    const attempts = Number(process.env.DB_CONNECT_ATTEMPTS) || (isProduction ? 5 : 3);
    try {
      await connectWithRetry(uri, attempts);
      console.log(
        `[db] Connected to MongoDB at ${redact(uri)} (pool ${MONGOOSE_OPTIONS.minPoolSize}-${MONGOOSE_OPTIONS.maxPoolSize})`
      );
      return { usingMemory: false };
    } catch (err) {
      const { kind, hint } = classifyDbError(err);
      console.error(`[db] Could not reach MONGODB_URI after ${attempts} attempts → ${kind}`);
      console.error(`[db]   ${hint}`);
      console.error(`[db]   Driver said: ${safeMessage(err.message)}`);

      if (isProduction) {
        // Never run production on an ephemeral database: surface the classified
        // cause instead of falling through to a missing dev dependency.
        throw new Error(`MongoDB is unreachable in production (${kind}). ${hint}`);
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
    console.warn(`[db] Persistent in-memory MongoDB failed (${safeMessage(err.message)}). Using ephemeral storage.`);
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

module.exports = { connectDB, disconnectDB, isUsingMemory, MONGOOSE_OPTIONS, classifyDbError };
