const FAQ = require('../models/FAQ');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const Resource = require('../models/Resource');
const Feedback = require('../models/Feedback');
const SeniorTip = require('../models/SeniorTip');
const Student = require('../models/Student');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const ChatConversation = require('../models/ChatConversation');

// ── Dashboard Metrics ──────────────────────────────────────────────────────────
const getDashboardMetrics = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalFaqs,
      totalEvents,
      totalResources,
      totalFeedback,
      pendingFeedback,
      totalConversations,
      totalTips,
    ] = await Promise.all([
      Student.countDocuments(),
      FAQ.countDocuments(),
      Event.countDocuments({ date: { $gte: new Date(new Date().setDate(new Date().getDate() - 30)) } }),
      Resource.countDocuments(),
      Feedback.countDocuments(),
      Feedback.countDocuments({ status: 'pending' }),
      ChatConversation.countDocuments(),
      SeniorTip.countDocuments(),
    ]);

    const recentFeedback = await Feedback.find()
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(5);

    const upcomingEvents = await Event.find({ date: { $gte: new Date() } })
      .sort({ date: 1 })
      .limit(4);

    res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalStudents,
          totalFaqs,
          activeEvents: totalEvents,
          totalResources,
          totalFeedback,
          pendingFeedback,
          totalConversations,
          totalTips,
        },
        recentFeedback,
        upcomingEvents,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ── FAQ Management ────────────────────────────────────────────────────────────
const getFaqs = async (req, res, next) => {
  try {
    const faqs = await FAQ.find().sort({ category: 1, question: 1 });
    res.status(200).json({ success: true, count: faqs.length, data: faqs });
  } catch (error) {
    next(error);
  }
};

const createFaq = async (req, res, next) => {
  try {
    const { question, answer, category, keywords } = req.body;
    if (!question || !answer || !category) {
      return res.status(400).json({ success: false, message: 'Question, answer, and category are required.' });
    }

    const keywordArray = Array.isArray(keywords)
      ? keywords
      : (keywords ? keywords.split(',').map(k => k.trim()) : []);

    const faq = await FAQ.create({
      question,
      answer,
      category,
      keywords: keywordArray,
      verified: true,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, data: faq });
  } catch (error) {
    next(error);
  }
};

const updateFaq = async (req, res, next) => {
  try {
    const { question, answer, category, keywords } = req.body;
    const updateData = {};
    if (question) updateData.question = question;
    if (answer) updateData.answer = answer;
    if (category) updateData.category = category;
    if (keywords) {
      updateData.keywords = Array.isArray(keywords)
        ? keywords
        : keywords.split(',').map(k => k.trim());
    }

    const faq = await FAQ.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!faq) return res.status(404).json({ success: false, message: 'FAQ not found.' });

    res.status(200).json({ success: true, data: faq });
  } catch (error) {
    next(error);
  }
};

const deleteFaq = async (req, res, next) => {
  try {
    const faq = await FAQ.findByIdAndDelete(req.params.id);
    if (!faq) return res.status(404).json({ success: false, message: 'FAQ not found.' });
    res.status(200).json({ success: true, message: 'FAQ deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// ── Event Management ──────────────────────────────────────────────────────────
const getEvents = async (req, res, next) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.status(200).json({ success: true, count: events.length, data: events });
  } catch (error) {
    next(error);
  }
};

const createEvent = async (req, res, next) => {
  try {
    const { title, description, category, date, time, venue, organizer, registrationLink } = req.body;
    if (!title || !date || !venue) {
      return res.status(400).json({ success: false, message: 'Title, date, and venue are required.' });
    }

    const event = await Event.create({
      title,
      description,
      category: category || 'Technical',
      date: new Date(date),
      time: time || '10:00 AM',
      venue,
      organizer: organizer || 'Campus Committee',
      registrationLink: registrationLink || '',
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

const updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    res.status(200).json({ success: true, data: event });
  } catch (error) {
    next(error);
  }
};

const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found.' });
    res.status(200).json({ success: true, message: 'Event deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// ── Notifications Broadcaster ─────────────────────────────────────────────────
const getNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find().sort({ createdAt: -1 }).limit(50);
    res.status(200).json({ success: true, count: notifications.length, data: notifications });
  } catch (error) {
    next(error);
  }
};

const broadcastNotification = async (req, res, next) => {
  try {
    const { title, message, category, priority, targetAudience } = req.body;
    if (!title || !message) {
      return res.status(400).json({ success: false, message: 'Title and message are required.' });
    }

    const notification = await Notification.create({
      title,
      message,
      category: category || 'Announcement',
      priority: priority || 'normal',
      targetAudience: targetAudience || 'ALL',
      sentBy: req.user._id,
    });

    res.status(201).json({ success: true, data: notification });
  } catch (error) {
    next(error);
  }
};

const deleteNotification = async (req, res, next) => {
  try {
    const notification = await Notification.findByIdAndDelete(req.params.id);
    if (!notification) return res.status(404).json({ success: false, message: 'Notification not found.' });
    res.status(200).json({ success: true, message: 'Notification deleted.' });
  } catch (error) {
    next(error);
  }
};

// ── Resource Management ───────────────────────────────────────────────────────
const getResources = async (req, res, next) => {
  try {
    const resources = await Resource.find().sort({ semester: 1, subjectCode: 1 });
    res.status(200).json({ success: true, count: resources.length, data: resources });
  } catch (error) {
    next(error);
  }
};

const createResource = async (req, res, next) => {
  try {
    const { title, subjectCode, subjectName, semester, branch, resourceType, fileUrl, uploadedBy } = req.body;
    if (!title || !subjectCode || !fileUrl) {
      return res.status(400).json({ success: false, message: 'Title, subject code, and URL are required.' });
    }

    const resource = await Resource.create({
      title,
      subjectCode,
      subjectName: subjectName || subjectCode,
      semester: semester || 5,
      branch: branch || 'CSE',
      resourceType: resourceType || 'Notes',
      fileUrl,
      uploadedBy: uploadedBy || req.user.name,
    });

    res.status(201).json({ success: true, data: resource });
  } catch (error) {
    next(error);
  }
};

const deleteResource = async (req, res, next) => {
  try {
    const resource = await Resource.findByIdAndDelete(req.params.id);
    if (!resource) return res.status(404).json({ success: false, message: 'Resource not found.' });
    res.status(200).json({ success: true, message: 'Resource deleted.' });
  } catch (error) {
    next(error);
  }
};

// ── Feedback Management ───────────────────────────────────────────────────────
const getFeedback = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const feedbackList = await Feedback.find(filter)
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: feedbackList.length, data: feedbackList });
  } catch (error) {
    next(error);
  }
};

const updateFeedbackStatus = async (req, res, next) => {
  try {
    const { status, adminNotes } = req.body;
    const normalizedStatus = (status || '').toLowerCase();
    if (!['pending', 'reviewed', 'resolved', 'dismissed'].includes(normalizedStatus)) {
      return res.status(400).json({ success: false, message: 'Invalid status value.' });
    }

    const update = { status: normalizedStatus };
    if (adminNotes !== undefined) {
      update.adminNotes = adminNotes;
      update.adminNote = adminNotes;
    }

    const feedback = await Feedback.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found.' });

    res.status(200).json({ success: true, data: feedback });
  } catch (error) {
    next(error);
  }
};

const deleteFeedback = async (req, res, next) => {
  try {
    const feedback = await Feedback.findByIdAndDelete(req.params.id);
    if (!feedback) return res.status(404).json({ success: false, message: 'Feedback not found.' });
    res.status(200).json({ success: true, message: 'Feedback deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// ── Senior Tips Moderation ────────────────────────────────────────────────────
const getSeniorTips = async (req, res, next) => {
  try {
    const tips = await SeniorTip.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: tips.length, data: tips });
  } catch (error) {
    next(error);
  }
};

const toggleTipApproval = async (req, res, next) => {
  try {
    const tip = await SeniorTip.findById(req.params.id);
    if (!tip) return res.status(404).json({ success: false, message: 'Tip not found.' });

    tip.isApproved = !tip.isApproved;
    await tip.save();

    res.status(200).json({ success: true, data: tip });
  } catch (error) {
    next(error);
  }
};

const setTipStatus = async (req, res, next) => {
  try {
    const { isApproved } = req.body;
    const tip = await SeniorTip.findByIdAndUpdate(
      req.params.id,
      { isApproved: Boolean(isApproved) },
      { new: true }
    );
    if (!tip) return res.status(404).json({ success: false, message: 'Tip not found.' });
    res.status(200).json({ success: true, data: tip });
  } catch (error) {
    next(error);
  }
};

const deleteSeniorTip = async (req, res, next) => {
  try {
    const tip = await SeniorTip.findByIdAndDelete(req.params.id);
    if (!tip) return res.status(404).json({ success: false, message: 'Tip not found.' });
    res.status(200).json({ success: true, message: 'Tip deleted.' });
  } catch (error) {
    next(error);
  }
};

// ── Student ERP Viewer ────────────────────────────────────────────────────────
const getStudents = async (req, res, next) => {
  try {
    const { branch, semester, search } = req.query;
    const filter = {};
    if (branch) filter.branch = branch;
    if (semester) filter.semester = Number(semester);

    let query = Student.find(filter).populate('userId', 'name email role createdAt');

    if (search) {
      query = query.or([
        { studentId: new RegExp(search, 'i') },
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
      ]);
    }

    const students = await query.sort({ studentId: 1 });
    res.status(200).json({ success: true, count: students.length, data: students });
  } catch (error) {
    next(error);
  }
};

const getStudentDetails = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id).populate('userId', 'name email');
    if (!student) return res.status(404).json({ success: false, message: 'Student not found.' });

    const [attendanceRecords, marks] = await Promise.all([
      Attendance.find({ studentId: student._id }).populate('subjectId', 'name code'),
      Marks.find({ studentId: student._id }).populate('subjectId', 'name code credits'),
    ]);

    // Aggregate attendance
    let totalConducted = 0;
    let totalAttended = 0;
    attendanceRecords.forEach(r => {
      totalConducted += r.totalClasses || 0;
      totalAttended += r.attendedClasses || 0;
    });

    const attendancePercentage = totalConducted > 0
      ? Math.round((totalAttended / totalConducted) * 100)
      : 100;

    res.status(200).json({
      success: true,
      data: {
        student,
        attendanceStats: {
          totalConducted,
          totalAttended,
          percentage: attendancePercentage,
          records: attendanceRecords,
        },
        marks,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardMetrics,
  getFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
  getEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  getNotifications,
  broadcastNotification,
  deleteNotification,
  getResources,
  createResource,
  deleteResource,
  getFeedback,
  updateFeedbackStatus,
  deleteFeedback,
  getSeniorTips,
  toggleTipApproval,
  setTipStatus,
  deleteSeniorTip,
  getStudents,
  getStudentDetails,
};
