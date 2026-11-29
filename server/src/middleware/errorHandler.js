// Central error handling: every error becomes a JSON response with the right HTTP status code.
import { isProduction } from '../config/env.js';

export class AppError extends Error {
  constructor(status, message, extra = {}) {
    super(message);
    this.status = status;
    this.extra = extra; // e.g. { code: 'locked' } or { fields: { email: '...' } }
  }
}

export const badRequest = (message, fields) => new AppError(400, message, fields ? { fields } : {});
export const unauthorized = (message = 'Please log in to continue.', extra) => new AppError(401, message, extra);
export const forbidden = (message = 'You do not have permission to do this.', extra) => new AppError(403, message, extra);
export const notFoundError = (message = 'Not found.') => new AppError(404, message);
export const conflict = (message, extra) => new AppError(409, message, extra);

export function notFound(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.status || 500;
  let body = { error: err.message || 'Something went wrong.', ...(err.extra || {}) };

  if (err.type === 'entity.parse.failed') {
    status = 400;
    body = { error: 'The request body is not valid JSON.' };
  } else if (err.type === 'entity.too.large') {
    status = 413;
    body = { error: 'The request is too large. Use smaller images.' };
  } else if (err.name === 'CastError') {
    status = 404;
    body = { error: 'Not found.' };
  } else if (err.name === 'ValidationError' && err.errors) {
    status = 400;
    const fields = Object.fromEntries(Object.entries(err.errors).map(([k, v]) => [k, v.message]));
    body = { error: 'Please correct the highlighted fields.', fields };
  } else if (err.code === 11000) {
    status = 409;
    body = { error: 'This value already exists.' };
  }

  if (status >= 500) {
    console.error(err);
    if (isProduction) body = { error: 'Something went wrong. Please try again.' };
  }
  res.status(status).json(body);
}
