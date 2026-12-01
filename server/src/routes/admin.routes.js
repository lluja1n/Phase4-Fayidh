// M5 – /api/admin (admin only)
import { Router } from 'express';
import * as admin from '../controllers/adminController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth, requireRole('admin'));
router.get('/stats', asyncHandler(admin.stats));
router.get('/users', asyncHandler(admin.listUsers));
router.get('/users/:id', asyncHandler(admin.userDetails));
router.patch('/users/:id/status', asyncHandler(admin.setStatus));
router.get('/requests', asyncHandler(admin.listRequests));

export default { basePath: '/api/admin', router };