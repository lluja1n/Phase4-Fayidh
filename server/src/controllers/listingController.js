// M2 – Browsing listings (buyers) and listing moderation (admin).
import mongoose from 'mongoose';
import Listing from '../models/Listing.js';
import User from '../models/User.js';
import { notFoundError, badRequest } from '../middleware/errorHandler.js';
import { usersById, withOwners } from '../utils/present.js';
import { escapeRegex, isPubliclyVisible } from '../utils/rules.js';

// Builds a MongoDB filter from the search box and filters.
function searchFilter(query) {
  const filter = {};
  if (query.q) {
    const pattern = new RegExp(escapeRegex(String(query.q).trim()), 'i');
    filter.$or = [{ name: pattern }, { description: pattern }];
  }
  if (query.categoryId) {
    if (!mongoose.isValidObjectId(query.categoryId)) throw badRequest('Unknown category.');
    filter.categoryId = query.categoryId;
  }
  if (query.type) filter.type = query.type;
  if (query.condition) filter.condition = query.condition;
  if (query.location) filter.location = new RegExp(`^${escapeRegex(String(query.location).trim())}$`, 'i');
  return filter;
}

// GET /api/listings – available listings from active organizations only (FR 3.3.1, 3.3.2)
export async function browse(req, res) {
  const activeOwners = await User.find({ role: 'organization', status: 'active' });
  const filter = {
    ...searchFilter(req.query),
    status: 'available',
    quantity: { $gt: 0 },
    ownerId: { $in: activeOwners.map((u) => u._id) },
  };
  const listings = await Listing.find(filter).sort({ createdAt: -1 });
  res.json(await withOwners(listings));
}

// GET /api/listings/:id – one listing; removed or hidden listings answer "no longer available" (FR 3.3.3)
export async function details(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw notFoundError('Listing not found.');
  const owner = await User.findById(listing.ownerId);
  if (!isPubliclyVisible(listing, owner)) {
    return res.status(410).json({ error: 'This listing is no longer available.', code: 'unavailable' });
  }
  const [shown] = await withOwners([listing]);
  res.json(shown);
}

// GET /api/admin/listings – every listing, including removed ones; search also matches the seller name (FR 3.4.5)
export async function adminList(req, res) {
  const { q, ...rest } = req.query;
  const filter = searchFilter(rest);
  if (req.query.status) filter.status = req.query.status;
  let shown = await withOwners(await Listing.find(filter).sort({ createdAt: -1 }));
  if (q) {
    const term = String(q).trim().toLowerCase();
    shown = shown.filter((l) => [l.name, l.description, l.owner?.name].some((text) => String(text || '').toLowerCase().includes(term)));
  }
  res.json(shown);
}

// GET /api/admin/listings/:id (FR 3.4.6)
export async function adminDetails(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw notFoundError('Listing not found.');
  const owners = await usersById([listing.ownerId]);
  const owner = owners.get(String(listing.ownerId));
  res.json({ ...listing.toJSON(), owner: owner ? { ...owner.toPublic(), email: owner.email, phone: owner.phone } : null });
}

// PATCH /api/admin/listings/:id/remove (FR 3.4.7)
export async function adminRemove(req, res) {
  const listing = await Listing.findById(req.params.id);
  if (!listing) throw notFoundError('Listing not found.');
  if (listing.status === 'removed') return res.status(409).json({ error: 'This listing was already removed.' });
  listing.status = 'removed';
  await listing.save();
  res.json({ listing, message: 'Listing removed successfully.' });
}
