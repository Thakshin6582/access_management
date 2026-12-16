import mongoose from 'mongoose';
import app from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { User } from './models/User.js';

async function start() {
  await connectDB();
  await User.init();
  const server = app.listen(env.PORT, () => {
    console.log('API listening at http://localhost:' + env.PORT);
  });
  const shutdown = () => server.close(async () => {
    await mongoose.disconnect();
    process.exit(0);
  });
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch(async error => {
  console.error('Startup failed:', error.message);
  console.error('Check MongoDB and server/.env, then restart the server.');
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
