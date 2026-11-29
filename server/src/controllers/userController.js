// M1 – The logged-in user's own profile and password.
import User from '../models/User.js';
import { badRequest, conflict } from '../middleware/errorHandler.js';
import { hours, randomToken } from '../utils/tokens.js';
import { isUniversityEmail, normalizeEmail } from '../utils/validators.js';

const EDITABLE = {
  organization: ['name', 'contactName', 'phone', 'city', 'address', 'description', 'logo'],
  student: ['name', 'phone', 'city', 'university'],
  admin: ['name'],
};

export async function updateProfile(req, res) {
  const user = req.user;
  for (const field of EDITABLE[user.role] || []) {
    if (req.body[field] !== undefined) user[field] = typeof req.body[field] === 'string' ? req.body[field].trim() : req.body[field];
  }
  // A student who changes the university email must verify the new one.
  let demoEmail;
  const newEmail = normalizeEmail(req.body.email);
  if (user.role === 'student' && req.body.email !== undefined && newEmail !== user.email) {
    if (!isUniversityEmail(newEmail)) throw badRequest('Please correct the highlighted fields.', { email: 'Please use your university email.' });
    if (await User.exists({ email: newEmail })) throw conflict('This email is already registered.', { fields: { email: 'This email is already registered.' } });
    user.email = newEmail;
    user.verified = false;
    user.verificationToken = randomToken();
    user.verificationExpires = hours(24);
    demoEmail = { kind: 'verification', token: user.verificationToken, note: 'Simulated email: in production this link is emailed.' };
  }
  await user.save();
  res.json({ user, message: 'Profile updated successfully.', ...(demoEmail ? { demoEmail } : {}) });
}

export async function changePassword(req, res) {
  const user = req.user;
  if (!(await user.checkPassword(req.body.currentPassword))) {
    throw badRequest('Please correct the highlighted fields.', { currentPassword: 'Current password is incorrect.' });
  }
  user.password = req.body.newPassword;
  await user.save();
  res.json({ message: 'Password changed successfully.' });
}
