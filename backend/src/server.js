import 'dotenv/config';
import { app } from './app.js';
import { connectDatabase } from './config/database.js';

const port = Number(process.env.PORT || 3000);
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error('Set JWT_SECRET to a random string of at least 32 characters');
try {
  await connectDatabase();
  const server = app.listen(port, () => console.info(`API listening at http://localhost:${port}`));
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.close(async () => { const mongoose = await import('mongoose'); await mongoose.default.disconnect(); process.exit(0); }));
} catch (error) { console.error('API startup failed:', error.message); process.exit(1); }
