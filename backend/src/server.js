import cors from 'cors';
import 'dotenv/config';
import express from 'express';
import { connectDB } from './config/db.js';
import { requestLogger } from './middleware/requestLogger.js';
import authRoutes from './routes/authRoutes.js';
import hubRoutes from './routes/hubRoutes.js';
import parcelRoutes from './routes/parcelRoutes.js';
import { ensureSeedData } from './seed.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json());
app.use(requestLogger);

app.get('/api/v1/health', (req, res) => {
  res.json({ status: 'ok', service: 'SwiftParcel API' });
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/hubs', hubRoutes);
app.use('/api/v1/parcels', parcelRoutes);

// Central error handler (handles Mongoose validation & duplicate key errors)
app.use((err, req, res, _next) => {
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'Duplicate record already exists' });
  }
  console.error(err);
  return res
    .status(err.status || 500)
    .json({ message: err.message || 'Internal server error' });
});

async function startServer() {
  await connectDB();
  await ensureSeedData();
  app.listen(PORT, () => {
    console.log(`SwiftParcel API running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SwiftParcel API:', err);
  process.exit(1);
});
