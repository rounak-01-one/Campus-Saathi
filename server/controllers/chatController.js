const { processMessage } = require('../services/chatbotService');
const ChatConversation = require('../models/ChatConversation');
const ChatMessage = require('../models/ChatMessage');

// @desc    Process user chat message
// @route   POST /api/chat
// @access  Private
const sendMessage = async (req, res, next) => {
  try {
    const { message, conversationId, mode } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Message cannot be empty.' });
    }

    const result = await processMessage(req.user, message, conversationId, mode || 'college');
    res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's chat conversations list
// @route   GET /api/chat/conversations
// @access  Private
const getConversations = async (req, res, next) => {
  try {
    const conversations = await ChatConversation.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .limit(30);

    res.status(200).json({ success: true, data: conversations });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all messages for a specific conversation
// @route   GET /api/chat/conversations/:id
// @access  Private
const getConversationMessages = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Verify conversation belongs to user
    const conversation = await ChatConversation.findOne({ _id: id, userId: req.user._id });
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found.' });
    }

    const messages = await ChatMessage.find({ conversationId: id }).sort({ createdAt: 1 });
    res.status(200).json({ success: true, data: { conversation, messages } });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a conversation thread
// @route   DELETE /api/chat/conversations/:id
// @access  Private
const deleteConversation = async (req, res, next) => {
  try {
    const { id } = req.params;

    const conversation = await ChatConversation.findOneAndDelete({ _id: id, userId: req.user._id });
    if (!conversation) {
      return res.status(404).json({ success: false, message: 'Conversation not found.' });
    }

    await ChatMessage.deleteMany({ conversationId: id });
    res.status(200).json({ success: true, message: 'Conversation deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  sendMessage,
  getConversations,
  getConversationMessages,
  deleteConversation,
};
