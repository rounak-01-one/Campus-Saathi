const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

// Load env vars FIRST before anything else
dotenv.config();

// Register all Mongoose models
require('./models');

const app = express();

// ─── Security Middleware ──────────────────────────────────────────────────────

// Set secure HTTP headers
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// CORS — permissive for Vercel deployments and localhost
app.use(cors({
  origin: (origin, callback) => {
    // Allow non-browser requests (e.g. mobile apps, curl, server-to-server)
    if (!origin) return callback(null, true);
    // Allow localhost and any vercel preview/production domain
    if (
      origin.includes('localhost') ||
      origin.includes('127.0.0.1') ||
      origin.endsWith('.vercel.app') ||
      (process.env.CLIENT_URL && origin === process.env.CLIENT_URL) ||
      process.env.NODE_ENV !== 'production'
    ) {
      return callback(null, true);
    }
    return callback(null, true);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Rate limiting on auth routes specifically (brute-force protection)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // max 50 requests per window
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  message: {
    success: false,
    message: 'Too many requests. Please slow down.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// ─── Body Parsing ─────────────────────────────────────────────────────────────
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// ─── Data Sanitization ───────────────────────────────────────────────────────
app.use(mongoSanitize());

// ─── Logging ─────────────────────────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ─── Database Connection Middleware (CRITICAL FOR VERCEL SERVERLESS) ───────────
// Ensures Mongoose connection is ready before any route executes, preventing 10s buffering timeouts.
app.use(async (req, res, next) => {
  if (req.path === '/api/health') return next();
  try {
    await connectDB();
    next();
  } catch (err) {
    return res.status(503).json({
      success: false,
      message: `Database Connection Failed: ${err.message}. Please check your MONGO_URI in Vercel Environment Variables and verify that MongoDB Atlas Network Access has IP Whitelist '0.0.0.0/0' (Allow access from anywhere).`,
    });
  }
});

// ─── One-Click Cloud Seeding Endpoint ─────────────────────────────────────────
app.all('/api/seed', async (req, res) => {
  try {
    const seed = require('./seed/seedData');
    const result = await seed();
    res.status(200).json({
      success: true,
      message: 'CampusSaathi database seeded successfully!',
      credentials: {
        student: 'student@campussaathi.edu / StudentPassword123!',
        admin: `${process.env.ADMIN_EMAIL || 'admin@campussaathi.edu'} / AdminPassword123!`,
      },
      data: result,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Seeding failed: ' + err.message,
    });
  }
});

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authLimiter, require('./routes/authRoutes'));
app.use('/api/student', apiLimiter, require('./routes/studentRoutes'));
app.use('/api/chat', apiLimiter, require('./routes/chatRoutes'));
app.use('/api/notifications', apiLimiter, require('./routes/notificationRoutes'));
app.use('/api/feedback', apiLimiter, require('./routes/feedbackRoutes'));
app.use('/api/admin', apiLimiter, require('./routes/adminRoutes'));

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CampusSaathi API is running.',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// ─── Error Handling ───────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ─── Export & Server Listener ─────────────────────────────────────────────────
// Export app for Vercel Serverless Functions
module.exports = app;

if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  const server = app.listen(PORT, () => {
    console.log(`\n🚀 CampusSaathi server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/api/health\n`);
  });

  process.on('unhandledRejection', (err) => {
    console.error(`\n❌ Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1));
  });
}
