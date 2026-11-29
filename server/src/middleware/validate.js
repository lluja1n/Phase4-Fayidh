// Runs a check function on the request; if any field has an error, responds 400 with all field messages.
import { badRequest } from './errorHandler.js';
import { hasErrors } from '../utils/validators.js';

export const validate = (check) => (req, res, next) => {
  const fields = check(req.body || {}, req);
  if (hasErrors(fields)) {
    const clean = Object.fromEntries(Object.entries(fields).filter(([, v]) => v));
    return next(badRequest('Please correct the highlighted fields.', clean));
  }
  next();
};
