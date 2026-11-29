// M1 – Sign up, email activation (simulated), student verification, log in, and forgot password.
import User from '../models/User.js';
import { badRequest, conflict, forbidden, AppError, unauthorized } from '../middleware/errorHandler.js';
import { hours, randomToken, signToken } from '../utils/tokens.js';
import { normalizeEmail } from '../utils/validators.js';

export const MAX_USER_ATTEMPTS = 5;
export const MAX_ADMIN_ATTEMPTS = 3;
export const LOCK_MINUTES = 15;

// There is no real email service yet, so the link token is returned as "demoEmail" for the demo inbox.
const demoEmail = (kind, token) => ({ demoEmail: { kind, token, note: 'Simulated email: in production this link is emailed.' } });

async function ensureEmailIsFree(email) {
  if (await User.exists({ email })) throw conflict('This email is already registered.', { fields: { email: 'This email is already registered.' } });
}

export async function registerOrganization(req, res) {
  const b = req.body;
  const email = normalizeEmail(b.email);
  await ensureEmailIsFree(email);
  const token = randomToken();
  const user = await User.create({
    role: 'organization',
    orgType: b.orgType,
    name: b.name.trim(),
    contactName: b.contactName.trim(),
    email,
    password: b.password,
    phone: b.phone.trim(),
    city: b.city.trim(),
    status: 'pending',
    activationToken: token,
    activationExpires: hours(24),
  });
  res.status(201).json({ user, message: 'Account created. Check your email to activate it.', ...demoEmail('activation', token) });
}

export async function registerStudent(req, res) {
  const b = req.body;
  const email = normalizeEmail(b.email);
  await ensureEmailIsFree(email);
  const token = randomToken();
  const user = await User.create({
    role: 'student',
    name: b.name.trim(),
    university: b.university.trim(),
    email,
    password: b.password,
    phone: b.phone.trim(),
    status: 'active',
    verified: false,
    verificationToken: token,
    verificationExpires: hours(24),
  });
  res.status(201).json({ user, token: signToken(user), message: 'Account created. Verify your university email.', ...demoEmail('verification', token) });
}

export async function activateAccount(req, res) {
  const user = await User.findOne({ activationToken: req.params.token });
  if (!user) throw new AppError(404, 'This activation link is not valid.', { code: 'invalid' });
  if (user.activationExpires && user.activationExpires < new Date()) {
    throw new AppError(410, 'This link has expired.', { code: 'expired', email: user.email });
  }
  user.status = user.status === 'pending' ? 'active' : user.status;
  user.activationToken = null;
  user.activationExpires = null;
  await user.save();
  res.json({ message: 'Your account is active. You can now log in.' });
}

export async function resendActivation(req, res) {
  const user = await User.findOne({ email: normalizeEmail(req.body.email), status: 'pending' });
  const answer = { message: 'If the account is waiting for activation, a new link has been sent.' };
  if (!user) return res.json(answer);
  user.activationToken = randomToken();
  user.activationExpires = hours(24);
  await user.save();
  res.json({ ...answer, ...demoEmail('activation', user.activationToken) });
}

export async function verifyStudent(req, res) {
  const user = req.user;
  if (user.role !== 'student') throw forbidden('Only student accounts need verification.');
  if (user.verified) return res.json({ user, message: 'Your student account is already verified.' });
  if (!user.verificationToken || user.verificationToken !== req.body.token) throw badRequest('This verification link is not valid.');
  if (user.verificationExpires && user.verificationExpires < new Date()) throw new AppError(410, 'This link has expired.', { code: 'expired' });
  user.verified = true;
  user.verificationToken = null;
  user.verificationExpires = null;
  await user.save();
  res.json({ user, message: 'Your student account is verified.' });
}

export async function resendVerification(req, res) {
  const user = req.user;
  if (user.role !== 'student' || user.verified) return res.json({ message: 'No verification is needed.' });
  user.verificationToken = randomToken();
  user.verificationExpires = hours(24);
  await user.save();
  res.json({ message: 'A new verification link has been sent.', ...demoEmail('verification', user.verificationToken) });
}

export async function login(req, res) {
  const { password, portal = 'user', mode } = req.body;
  const email = normalizeEmail(req.body.email);
  if (!email || !password) throw badRequest('Please enter your email and password.', { code: 'required' });

  const user = await User.findOne({ email });
  if (!user) throw unauthorized('Incorrect email or password.', { code: 'wrong' });

  const max = portal === 'admin' ? MAX_ADMIN_ATTEMPTS : MAX_USER_ATTEMPTS;
  if (user.lockUntil && user.lockUntil > new Date()) {
    throw new AppError(423, `Too many attempts. Try again in ${LOCK_MINUTES} minutes.`, { code: 'locked' });
  }

  if (!(await user.checkPassword(password))) {
    user.failedLogins += 1;
    if (user.failedLogins >= max) {
      user.failedLogins = 0;
      user.lockUntil = new Date(Date.now() + LOCK_MINUTES * 60000);
      await user.save();
      throw new AppError(423, `Too many attempts. Try again in ${LOCK_MINUTES} minutes.`, { code: 'locked' });
    }
    await user.save();
    throw unauthorized('Incorrect email or password.', { code: 'wrong' });
  }

  if (user.failedLogins || user.lockUntil) {
    user.failedLogins = 0;
    user.lockUntil = null;
    await user.save();
  }

  if (portal === 'admin' && user.role !== 'admin') throw forbidden('You do not have access to the admin dashboard.', { code: 'not-admin' });
  if (portal !== 'admin' && user.role === 'admin') throw forbidden('Admins must log in from the admin login page.', { code: 'use-admin' });
  if (portal !== 'admin' && mode === 'student' && user.role !== 'student') {
    throw forbidden('This is not a university student account. Use the organization login.', { code: 'not-student' });
  }
  if (portal !== 'admin' && mode === 'organization' && user.role === 'student') {
    throw forbidden('Students log in with "Log in with University Email".', { code: 'is-student' });
  }
  if (user.status === 'pending') throw forbidden('Please activate your account first.', { code: 'not-activated', email: user.email });
  if (user.status === 'suspended') throw forbidden('Your account has been suspended. Please contact support.', { code: 'suspended' });

  res.json({ user, token: signToken(user) });
}

export function me(req, res) {
  res.json({ user: req.user });
}

// Always answers the same way, so nobody can find out which emails are registered.
export function forgotPassword(req, res) {
  res.json({ message: 'If this email is registered, a password reset link has been sent.' });
}
