// Adds the owner's public info to listings ("By Al Noor Factory"), with one database query.
import User from '../models/User.js';

export async function usersById(ids) {
  const unique = [...new Set(ids.map(String))];
  const users = unique.length ? await User.find({ _id: { $in: unique } }) : [];
  return new Map(users.map((u) => [String(u._id), u]));
}

export async function withOwners(listings) {
  const owners = await usersById(listings.map((l) => l.ownerId));
  return listings.map((l) => ({ ...l.toJSON(), owner: owners.get(String(l.ownerId))?.toPublic() || null }));
}

// Contact details are shared only after a request is accepted.
export const contactOf = (user) => (user ? { email: user.email, phone: user.phone, contactName: user.contactName || user.name } : null);
