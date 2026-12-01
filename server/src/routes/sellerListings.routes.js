// M3 – /api/seller/listings (organization accounts only)
import mongoose from 'mongoose';
import { Router } from 'express';
import * as seller from '../controllers/sellerListingController.js';
import Category from '../models/Category.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { badRequest } from '../middleware/errorHandler.js';
import { validate } from '../middleware/validate.js';
import { CONDITIONS, LISTING_TYPES, MAX_IMAGES, imageProblem, isPositiveInteger, isPositiveNumber, str } from '../utils/validators.js';

const checkListing = (b) => {
  let images = '';
  if (b.images !== undefined) {
    if (!Array.isArray(b.images)) images = 'Images must be a list.';
    else if (b.images.length > MAX_IMAGES) images = 'You can upload up to 5 images.';
    else images = b.images.map(imageProblem).find(Boolean) || '';
  }
  return {
    name: str(b.name) ? (b.name.length > 120 ? 'Name must be 120 characters or fewer.' : '') : 'Item / material name is required.',
    categoryId: mongoose.isValidObjectId(b.categoryId) ? '' : 'Please select a category.',
    type: LISTING_TYPES.includes(b.type) ? '' : 'Please select a listing type.',
    price: b.type === 'sale' && !isPositiveNumber(b.price) ? 'Please enter a valid price.' : '',
    quantity: isPositiveInteger(b.quantity) ? '' : 'Quantity must be a positive number.',
    condition: CONDITIONS.includes(b.condition) ? '' : 'Please select a condition.',
    location: str(b.location) ? '' : 'Location is required.',
    description: b.description && String(b.description).length > 2000 ? 'Description must be 2000 characters or fewer.' : '',
    images,
  };
};

// The category must really exist in the database.
const categoryExists = asyncHandler(async (req, res, next) => {
  if (!(await Category.exists({ _id: req.body.categoryId }))) {
    throw badRequest('Please correct the highlighted fields.', { categoryId: 'Please select a category.' });
  }
  next();
});

const router = Router();
router.use(requireAuth, requireRole('organization'));
router.get('/', asyncHandler(seller.myListings));
router.get('/:id', asyncHandler(seller.myListing));
router.post('/', validate(checkListing), categoryExists, asyncHandler(seller.create));
router.put('/:id', validate(checkListing), categoryExists, asyncHandler(seller.update));
router.delete('/:id', asyncHandler(seller.remove));

export default { basePath: '/api/seller/listings', router };
