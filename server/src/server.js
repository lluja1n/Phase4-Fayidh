// Entry point: connects to MongoDB, then starts the HTTP server.
import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { assertRequiredEnv, env } from './config/env.js';

async function start() {
  try {
    assertRequiredEnv();
    await connectDB(env.mongoUri);
    const app = await createApp();
    app.listen(env.port, () => console.log(`Fayidh API running on port ${env.port}`));
  } catch (error) {
    console.error(`Server failed to start: ${error.message}`);
    process.exit(1);
  }
}

start();
