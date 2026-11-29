// Shared JSON settings for all models: "_id" becomes "id", and private fields are never sent.
const PRIVATE = ['_id', '__v', 'password', 'failedLogins', 'lockUntil', 'activationToken', 'activationExpires', 'verificationToken', 'verificationExpires', 'nameLower'];

export const jsonOptions = {
  virtuals: false,
  transform(doc, ret) {
    ret.id = String(ret._id);
    for (const key of PRIVATE) delete ret[key];
    return ret;
  },
};
