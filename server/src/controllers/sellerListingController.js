// M3 – An organization manages its own listings: create, view, edit, remove.
import Listing from '../models/Listing.js';
import { forbidden, notFoundError } from '../middleware/errorHandler.js';

const FIELDS = ['name', 'categoryId', 'type', 'price', 'quantity', 'condition', 'location', 'description', 'images'];

function pickListingFields(body) {
  const data = {};
  for (const f of FIELDS) if (body[f] !== undefined) data[f] = body[f];
  if (data.name !== undefined) data.name = String(data.name).trim();
  if (data.location !== undefined) data.location = String(data.location).trim();
  if (data.description !== undefined) data.description = String(data.description).trim();
  if (data.quantity !== undefined) data.quantity = Number(data.quantity);
  if (data.type === 'donation') data.price = null; // price only for "sale" (FR 3.2.2)
  else if (data.price !== undefined && data.price !== null) data.price = Number(data.price);
  return data;
}

async function findOwnListing(req) {
  const listing = await Listing.findById(req.params.id);
  if (!listing || listing.status === 'removed') throw notFoundError('Listing not found.');
  if (String(listing.ownerId) !== String(req.user._id)) throw forbidden('You can only manage your own listings.');
  return listing;
}

// GET /api/seller/listings (FR 3.2.5)
export async function myListings(req, res) {
  const listings = await Listing.find({ ownerId: req.user._id, status: { $ne: 'removed' } }).sort({ createdAt: -1 });
  res.json(listings);
}

// GET /api/seller/listings/:id
export async function myListing(req, res) {
  res.json(await findOwnListing(req));
}

// POST /api/seller/listings (FR 3.2.1 – 3.2.4)
export async function create(req, res) {
  const listing = await Listing.create({ ...pickListingFields(req.body), ownerId: req.user._id, status: 'available' });
  res.status(201).json({ listing, message: 'Listing created successfully.' });
}

// PUT /api/seller/listings/:id (FR 3.2.6)
export async function update(req, res) {
  const listing = await findOwnListing(req);
  Object.assign(listing, pickListingFields(req.body));
  listing.status = listing.quantity > 0 ? 'available' : 'unavailable';
  await listing.save();
  res.json({ listing, message: 'Listing updated successfully.' });
}

// DELETE /api/seller/listings/:id – kept in the database as "removed" so old requests still make sense (FR 3.2.6)
export async function remove(req, res) {
  const listing = await findOwnListing(req);
  listing.status = 'removed';
  await listing.save();
  res.json({ message: 'Listing removed successfully.' });
}
