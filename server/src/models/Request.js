// M4 – Purchase and donation requests sent by buyers for a listing.
import mongoose from 'mongoose';
import { jsonOptions } from './toJSON.js';

const requestSchema = new mongoose.Schema(
  {
    listingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
    requesterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['purchase', 'donation'], required: true },
    quantity: { type: Number, required: true, min: 1 },
    purpose: { type: String, trim: true, default: '', maxlength: 500 },
    status: { type: String, enum: ['pending', 'accepted', 'rejected', 'cancelled'], default: 'pending', index: true },
    reason: { type: String, trim: true, default: '', maxlength: 500 }, // optional rejection reason
    decidedAt: { type: Date, default: null },
  },
  { timestamps: true, toJSON: jsonOptions },
);

export default mongoose.models.Request || mongoose.model('Request', requestSchema);
