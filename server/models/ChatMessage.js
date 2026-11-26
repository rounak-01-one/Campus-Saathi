const mongoose = require('mongoose');

const chatMessageSchema = new mongoose.Schema(
  {
    conversationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ChatConversation',
      required: true,
      index: true,
    },
    role: { type: String, enum: ['user', 'assistant'], required: true },
    message: { type: String, required: true },
    replySource: {
      type: String,
      enum: ['College Database', 'AI Assistant', 'College FAQ', 'Combined Answer', 'System'],
      default: 'College Database',
    },
    section: {
      type: String,
      enum: ['FAQ', 'ERP', 'Student Saathi', 'Feedback', 'General'],
      default: 'General',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChatMessage', chatMessageSchema);
