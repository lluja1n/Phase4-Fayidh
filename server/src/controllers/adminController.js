// M5 – Admin dashboard and user management (FR 3.4.1 – 3.4.4).
import Listing from '../models/Listing.js';
import Request from '../models/Request.js';
import User from '../models/User.js';
import { badRequest, notFoundError } from '../middleware/errorHandler.js';
import { escapeRegex } from '../utils/rules.js';

// GET /api/admin/stats – numbers for the dashboard cards
export async function stats(req, res) {
  const [users, suspended, activeListings, removedListings, pendingRequests] = await Promise.all([
    User.countDocuments({ role: { $ne: 'admin' } }),
    User.countDocuments({ status: 'suspended' }),
    Listing.countDocuments({ status: 'available' }),
    Listing.countDocuments({ status: 'removed' }),
    Request.countDocuments({ status: 'pending' }),
  ]);
  res.json({ users, suspended, activeListings, removedListings, pendingRequests });
}

// GET /api/admin/users?q=&role=&status=
export async function listUsers(req, res) {
  const filter = { role: { $ne: 'admin' } };
  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) {
    const pattern = new RegExp(escapeRegex(String(req.query.q).trim()), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }];
  }
  res.json(await User.find(filter).sort({ createdAt: -1 }));
}

// GET /api/admin/users/:id – full account info for the admin
export async function userDetails(req, res) {
  const user = await User.findById(req.params.id);
  if (!user || user.role === 'admin') throw notFoundError('User not found.');
  const [listings, requests] = await Promise.all([
    Listing.countDocuments({ ownerId: user._id, status: { $ne: 'removed' } }),
    Request.countDocuments({ requesterId: user._id }),
  ]);
  res.json({ ...user.toJSON(), listingsCount: listings, requestsCount: requests });
}

// PATCH /api/admin/users/:id/status { status: "suspended" | "active" }
export async function setStatus(req, res) {
  const { status } = req.body;
  if (!['active', 'suspended'].includes(status)) throw badRequest('Status must be "active" or "suspended".');
  const user = await User.findById(req.params.id);
  if (!user || user.role === 'admin') throw notFoundError('User not found.');
  if (user.status === 'pending') throw badRequest('This account is not activated yet.');
  user.status = status;
  await user.save();
  res.json({ user, message: status === 'suspended' ? 'Account suspended.' : 'Account reactivated.' });
}

// GET /api/admin/requests – all requests (recent activity on the dashboard)
export async function listRequests(req, res) {
  res.json(await Request.find().sort({ createdAt: -1 }));
}