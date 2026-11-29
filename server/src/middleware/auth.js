// Authentication (who are you?) and authorization (are you allowed?) middleware.
import User from '../models/User.js';
import { verifyToken } from '../utils/tokens.js';
import { forbidden, unauthorized } from './errorHandler.js';
import { asyncHandler } from './asyncHandler.js';

// Requires "Authorization: Bearer <token>" and loads the user from the database.
export const requireAuth = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!token) throw unauthorized();

  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw unauthorized('Your session has expired. Please log in again.');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw unauthorized('Your account no longer exists.');
  // The account status is checked on every request, so a suspended user is blocked right away.
  if (user.status === 'suspended') throw forbidden('Your account has been suspended. Please contact support.', { code: 'suspended' });
  if (user.status === 'pending') throw forbidden('Please activate your account first.', { code: 'not-activated' });

  req.user = user;
  next();
});

// Allows only the listed roles, e.g. requireRole('admin').
export const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(forbidden());
    next();
  };
