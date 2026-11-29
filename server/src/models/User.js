// M1 – User accounts: organizations (business / educational), university students, and admins.
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { jsonOptions } from './toJSON.js';

const userSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ['organization', 'student', 'admin'], required: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true }, // stored as a bcrypt hash
    phone: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    status: { type: String, enum: ['pending', 'active', 'suspended'], default: 'active' },

    // organizations
    orgType: { type: String, enum: ['business', 'educational'] },
    contactName: { type: String, trim: true },
    address: { type: String, trim: true, default: '' },
    description: { type: String, trim: true, default: '', maxlength: 1000 },
    logo: { type: String, default: '' }, // data URL

    // students
    university: { type: String, trim: true },
    verified: { type: Boolean, default: false },

    // login protection and email links (never sent to the client)
    failedLogins: { type: Number, default: 0 },
    lockUntil: { type: Date, default: null },
    activationToken: { type: String, default: null },
    activationExpires: { type: Date, default: null },
    verificationToken: { type: String, default: null },
    verificationExpires: { type: Date, default: null },
  },
  { timestamps: true, toJSON: jsonOptions },
);

// Hash the password whenever it is created or changed.
userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.checkPassword = function checkPassword(plain) {
  return bcrypt.compare(String(plain || ''), this.password);
};

// Only the public parts of an account (shown next to listings and requests).
userSchema.methods.toPublic = function toPublic() {
  return { id: String(this._id), role: this.role, name: this.name, orgType: this.orgType, city: this.city, university: this.university, status: this.status, createdAt: this.createdAt };
};

export default mongoose.models.User || mongoose.model('User', userSchema);
