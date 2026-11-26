// Central registry for all Mongoose models
// Ensures all schemas are registered before any .populate() calls
const User = require('./User');
const Student = require('./Student');
const Subject = require('./Subject');
const Attendance = require('./Attendance');
const Marks = require('./Marks');
const Timetable = require('./Timetable');
const Assignment = require('./Assignment');
const AssignmentSubmission = require('./AssignmentSubmission');
const Event = require('./Event');
const Notification = require('./Notification');
const NotificationRead = require('./NotificationRead');
const Resource = require('./Resource');
const FAQ = require('./FAQ');
const Feedback = require('./Feedback');
const ChatConversation = require('./ChatConversation');
const ChatMessage = require('./ChatMessage');
const BusRoute = require('./BusRoute');
const Holiday = require('./Holiday');
const AdminSetting = require('./AdminSetting');
const SeniorTip = require('./SeniorTip');

module.exports = {
  User,
  Student,
  Subject,
  Attendance,
  Marks,
  Timetable,
  Assignment,
  AssignmentSubmission,
  Event,
  Notification,
  NotificationRead,
  Resource,
  FAQ,
  Feedback,
  ChatConversation,
  ChatMessage,
  BusRoute,
  Holiday,
  AdminSetting,
  SeniorTip,
};
