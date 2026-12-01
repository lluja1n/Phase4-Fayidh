// M1 – /api/users/me/requests (My Requests: the buyer's own requests, FR 3.3.6)
import { Router } from 'express';
import Listing from '../models/Listing.js';
import Request from '../models/Request.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { conflict, forbidden, notFoundError } from '../middleware/errorHandler.js';
import { contactOf, usersById } from '../utils/present.js';

// Each request with its listing and seller; the seller's contact is shown only after acceptance.
async function presentForBuyer(requests) {
  const listings = new Map((await Listing.find({ _id: { $in: requests.map((r) => r.listingId) } })).map((l) => [String(l._id), l]));
  const sellers = await usersById([...listings.values()].map((l) => l.ownerId));
  return requests.map((r) => {
    const listing = listings.get(String(r.listingId));
    const seller = listing ? sellers.get(String(listing.ownerId)) : null;
    return {
      ...r.toJSON(),
      listing: listing ? { id: String(listing._id), name: listing.name, type: listing.type, price: listing.price, quantity: listing.quantity, status: listing.status, ownerId: String(listing.ownerId), categoryId: String(listing.categoryId), images: listing.images.slice(0, 1), createdAt: listing.createdAt } : null,
      seller: seller ? seller.toPublic() : null,
      contact: r.status === 'accepted' ? contactOf(seller) : null,
    };
  });
}

const router = Router();
router.use(requireAuth, requireRole('organization', 'student'));

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const filter = { requesterId: req.user._id };
    if (req.query.status) filter.status = req.query.status;
    const requests = await Request.find(filter).sort({ createdAt: -1 });
    res.json(await presentForBuyer(requests));
  }),
);

// Only pending requests can be cancelled.
router.patch(
  '/:id/cancel',
  asyncHandler(async (req, res) => {
    const request = await Request.findById(req.params.id);
    if (!request) throw notFoundError('Request not found.');
    if (String(request.requesterId) !== String(req.user._id)) throw forbidden('You can only cancel your own requests.');
    if (request.status !== 'pending') throw conflict('This request can no longer be cancelled.');
    request.status = 'cancelled';
    await request.save();
    const [shown] = await presentForBuyer([request]);
    res.json({ request: shown, message: 'Request cancelled successfully.' });
  }),
);

export default { basePath: '/api/users/me/requests', router };
