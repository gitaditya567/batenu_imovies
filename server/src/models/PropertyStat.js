import mongoose from 'mongoose';

// one doc per property per day, so the dashboard charts don't need every single page view
const propertyStatSchema = new mongoose.Schema({
  property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  day: { type: Date, required: true }, // 00:00 UTC
  views: { type: Number, default: 0 },
});
propertyStatSchema.index({ property: 1, day: 1 }, { unique: true });

export const PropertyStat = mongoose.model('PropertyStat', propertyStatSchema);
