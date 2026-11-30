// M4 – Purchase / donation requests (buyers) and accepting / rejecting them (sellers).
import mongoose from 'mongoose';
import Listing from '../models/Listing.js';
import Request from '../models/Request.js';
import User from '../models/User.js';
import { AppError, badRequest, conflict, forbidden, notFoundError } from '../middleware/errorHandler.js';
import { contactOf, usersById } from '../utils/present.js';
import { requestEligibility, requestTypeFor } from '../utils/rules.js';

const listingSummary = (l) =>
  l ? { id: String(l._id), name: l.name, type: l.type, price: l.price, quantity: l.quantity, status: l.status, images: l.images.slice(0, 1), ownerId: String(l.ownerId), categoryId: String(l.categoryId), createdAt: l.createdAt } : null;

// Request + listing + the requester (contact only after acceptance) – what the seller sees.
export async function presentForSeller(requests) {
  const listings = new Map((await Listing.find({ _id: { $in: requests.map((r) => r.listingId) } })).map((l) => [String(l._id), l]));
  const people = await usersById(requests.map((r) => r.requesterId));
  return requests.map((r) => {
    const requester = people.get(String(r.requesterId));
    return {
      ...r.toJSON(),
      listing: listingSummary(listings.get(String(r.listingId))),
      requester: requester ? requester.toPublic() : null,
      contact: r.status === 'accepted' ? contactOf(requester) : null,
    };
  });
}

// POST /api/requests (FR 3.3.4 purchase, FR 3.3.5 donation)
export async function create(req, res) {
  const { listingId, quantity, purpose } = req.body;
  if (!mongoose.isValidObjectId(listingId)) throw notFoundError('Listing not found.');
  const listing = await Listing.findById(listingId);
  if (!listing) throw notFoundError('Listing not found.');
  const owner = await User.findById(listing.ownerId);

  const eligibility = requestEligibility(req.user, listing, owner);
  if (!eligibility.allowed) throw forbidden(eligibility.message, { code: eligibility.reason });

  const type = requestTypeFor(listing.type);
  if (req.body.type && req.body.type !== type) throw badRequest(`This listing only accepts ${type} requests.`);
  if (Number(quantity) > listing.quantity) {
    throw badRequest('Please correct the highlighted fields.', { quantity: 'Requested quantity exceeds available stock.' });
  }
  if (type === 'donation') {
    const text = String(purpose || '').trim();
    const problem = !text
      ? 'Please explain the purpose of your donation request.'
      : text.length < 10
        ? 'Purpose must contain at least 10 characters.'
        : text.length > 500
          ? 'Purpose must not exceed 500 characters.'
          : '';
    if (problem) throw badRequest('Please correct the highlighted fields.', { purpose: problem });
  }

  const request = await Request.create({
    listingId: listing._id,
    requesterId: req.user._id,
    type,
    quantity: Number(quantity),
    purpose: type === 'donation' ? String(purpose).trim() : '',
  });
  res.status(201).json({ request, message: 'Your request has been submitted successfully.' });
}

async function findSellerRequest(req) {
  const request = await Request.findById(req.params.id);
  if (!request) throw notFoundError('Request not found.');
  const listing = await Listing.findById(request.listingId);
  if (!listing || String(listing.ownerId) !== String(req.user._id)) throw forbidden('This request is not for one of your listings.');
  return { request, listing };
}

// GET /api/seller/requests (FR 3.2.7)
export async function sellerList(req, res) {
  const myListings = await Listing.find({ ownerId: req.user._id });
  const requests = await Request.find({ listingId: { $in: myListings.map((l) => l._id) } }).sort({ createdAt: -1 });
  res.json(await presentForSeller(requests));
}

// GET /api/seller/requests/:id (FR 3.2.7)
export async function sellerDetails(req, res) {
  const { request } = await findSellerRequest(req);
  const [shown] = await presentForSeller([request]);
  res.json(shown);
}

// PATCH /api/seller/requests/:id/accept – reduces the stock (FR 3.2.8)
export async function accept(req, res) {
  const { request, listing } = await findSellerRequest(req);
  if (request.status !== 'pending') throw conflict('This request is no longer pending.');
  if (listing.status !== 'available') throw conflict('This item is no longer available.');
  if (request.quantity > listing.quantity) throw conflict('Requested quantity exceeds available stock.');
  const requester = await User.findById(request.requesterId);
  if (!requester || requester.status !== 'active') throw new AppError(409, 'The buyer account is no longer active.');

  listing.quantity -= request.quantity;
  listing.status = listing.quantity === 0 ? 'unavailable' : 'available';
  await listing.save();
  request.status = 'accepted';
  request.decidedAt = new Date();
  await request.save();
  const [shown] = await presentForSeller([request]);
  res.json({ request: shown, message: 'Request accepted successfully.' });
}

// PATCH /api/seller/requests/:id/reject – optional reason (FR 3.2.8)
export async function reject(req, res) {
  const { request } = await findSellerRequest(req);
  if (request.status !== 'pending') throw conflict('This request is no longer pending.');
  request.status = 'rejected';
  request.reason = String(req.body.reason || '').trim();
  request.decidedAt = new Date();
  await request.save();
  const [shown] = await presentForSeller([request]);
  res.json({ request: shown, message: 'Request rejected successfully.' });
}
