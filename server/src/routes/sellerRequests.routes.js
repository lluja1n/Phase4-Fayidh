// M4 – /api/seller/requests (sellers see and decide on requests for their listings)
import { Router } from 'express';
import * as requests from '../controllers/requestController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const checkReject = (b) => ({
  reason: b.reason && String(b.reason).length > 500 ? 'Reason must not exceed 500 characters.' : '',
});

const router = Router();
router.use(requireAuth, requireRole('organization'));
router.get('/', asyncHandler(requests.sellerList));
router.get('/:id', asyncHandler(requests.sellerDetails));
router.patch('/:id/accept', asyncHandler(requests.accept));
router.patch('/:id/reject', validate(checkReject), asyncHandler(requests.reject));

export default { basePath: '/api/seller/requests', router };
