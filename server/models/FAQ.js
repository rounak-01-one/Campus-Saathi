const mongoose = require('mongoose');

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, required: true },
    category: {
      type: String,
      enum: ['Academic', 'Admissions', 'Examination', 'Hostel', 'Transport', 'General', 'Finance'],
      required: true,
    },
    isApproved: { type: Boolean, default: true },
    keywords: { type: [String], default: [] }, // for chatbot matching
  },
  { timestamps: true }
);

faqSchema.index({ category: 1, isApproved: 1 });

module.exports = mongoose.model('FAQ', faqSchema);
