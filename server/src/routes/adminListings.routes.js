// M2 – /api/admin/listings (listing moderation, admin only)
import { Router } from 'express';
import * as listings from '../controllers/listingController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));
router.get('/', asyncHandler(listings.adminList));
router.get('/:id', asyncHandler(listings.adminDetails));
router.patch('/:id/remove', asyncHandler(listings.adminRemove));

export default { basePath: '/api/admin/listings', router };
