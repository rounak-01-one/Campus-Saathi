const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true, trim: true },
    category: {
      type: String,
      default: 'General Feedback',
    },
    type: {
      type: String,
      default: 'General Feedback',
    },
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'resolved', 'dismissed', 'Pending', 'Reviewed', 'Resolved', 'Dismissed'],
      default: 'pending',
      set: (v) => (v ? v.toLowerCase() : 'pending'),
    },
    adminNotes: { type: String, default: '' },
    adminNote: { type: String, default: '' },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

feedbackSchema.pre('save', function (next) {
  if (this.category && !this.type) this.type = this.category;
  if (this.type && !this.category) this.category = this.type;
  if (this.adminNotes && !this.adminNote) this.adminNote = this.adminNotes;
  if (this.adminNote && !this.adminNotes) this.adminNotes = this.adminNote;
  next();
});

module.exports = mongoose.model('Feedback', feedbackSchema);
