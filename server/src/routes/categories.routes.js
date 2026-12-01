// M5 – /api/categories
import { Router } from 'express';
import * as categories from '../controllers/categoryController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { str } from '../utils/validators.js';

const checkCategory = (b) => ({
  name: !str(b.name) ? 'Category name is required.' : b.name.trim().length > 60 ? 'Category name must be 60 characters or fewer.' : '',
  description: b.description && String(b.description).length > 300 ? 'Description must be 300 characters or fewer.' : '',
});

const router = Router();
router.get('/', asyncHandler(categories.list));
router.post('/', requireAuth, requireRole('admin'), validate(checkCategory), asyncHandler(categories.create));
router.put('/:id', requireAuth, requireRole('admin'), validate(checkCategory), asyncHandler(categories.update));
router.delete('/:id', requireAuth, requireRole('admin'), asyncHandler(categories.remove));

export default { basePath: '/api/categories', router };