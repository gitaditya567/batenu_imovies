import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    reason: { type: String, enum: ['fraude', 'vendido', 'preco_errado', 'fotos', 'outro'], required: true },
    comment: { type: String, maxlength: 500 },
    reporterEmail: String,
    resolved: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Report = mongoose.model('Report', reportSchema);
