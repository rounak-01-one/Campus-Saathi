const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ['Alert', 'Deadline', 'Event', 'General'],
      default: 'General',
    },
    targetRole: {
      type: String,
      enum: ['all', 'student', 'admin'],
      default: 'all',
    },
    targetBranch: { type: String, default: null },
    priority: { type: String, enum: ['low', 'medium', 'high'], default: 'medium' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
