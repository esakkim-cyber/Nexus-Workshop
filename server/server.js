require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');

const { connectDB } = require('./config/db');
const { ensureSeedData } = require('./utils/seedData');
const { notFound, errorHandler } = require('./middleware/error');
const { apiLimiter } = require('./middleware/rateLimiter');
const { csrfProtection, allowedOrigins } = require('./middleware/security');
const ApiError = require('./utils/ApiError');

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const userRoutes = require('./routes/userRoutes');
const aiRoutes = require('./routes/aiRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

// Behind a reverse proxy in production (needed for secure cookies + rate limits).
app.set('trust proxy', 1);

// Security headers.
app.use(helmet());

// CORS — only trusted origins, credentials enabled for cookie auth.
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins().includes(origin)) return callback(null, true);
      return callback(new ApiError(403, 'Origin not allowed by CORS policy'));
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());

if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// Basic abuse protection across the API.
app.use('/api', apiLimiter);

// CSRF guard for cookie-based, state-changing requests.
app.use(csrfProtection);

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Nexus Workspace API is running',
    data: { env: process.env.NODE_ENV || 'development', timestamp: new Date().toISOString() },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/users', userRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/notifications', notificationRoutes);

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5001;

const start = async () => {
  if (!process.env.JWT_SECRET) {
    if (process.env.NODE_ENV === 'production') {
      console.error('[fatal] JWT_SECRET must be configured in production.');
      process.exit(1);
    }
    process.env.JWT_SECRET = 'dev-only-insecure-secret-change-me';
    console.warn('[security] JWT_SECRET is not set — using an insecure development default.');
  }

  await connectDB();

  // Demo accounts and sample tasks are development-only. In production the
  // server never auto-creates credentials — seed explicitly with `npm run seed`.
  if (process.env.NODE_ENV !== 'production') {
    await ensureSeedData();
  }

  app.listen(PORT, () => {
    console.log(`[server] Nexus Workspace API listening on http://localhost:${PORT}`);
  });
};

if (require.main === module) {
  start().catch((err) => {
    console.error('[fatal] Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = app;
