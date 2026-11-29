// Test helpers: starts the API on a random port with a fresh in-memory MongoDB and the demo data.
// Run with "npm test" – no Atlas account is needed (mongodb-memory-server downloads a local MongoDB the first time).
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-secret';
process.env.NODE_ENV = 'test';

export const ADMIN = { email: 'admin@fayidh.com', password: 'Admin1234' };
export const PASSWORD = 'Fayidh123';

let mongo;
let server;
export let baseUrl = '';

export async function startServer() {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  const { createApp } = await import('../src/app.js');
  const app = await createApp();
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
}

export async function resetData() {
  const { seedDatabase } = await import('../src/seed/seed.js');
  await seedDatabase({ adminEmail: ADMIN.email, adminPassword: ADMIN.password });
}

export async function stopServer() {
  await new Promise((resolve) => server.close(resolve));
  await mongoose.disconnect();
  await mongo.stop();
}

// Sends a request and returns { status, body }.
export async function api(method, path, { body, token } = {}) {
  const res = await fetch(baseUrl + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let parsed = null;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    parsed = text;
  }
  return { status: res.status, body: parsed };
}

export async function loginAs(email, password = PASSWORD, extra = {}) {
  const res = await api('POST', '/api/auth/login', { body: { email, password, ...extra } });
  if (res.status !== 200) throw new Error(`Login failed for ${email}: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body.token;
}

export const adminToken = () => loginAs(ADMIN.email, ADMIN.password, { portal: 'admin' });

// Demo accounts from the seed data
export const ORG_BUSINESS = 'sara@alnoor.com'; // Al Noor Factory (business)
export const ORG_EDU = 'khalid@dtc.edu.sa'; // Dammam Technical College (educational)
export const ORG_GREEN = 'mona@greenbuild.com'; // Green Build Co. (business)
export const ORG_SUSPENDED = 'omar@fakesupplies.com';
export const STUDENT_VERIFIED = '442001234@iau.edu.sa';
export const STUDENT_UNVERIFIED = 's202312345@kfupm.edu.sa';

// Finds a listing id by name (admin view sees every listing).
export async function listingByName(name) {
  const token = await adminToken();
  const res = await api('GET', '/api/admin/listings', { token });
  const listing = res.body.find((l) => l.name === name);
  if (!listing) throw new Error(`No listing named ${name}`);
  return listing;
}

// A 1×1 PNG image as a data URL (for upload tests)
export const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
