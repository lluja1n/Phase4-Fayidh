// Login tokens (JWT) and one-time tokens for email links (activation / verification).
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export const signToken = (user) =>
  jwt.sign({ sub: String(user._id), role: user.role }, env.jwtSecret, { expiresIn: env.jwtExpiresIn });

export const verifyToken = (token) => jwt.verify(token, env.jwtSecret);

export const randomToken = () => crypto.randomBytes(24).toString('hex');

export const hours = (n) => new Date(Date.now() + n * 60 * 60 * 1000);
