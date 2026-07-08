import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';

import carsRouter from './routes/cars.js';
import uploadRouter from './routes/upload.js';
import inquiriesRouter from './routes/inquiries.js';
import sellRouter from './routes/sell.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// --- CORS ---
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173')
  .split(',')
  .map(o => o.trim());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use(express.json({ limit: '2mb' }));

// --- Rate limiting on public write endpoints (inquiries) to prevent spam ---
const inquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // max 10 inquiries per IP per window
  message: { error: 'Too many submissions. Please try again later.' },
});
app.use('/api/inquiries', inquiryLimiter);

const sellLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5, // max 5 sell submissions per IP per hour (each includes up to 6 images)
  message: { error: 'Too many submissions. Please try again later.' },
});
app.use('/api/sell', sellLimiter);

const sellUploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // generous enough for retries across up to 6 images, still spam-resistant
  message: { error: 'Too many image uploads. Please try again later.' },
});
app.use('/api/upload/sell', sellUploadLimiter);

// --- Routes ---
app.use('/api/cars', carsRouter);
app.use('/api/upload', uploadRouter);
app.use('/api/inquiries', inquiriesRouter);
app.use('/api/sell', sellRouter);

// --- Health check (useful for Render) ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --- 404 handler ---
app.use('/api', (req, res) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// --- Global error handler ---
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ error: 'Something went wrong on the server.' });
});

app.listen(PORT, () => {
  console.log(`🚗 Bright Cars API running on port ${PORT}`);
});
