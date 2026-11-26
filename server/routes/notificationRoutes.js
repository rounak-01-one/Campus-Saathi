const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const Notification = require('../models/Notification');
const NotificationRead = require('../models/NotificationRead');

router.use(protect);

// @desc    Get user notifications
// @route   GET /api/notifications
// @access  Private
router.get('/', async (req, res, next) => {
  try {
    const role = req.user.role || 'student';
    const filter = {
      $or: [
        { targetRole: 'all' },
        { targetRole: role },
      ],
    };

    const notifications = await Notification.find(filter)
      .sort({ createdAt: -1 })
      .limit(30);

    // Get list of read notification IDs for this user
    const readEntries = await NotificationRead.find({ userId: req.user._id }).select('notificationId');
    const readIds = new Set(readEntries.map((r) => r.notificationId.toString()));

    const result = notifications.map((n) => ({
      ...n.toObject(),
      isRead: readIds.has(n._id.toString()),
    }));

    res.status(200).json({
      success: true,
      data: result,
      unreadCount: result.filter((n) => !n.isRead).length,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Mark a notification as read
// @route   POST /api/notifications/:id/read
// @access  Private
router.post('/:id/read', async (req, res, next) => {
  try {
    await NotificationRead.findOneAndUpdate(
      { notificationId: req.params.id, userId: req.user._id },
      { notificationId: req.params.id, userId: req.user._id, readAt: new Date() },
      { upsert: true, new: true }
    );

    res.status(200).json({ success: true, message: 'Notification marked as read.' });
  } catch (error) {
    next(error);
  }
});

// @desc    Mark ALL notifications as read
// @route   POST /api/notifications/read-all
// @access  Private
router.post('/read-all', async (req, res, next) => {
  try {
    const notifications = await Notification.find().select('_id');
    const bulkOps = notifications.map((n) => ({
      updateOne: {
        filter: { notificationId: n._id, userId: req.user._id },
        update: { notificationId: n._id, userId: req.user._id, readAt: new Date() },
        upsert: true,
      },
    }));

    if (bulkOps.length > 0) {
      await NotificationRead.bulkWrite(bulkOps);
    }

    res.status(200).json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
