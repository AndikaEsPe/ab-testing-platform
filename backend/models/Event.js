import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true, index: true },
    variantId: { type: mongoose.Schema.Types.ObjectId, required: true, index: true },
    sessionId: { type: String, required: true, index: true },
    eventType: {
      type: String,
      required: true,
      enum: ['pageview', 'click', 'conversion', 'custom', 'session_end'],
      index: true,
    },
    eventName: String,
    properties: { type: mongoose.Schema.Types.Mixed, default: {} },
    // Click-specific
    elementId: String,
    elementClass: String,
    elementText: String,
    xPosition: Number,
    yPosition: Number,
    // Session-specific
    timeSpent: Number,
    // Conversion-specific
    conversionValue: Number,
    // Metadata
    userAgent: String,
    referrer: String,
    url: String,
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

eventSchema.index({ testId: 1, variantId: 1, eventType: 1, timestamp: -1 });

export default mongoose.model('Event', eventSchema);