import mongoose from 'mongoose';
import { slugify } from '../utils/slugify.js';
import { nextSequence } from './Counter.js';

export const PROPERTY_TYPES = ['apartamento', 'casa', 'studio', 'cobertura', 'comercial', 'terreno'];
export const TRANSACTIONS = ['venda', 'aluguel'];
export const STATUSES = ['rascunho', 'pendente', 'ativo', 'pausado', 'vendido', 'rejeitado'];

const imageSchema = new mongoose.Schema({ url: { type: String, required: true }, publicId: String }, { _id: false });

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    code: { type: String, unique: true, sparse: true }, // código do anúncio, ex.: BT10001
    slug: { type: String, unique: true, index: true },
    description: { type: String, trim: true, maxlength: 5000 },
    transaction: { type: String, enum: TRANSACTIONS, required: true },
    type: { type: String, enum: PROPERTY_TYPES, required: true },
    status: { type: String, enum: STATUSES, default: 'pendente', index: true },
    rejectionReason: String,
    isLaunch: { type: Boolean, default: false }, // lançamento / na planta

    price: { type: Number, required: true, min: 0 },
    condoFee: { type: Number, default: 0, min: 0 },
    iptu: { type: Number, default: 0, min: 0 },

    area: { type: Number, required: true, min: 1 },
    bedrooms: { type: Number, default: 0, min: 0 },
    suites: { type: Number, default: 0, min: 0 },
    bathrooms: { type: Number, default: 0, min: 0 },
    parking: { type: Number, default: 0, min: 0 },
    amenities: [{ type: String, trim: true }],

    address: {
      street: { type: String, trim: true },
      number: { type: String, trim: true },
      neighborhood: { type: String, required: true, trim: true },
      city: { type: String, required: true, trim: true },
      state: { type: String, required: true, uppercase: true, minlength: 2, maxlength: 2 },
      zip: { type: String, trim: true },
    },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },

    images: { type: [imageSchema], validate: [(v) => v.length <= 30, 'Máximo de 30 fotos'] },
    videoUrl: String,
    floorPlanUrl: String,
    tourUrl: String,

    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    featured: { type: Boolean, default: false },
    featuredUntil: Date,
    views: { type: Number, default: 0 },
    leadsCount: { type: Number, default: 0 },
    contactClicks: { whatsapp: { type: Number, default: 0 }, telefone: { type: Number, default: 0 } },
    publishedAt: Date,
  },
  { timestamps: true },
);

propertySchema.index({ location: '2dsphere' });
propertySchema.index({ status: 1, transaction: 1, type: 1, price: 1 });
propertySchema.index({ 'address.city': 1, 'address.neighborhood': 1 });

propertySchema.virtual('pricePerSqm').get(function pricePerSqm() {
  return this.transaction === 'venda' && this.area ? Math.round(this.price / this.area) : null;
});

const TRANSACTION_LABEL = { venda: 'venda', aluguel: 'aluguel' };

// URL like /imovel/apartamento-3-quartos-venda-pinheiros-sao-paulo-sp-98m2-bt10001
export function buildSlug(p) {
  const parts = [
    p.type,
    p.bedrooms ? `${p.bedrooms}-quarto${p.bedrooms > 1 ? 's' : ''}` : '',
    TRANSACTION_LABEL[p.transaction],
    p.address?.neighborhood,
    p.address?.city,
    p.address?.state,
    p.area ? `${p.area}m2` : '',
  ];
  return `${slugify(parts.filter(Boolean).join(' ')).slice(0, 90)}-${p.code.toLowerCase()}`;
}

propertySchema.pre('validate', async function assignCodeAndSlug(next) {
  try {
    if (!this.code) this.code = `BT${await nextSequence('property')}`;
    const fields = ['type', 'bedrooms', 'transaction', 'address.neighborhood', 'address.city', 'address.state', 'area'];
    if (!this.slug || fields.some((f) => this.isModified(f))) this.slug = buildSlug(this);
    next();
  } catch (err) {
    next(err);
  }
});

propertySchema.set('toJSON', { virtuals: true, versionKey: false });

export const Property = mongoose.model('Property', propertySchema);
