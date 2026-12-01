// M5 – Listing categories, managed by the admin.
import mongoose from 'mongoose';
import { jsonOptions } from './toJSON.js';

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    nameLower: { type: String, required: true, unique: true }, // makes names unique in any letter case
    description: { type: String, trim: true, default: '', maxlength: 300 },
  },
  { timestamps: true, toJSON: jsonOptions },
);

categorySchema.pre('validate', function setLower(next) {
  this.nameLower = String(this.name || '').trim().toLowerCase();
  next();
});

export default mongoose.models.Category || mongoose.model('Category', categorySchema);