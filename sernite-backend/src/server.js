import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import mongoose from 'mongoose';
import routes from './routes.js';

const { PORT = 5000, MONGO_URI, JWT_SECRET, CLIENT_URL } = process.env;
if (!JWT_SECRET) throw new Error('Set JWT_SECRET in .env');
mongoose.set('sanitizeFilter', true);

const app = express();
app.set('trust proxy', 1);
const allowedOrigins = (process.env.CLIENT_URLS || CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
app.use(helmet(), cors({
  origin(origin, callback) {
    callback(null, !origin || allowedOrigins.includes(origin));
  },
}), express.json({ limit: '100kb' }));
async function connectDatabase() {
  if (!MONGO_URI) throw new Error('Set MONGO_URI to your MongoDB Atlas connection string');
  if (mongoose.connection.readyState === 1) return;
  if (mongoose.connection.readyState === 2) {
    await mongoose.connection.asPromise();
    return;
  }
  await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 10000 });
}

app.use('/api', (req, res, next) => {
  connectDatabase().then(() => next()).catch(next);
});
app.use('/api', routes);
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ message: 'Email already registered' });
  if (['ValidationError', 'CastError'].includes(err.name)) return res.status(400).json({ message: err.message });
  console.error(err);
  res.status(err.status || 500).json({ message: err.status ? err.message : 'Server error' });
});

if (process.env.VERCEL !== '1') {
  await connectDatabase();
  app.listen(PORT, () => console.log(`API running on port ${PORT}`));
}

export default app;
