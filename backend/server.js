import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import connectDB from './config/db.js';
import errorHandler from './middleware/errorHandler.js';
import testsRouter from './routes/tests.js';
import eventsRouter from './routes/events.js';
import analyticsRouter from './routes/analytics.js';
import authRouter from './routes/auth.js';

dotenv.config();
connectDB();

const app = express();
const isProd = process.env.NODE_ENV === 'production';

// Security Headers
app.use(helmet({
  crossOriginResourcePolicy: false,
  contentSecurityPolicy: false,
}));

// Mongo Injection Prevention
app.use(mongoSanitize());

// Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,       // 15 minutes
  max: isProd ? 100 : 1000,       // 100 (prod), 1000 (dev)
  message: { success: false, message: 'Too many requests, try again later' },
});

const eventLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,        // 1 minute
  max: isProd ? 60 : 500,         // SDK events: 60/min in prod
  message: { success: false, message: 'Rate limit exceeded' },
});

// CORS
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);

app.use(cors({
  origin: isProd
    ? (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)
            || process.env.SDK_ALLOWED_ORIGINS === '*') {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      }
    : true,
  credentials: true,
}));

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Static SDK File
app.use('/sdk', express.static('public/sdk'));

// Routes
app.use('/api/auth', authRouter);
app.use('/api/tests', apiLimiter, testsRouter);
app.use('/api/events', eventLimiter, eventsRouter);
app.use('/api/analytics', apiLimiter, analyticsRouter);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', env: process.env.NODE_ENV || 'development', timestamp: new Date() });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🔗 SDK available at: http://localhost:${PORT}/sdk/ab-test.js`);
  if (!isProd && !process.env.JWT_SECRET) {
    console.log(`🔓 Auth bypassed in development (no JWT_SECRET set)`);
    console.log(`   Set JWT_SECRET in .env to enable authentication`);
  }
});