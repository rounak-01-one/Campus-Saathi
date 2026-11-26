const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/authMiddleware');
const {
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
} = require('../controllers/adminController');

// All admin routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// Dashboard
router.get('/metrics', getDashboardMetrics);

// FAQ Management
router.route('/faqs')
  .get(getFaqs)
  .post(createFaq);
router.route('/faqs/:id')
  .put(updateFaq)
  .delete(deleteFaq);

// Event Management
router.route('/events')
  .get(getEvents)
  .post(createEvent);
router.route('/events/:id')
  .put(updateEvent)
  .delete(deleteEvent);

// Notification Broadcaster
router.route('/notifications')
  .get(getNotifications)
  .post(broadcastNotification);
router.route('/notifications/:id')
  .delete(deleteNotification);

// Resource Management
router.route('/resources')
  .get(getResources)
  .post(createResource);
router.route('/resources/:id')
  .delete(deleteResource);

// Feedback Moderation
router.route('/feedback')
  .get(getFeedback);
router.route('/feedback/:id')
  .patch(updateFeedbackStatus)
  .delete(deleteFeedback);

// Senior Tips Moderation
router.route('/tips')
  .get(getSeniorTips);
router.route('/tips/:id/toggle')
  .patch(toggleTipApproval);
router.route('/tips/:id/status')
  .patch(setTipStatus);
router.route('/tips/:id')
  .delete(deleteSeniorTip);

// Student ERP Viewer
router.route('/students')
  .get(getStudents);
router.route('/students/:id')
  .get(getStudentDetails);

module.exports = router;
