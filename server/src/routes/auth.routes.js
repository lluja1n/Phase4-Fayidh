// M1 – /api/auth
import { Router } from 'express';
import * as auth from '../controllers/authController.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ORG_TYPES, isStrongPassword, isUniversityEmail, isValidEmail, isValidPhone, str } from '../utils/validators.js';

const passwordMsg = 'At least 8 characters, with letters and numbers.';

const checkOrganization = (b) => ({
  name: str(b.name) ? '' : 'Organization name is required.',
  orgType: ORG_TYPES.includes(b.orgType) ? '' : 'Please choose an organization type.',
  contactName: str(b.contactName) ? '' : 'Contact person is required.',
  city: str(b.city) ? '' : 'Please choose a city.',
  email: isValidEmail(b.email) ? '' : 'Enter a valid email address.',
  phone: isValidPhone(b.phone) ? '' : 'Enter a valid phone number (05XXXXXXXX).',
  password: isStrongPassword(b.password) ? '' : passwordMsg,
});

const checkStudent = (b) => ({
  name: str(b.name) ? '' : 'Full name is required.',
  university: str(b.university) ? '' : 'Please choose your university.',
  email: !isValidEmail(b.email) ? 'Enter a valid email address.' : !isUniversityEmail(b.email) ? 'Please use your university email.' : '',
  phone: isValidPhone(b.phone) ? '' : 'Enter a valid phone number (05XXXXXXXX).',
  password: isStrongPassword(b.password) ? '' : passwordMsg,
});

const checkEmailOnly = (b) => ({ email: isValidEmail(b.email) ? '' : 'Enter a valid email address.' });

const router = Router();
router.post('/register/organization', validate(checkOrganization), asyncHandler(auth.registerOrganization));
router.post('/register/student', validate(checkStudent), asyncHandler(auth.registerStudent));
router.post('/activate/:token', asyncHandler(auth.activateAccount));
router.post('/activation/resend', validate(checkEmailOnly), asyncHandler(auth.resendActivation));
router.post('/login', asyncHandler(auth.login));
router.get('/me', requireAuth, auth.me);
router.post('/verify-student', requireAuth, asyncHandler(auth.verifyStudent));
router.post('/verification/resend', requireAuth, asyncHandler(auth.resendVerification));
router.post('/forgot-password', validate(checkEmailOnly), auth.forgotPassword);

export default { basePath: '/api/auth', router };
