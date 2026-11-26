const express = require('express');
const router = express.Router();
const {
  getDashboard,
  getAttendance,
  getMarks,
  getTimetable,
  getAssignments,
  submitAssignment,
  getEvents,
  getLeaderboard,
  getResources,
  getBusRoutes,
  getHolidays,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');

// All student routes require valid JWT authentication
router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/attendance', getAttendance);
router.get('/marks', getMarks);
router.get('/timetable', getTimetable);
router.get('/assignments', getAssignments);
router.post('/assignments/:id/submit', submitAssignment);
router.get('/events', getEvents);
router.get('/leaderboard', getLeaderboard);
router.get('/resources', getResources);
router.get('/bus-routes', getBusRoutes);
router.get('/holidays', getHolidays);

module.exports = router;
