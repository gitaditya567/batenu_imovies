import mongoose from 'mongoose';

// Sequential numbers for human-readable codes (e.g. listing code BT10001).
const counterSchema = new mongoose.Schema({ _id: String, seq: { type: Number, default: 0 } }, { versionKey: false });

export const Counter = mongoose.model('Counter', counterSchema);

export async function nextSequence(name, start = 10000) {
  const doc = await Counter.findOneAndUpdate({ _id: name }, { $inc: { seq: 1 } }, { new: true, upsert: true });
  return start + doc.seq;
}
