import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  weight: { type: Number, default: 50, min: 0, max: 100 },
});

const testSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    status: {
      type: String,
      enum: ['draft', 'running', 'paused', 'completed'],
      default: 'draft',
    },
    variants: [variantSchema],
    targetUrl: String,
    startDate: Date,
    endDate: Date,
    createdBy: { type: String, default: 'admin' },
  },
  { timestamps: true }
);

testSchema.virtual('totalWeight').get(function () {
  return this.variants.reduce((sum, v) => sum + v.weight, 0);
});

export default mongoose.model('Test', testSchema);