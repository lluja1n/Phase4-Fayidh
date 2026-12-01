// M2 – /api/listings (public browsing, no login needed)
import { Router } from 'express';
import * as listings from '../controllers/listingController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

const router = Router();
router.get('/', asyncHandler(listings.browse));
router.get('/:id', asyncHandler(listings.details));

export default { basePath: '/api/listings', router };
