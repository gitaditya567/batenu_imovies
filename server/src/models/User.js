import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['user', 'owner', 'broker', 'admin'], default: 'user' },
    creci: { type: String, trim: true }, // broker licence (Brazil)
    agency: { type: String, trim: true },
    avatarUrl: String,
    favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }],
    plan: {
      code: { type: String, default: null },
      listingLimit: { type: Number, default: 0 },
      expiresAt: Date,
    },
  },
  { timestamps: true },
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.hasActivePlan = function hasActivePlan() {
  return Boolean(this.plan?.code && this.plan.expiresAt && this.plan.expiresAt > new Date());
};

userSchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.password;
    delete ret.__v;
    return ret;
  },
});

export const User = mongoose.model('User', userSchema);
