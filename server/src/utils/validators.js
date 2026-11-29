// Small input checks used by the validation middleware (same rules as the front end).
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const PHONE_RE = /^05\d{8}$/;
export const UNIVERSITY_EMAIL_RE = /^[^\s@]+@[^\s@]+\.edu(\.[a-z]{2})?$/i;

export const ORG_TYPES = ['business', 'educational'];
export const CONDITIONS = ['New', 'Like new', 'Used – good', 'Used – fair'];
export const LISTING_TYPES = ['sale', 'donation'];
export const MAX_IMAGES = 5;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024;

export const str = (v) => (typeof v === 'string' ? v.trim() : '');
export const isValidEmail = (v) => EMAIL_RE.test(str(v));
export const isValidPhone = (v) => PHONE_RE.test(str(v));
export const isUniversityEmail = (v) => UNIVERSITY_EMAIL_RE.test(str(v));
export const isStrongPassword = (v) => typeof v === 'string' && v.length >= 8 && /[a-z]/i.test(v) && /\d/.test(v);
export const isPositiveInteger = (v) => Number.isInteger(Number(v)) && Number(v) > 0 && String(v).trim() !== '';
export const isPositiveNumber = (v) => Number.isFinite(Number(v)) && Number(v) > 0 && String(v).trim() !== '';
export const hasErrors = (errors) => Object.values(errors).some(Boolean);
export const normalizeEmail = (v) => str(v).toLowerCase();

// Images are sent as data URLs (data:image/png;base64,...) or as a path to a file in /public/images.
export function imageProblem(image) {
  if (typeof image !== 'string' || !image) return 'Invalid image.';
  if (image.startsWith('/images/')) return '';
  const match = /^data:(image\/(jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(image);
  if (!match) return 'Images must be JPG, PNG or WEBP.';
  const bytes = Math.floor((match[3].length * 3) / 4);
  return bytes > MAX_IMAGE_BYTES ? 'Each image must be 2 MB or smaller.' : '';
}
