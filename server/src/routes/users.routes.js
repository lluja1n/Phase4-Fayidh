// M1 – /api/users (the logged-in user's own account)
import { Router } from 'express';
import * as users from '../controllers/userController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { isStrongPassword, isValidPhone, str } from '../utils/validators.js';

const checkProfile = (b) => ({
  name: b.name !== undefined && !str(b.name) ? 'Name is required.' : '',
  phone: b.phone !== undefined && !isValidPhone(b.phone) ? 'Enter a valid phone number (05XXXXXXXX).' : '',
  logo: b.logo && !/^data:image\/(jpeg|png|webp);base64,/.test(b.logo) ? 'Logo must be a JPG, PNG or WEBP image.' : '',
  description: b.description && String(b.description).length > 1000 ? 'Description must be 1000 characters or fewer.' : '',
});

const checkPassword = (b) => ({
  currentPassword: b.currentPassword ? '' : 'Enter your current password.',
  newPassword: isStrongPassword(b.newPassword) ? '' : 'At least 8 characters, with letters and numbers.',
});

const router = Router();
router.use(requireAuth);
router.put('/me', validate(checkProfile), asyncHandler(users.updateProfile));
router.put('/me/password', validate(checkPassword), asyncHandler(users.changePassword));

export default { basePath: '/api/users', router };
