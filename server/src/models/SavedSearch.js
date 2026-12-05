import mongoose from 'mongoose';

const savedSearchSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, trim: true, maxlength: 80 },
    filters: { type: Object, required: true },
    frequency: { type: String, enum: ['instant', 'daily', 'weekly'], default: 'daily' },
    lastNotifiedAt: Date,
  },
  { timestamps: true },
);

export const SavedSearch = mongoose.model('SavedSearch', savedSearchSchema);
