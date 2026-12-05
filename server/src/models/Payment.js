import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
    provider: { type: String, enum: ['stripe', 'mock'], required: true },
    providerRef: { type: String, index: true },
    amountCents: { type: Number, required: true },
    currency: { type: String, default: 'brl' },
    status: { type: String, enum: ['pendente', 'pago', 'falhou', 'reembolsado'], default: 'pendente' },
    paidAt: Date,
  },
  { timestamps: true },
);

export const Payment = mongoose.model('Payment', paymentSchema);
