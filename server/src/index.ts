import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import detectPort from 'detect-port';
import settingsRouter from './routes/settings';
import purchaseOrdersRouter from './routes/purchaseOrders';
import vendorsRouter from './routes/vendors';
import otpRouter from './routes/otp';
import authRouter from './routes/auth';

dotenv.config();

const app = express();
const DEFAULT_PORT = Number(process.env.PORT) || 4000;
const MONGO_URI = process.env.MONGO_URI || '';

// ─── CORS ──────────────────────────────────────────────────────────────────
// In production, restrict to the deployed frontend URL via ALLOWED_ORIGIN env var.
// In development, allow all origins.
const allowedOrigin = process.env.ALLOWED_ORIGIN || '*';
app.use(
  cors({
    origin: allowedOrigin === '*' ? '*' : [allowedOrigin],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: allowedOrigin !== '*',
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// ─── Health Check ───────────────────────────────────────────────────────────
app.get('/', (_req, res) => {
  res.json({ message: 'SupplyFlow API is running.' });
});

app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    message: 'SupplyFlow API is running',
    timestamp: new Date().toISOString(),
    db: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  });
});

// ─── Routes ─────────────────────────────────────────────────────────────────
app.use('/api/admin/settings', settingsRouter);
app.use('/api/purchase-orders', purchaseOrdersRouter);
app.use('/api/vendors', vendorsRouter);
app.use('/api/otp', otpRouter);
app.use('/api/auth', authRouter);

// ─── 404 handler ────────────────────────────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Global error handler ───────────────────────────────────────────────────
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// ─── Startup ─────────────────────────────────────────────────────────────────
(async () => {
  try {
    if (!MONGO_URI) {
      console.warn('⚠️  MONGO_URI not set. Server will run without database connection.');
    } else {
      await mongoose.connect(MONGO_URI);
      console.log('✅ Connected to MongoDB');
    }

    const availablePort = await detectPort(DEFAULT_PORT);

    if (availablePort !== DEFAULT_PORT) {
      console.warn(`⚠️  Port ${DEFAULT_PORT} is in use. Using ${availablePort} instead.`);
    }

    app.listen(availablePort, () => {
      console.log(`🚀 Server listening on port ${availablePort}`);
      if (allowedOrigin !== '*') {
        console.log(`🔒 CORS restricted to: ${allowedOrigin}`);
      }
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
})();
