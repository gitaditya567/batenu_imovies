import mongoose from 'mongoose';

const planSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    audience: { type: String, enum: ['owner', 'broker'], required: true },
    priceCents: { type: Number, default: null }, // null = "sob consulta"
    durationDays: { type: Number, default: 30 },
    listingLimit: { type: Number, required: true },
    featuredSlots: { type: Number, default: 0 },
    features: [String],
    highlight: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Plan = mongoose.model('Plan', planSchema);
