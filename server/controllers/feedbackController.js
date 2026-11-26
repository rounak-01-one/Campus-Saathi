const Feedback = require('../models/Feedback');
const SeniorTip = require('../models/SeniorTip');
const Student = require('../models/Student');

// @desc    Submit feedback or bug report
// @route   POST /api/feedback
// @access  Private
const submitFeedback = async (req, res, next) => {
  try {
    const { message, category, type } = req.body;

    if (!message || message.trim() === '') {
      return res.status(400).json({ success: false, message: 'Feedback message cannot be empty.' });
    }

    const cat = category || type || 'General Feedback';
    const feedback = await Feedback.create({
      userId: req.user._id,
      message: message.trim(),
      category: cat,
      type: cat,
      status: 'pending',
    });

    const populatedFeedback = await Feedback.findById(feedback._id).populate('userId', 'name email');

    res.status(201).json({
      success: true,
      message: 'Thank you! Your feedback has been received and will be reviewed.',
      data: populatedFeedback,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's submitted feedbacks
// @route   GET /api/feedback/my
// @access  Private
const getMyFeedback = async (req, res, next) => {
  try {
    const feedbacks = await Feedback.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: feedbacks.length,
      data: feedbacks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit a senior tip for juniors
// @route   POST /api/feedback/senior-tip
// @access  Private
const submitSeniorTip = async (req, res, next) => {
  try {
    const { tipText, category } = req.body;

    if (!tipText || tipText.trim() === '') {
      return res.status(400).json({ success: false, message: 'Tip text cannot be empty.' });
    }

    const student = await Student.findOne({ userId: req.user._id });

    const tip = await SeniorTip.create({
      userId: req.user._id,
      studentName: req.user.name,
      branch: student ? student.branch : 'General',
      year: student ? student.year : 3,
      tipText: tipText.trim(),
      category: category || 'General',
      isApproved: false, // Admin must approve before public listing
    });

    res.status(201).json({
      success: true,
      message: 'Senior tip submitted! It will appear on the platform once approved by administrators.',
      data: tip,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all approved senior tips
// @route   GET /api/feedback/senior-tips
// @access  Private
const getApprovedSeniorTips = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = { isApproved: true };
    if (category && category !== 'All') {
      filter.category = category;
    }

    const tips = await SeniorTip.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: tips.length, data: tips });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  submitFeedback,
  getMyFeedback,
  submitSeniorTip,
  getApprovedSeniorTips,
};
