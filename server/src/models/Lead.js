import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    property: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    message: { type: String, trim: true, maxlength: 1000 },
    channel: { type: String, enum: ['formulario', 'whatsapp', 'telefone', 'visita'], default: 'formulario' },
    visitDate: Date,
    status: { type: String, enum: ['novo', 'respondido', 'visita', 'fechado', 'perdido'], default: 'novo' },
  },
  { timestamps: true },
);

export const Lead = mongoose.model('Lead', leadSchema);
