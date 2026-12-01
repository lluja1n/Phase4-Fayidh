// M5 – "npm run seed": connects to MongoDB and loads the demo data + the admin account.
import { connectDB, disconnectDB } from '../config/db.js';
import { assertRequiredEnv, env } from '../config/env.js';
import * as data from './data.js';
import { seedDatabase } from './seed.js';

try {
  assertRequiredEnv(['MONGODB_URI', 'ADMIN_EMAIL', 'ADMIN_PASSWORD']);
  await connectDB(env.mongoUri);
  await seedDatabase({ adminEmail: env.adminEmail, adminPassword: env.adminPassword });
  console.log(`Seed complete: ${data.categories.length} categories, ${data.users.length} users + 1 admin, ${data.listings.length} listings, ${data.requests.length} requests.`);
} catch (error) {
  console.error(`Seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await disconnectDB();
}