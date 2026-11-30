// M3 – Surplus listings (for sale or for donation) created by organizations.
import mongoose from 'mongoose';
import { jsonOptions } from './toJSON.js';
import { CONDITIONS, LISTING_TYPES } from '../utils/validators.js';

const listingSchema = new mongoose.Schema(
  {
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    type: { type: String, enum: LISTING_TYPES, required: true },
    price: { type: Number, default: null, min: 0 }, // only for "sale"
    quantity: { type: Number, required: true, min: 0 },
    condition: { type: String, enum: CONDITIONS, required: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, trim: true, default: '', maxlength: 2000 },
    images: { type: [String], default: [] },
    status: { type: String, enum: ['available', 'unavailable', 'removed'], default: 'available', index: true },
  },
  { timestamps: true, toJSON: jsonOptions },
);

export default mongoose.models.Listing || mongoose.model('Listing', listingSchema);
