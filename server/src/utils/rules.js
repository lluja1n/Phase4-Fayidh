// Business rules shared by several routes (same rules as the front end's utils/rules.js).

// A listing is shown to buyers only when it is available, in stock, and its owner is active.
export function isPubliclyVisible(listing, owner) {
  return Boolean(listing && listing.status === 'available' && listing.quantity > 0 && owner && owner.status === 'active');
}

// Who may send a purchase / donation request for this listing.
export function requestEligibility(user, listing, owner) {
  if (!isPubliclyVisible(listing, owner)) return { allowed: false, reason: 'unavailable', message: 'This item is no longer available.' };
  if (!user) return { allowed: false, reason: 'guest', message: 'Log in to submit a request.' };
  if (user.role === 'admin') return { allowed: false, reason: 'admin', message: 'Admins cannot submit requests.' };
  if (user.status !== 'active') return { allowed: false, reason: 'suspended', message: 'Your account cannot submit requests.' };
  if (String(listing.ownerId) === String(user._id)) return { allowed: false, reason: 'own', message: 'This is your own listing.' };
  if (user.role === 'student' && !user.verified) {
    return { allowed: false, reason: 'unverified', message: 'Verify your university email to submit requests.' };
  }
  if (listing.type === 'donation' && user.role === 'organization' && user.orgType !== 'educational') {
    return {
      allowed: false,
      reason: 'not-educational',
      message: 'Donation requests are available only to educational institutions and verified university students.',
    };
  }
  return { allowed: true, reason: '', message: '' };
}

// The request type must match the listing type.
export const requestTypeFor = (listingType) => (listingType === 'donation' ? 'donation' : 'purchase');

// Escapes text before using it inside a search pattern.
export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
