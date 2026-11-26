const mongoose = require('mongoose');

const seniorTipSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    studentName: { type: String, required: true },
    branch: { type: String, required: true },
    year: { type: Number, required: true },
    tipText: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Academics', 'Placements', 'Hostel Life', 'Extracurricular', 'Exam Prep', 'General'],
      default: 'General',
    },
    isApproved: { type: Boolean, default: false },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('SeniorTip', seniorTipSchema);
