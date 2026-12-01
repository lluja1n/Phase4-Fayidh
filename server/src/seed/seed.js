// M5 – Fills the database with the demo data and creates the admin account.
// Used by run.js (npm run seed) and by the tests. WARNING: deletes all existing Fayidh data first.
import Category from '../models/Category.js';
import Listing from '../models/Listing.js';
import Request from '../models/Request.js';
import User from '../models/User.js';
import * as data from './data.js';

export async function seedDatabase({ adminEmail, adminPassword, password = data.SEED_PASSWORD } = {}) {
  await Promise.all([Request.deleteMany({}), Listing.deleteMany({}), Category.deleteMany({}), User.deleteMany({})]);

  const ids = new Map(); // demo key -> MongoDB id
  for (const { key, ...c } of data.categories) ids.set(key, (await Category.create(c))._id);
  for (const { key, ...u } of data.users) ids.set(key, (await User.create({ ...u, password }))._id); // save() hashes the password
  for (const { key, owner, category, ...l } of data.listings) {
    ids.set(key, (await Listing.create({ ...l, ownerId: ids.get(owner), categoryId: ids.get(category) }))._id);
  }
  for (const { key, listing, requester, ...r } of data.requests) {
    const decided = r.status === 'accepted' || r.status === 'rejected';
    ids.set(key, (await Request.create({ ...r, listingId: ids.get(listing), requesterId: ids.get(requester), decidedAt: decided ? new Date() : null }))._id);
  }

  if (adminEmail && adminPassword) {
    await User.create({ role: 'admin', name: 'Fayidh Admin', email: adminEmail, password: adminPassword, status: 'active' });
  }
  return ids;
}