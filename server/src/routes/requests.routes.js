// M4 – /api/requests (buyers send purchase or donation requests)
import { Router } from 'express';
import * as requests from '../controllers/requestController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { isPositiveInteger } from '../utils/validators.js';

const checkRequest = (b) => ({
  listingId: b.listingId ? '' : 'Listing is required.',
  quantity: isPositiveInteger(b.quantity) ? '' : 'Please enter a valid quantity.',
  type: b.type === undefined || ['purchase', 'donation'].includes(b.type) ? '' : 'Request type must be purchase or donation.',
});

const router = Router();
router.post('/', requireAuth, requireRole('organization', 'student'), validate(checkRequest), asyncHandler(requests.create));

export default { basePath: '/api/requests', router };
