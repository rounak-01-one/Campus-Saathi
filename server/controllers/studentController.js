require('../models'); // Ensure all schemas are registered
const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const Timetable = require('../models/Timetable');
const Assignment = require('../models/Assignment');
const AssignmentSubmission = require('../models/AssignmentSubmission');
const Event = require('../models/Event');
const Notification = require('../models/Notification');
const Resource = require('../models/Resource');
const BusRoute = require('../models/BusRoute');
const Holiday = require('../models/Holiday');

// Helper to get authenticated student document
const getStudentDoc = async (userId) => {
  const student = await Student.findOne({ userId }).populate('busRoute');
  return student;
};

// @desc    Get aggregated student dashboard data
// @route   GET /api/student/dashboard
// @access  Private (Student)
const getDashboard = async (req, res, next) => {
  try {
    const student = await getStudentDoc(req.user._id);
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    // 1. Attendance Summary
    const attendanceRecords = await Attendance.find({ studentId: student._id }).populate('subjectId');
    let totalClasses = 0;
    let attendedClasses = 0;
    attendanceRecords.forEach((att) => {
      totalClasses += att.totalClasses;
      attendedClasses += att.attendedClasses;
    });
    const overallAttendance = totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 0;

    // 2. Today's Timetable
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDay = days[new Date().getDay()];
    // If weekend, show Monday's schedule as preview
    const queryDay = currentDay === 'Sunday' || currentDay === 'Saturday' ? 'Monday' : currentDay;

    const todayClasses = await Timetable.find({
      branch: student.branch,
      section: student.section,
      semester: student.semester,
      dayOfWeek: queryDay,
    })
      .populate('subjectId')
      .sort({ startTime: 1 });

    // 3. Pending Assignments
    const allAssignments = await Assignment.find({
      targetBranch: student.branch,
      targetSemester: student.semester,
      $or: [{ targetSection: student.section }, { targetSection: 'all' }],
      dueDate: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) }, // within last 30 days
    })
      .populate('subjectId')
      .sort({ dueDate: 1 });

    // Check submissions
    const submissions = await AssignmentSubmission.find({ studentId: student._id });
    const submissionMap = {};
    submissions.forEach((s) => {
      submissionMap[s.assignmentId.toString()] = s.status;
    });

    const pendingAssignments = allAssignments.filter(
      (a) => !submissionMap[a._id.toString()] || submissionMap[a._id.toString()] === 'Pending'
    );

    // 4. Upcoming Events
    const upcomingEvents = await Event.find({
      isActive: true,
      date: { $gte: new Date() },
    })
      .sort({ date: 1 })
      .limit(4);

    // 5. Recent Notifications
    const recentNotifications = await Notification.find({
      $or: [{ targetRole: 'all' }, { targetRole: 'student' }],
    })
      .sort({ createdAt: -1 })
      .limit(5);

    res.status(200).json({
      success: true,
      data: {
        profile: student,
        metrics: {
          overallAttendance,
          totalAttended: attendedClasses,
          totalClasses,
          cgpa: student.cgpa,
          sgpa: student.sgpa,
          pendingAssignmentsCount: pendingAssignments.length,
          upcomingEventsCount: upcomingEvents.length,
        },
        timetableToday: {
          day: queryDay,
          isWeekendPreview: currentDay === 'Sunday' || currentDay === 'Saturday',
          classes: todayClasses,
        },
        pendingAssignments: pendingAssignments.slice(0, 4),
        upcomingEvents,
        recentNotifications,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get detailed subject-wise attendance
// @route   GET /api/student/attendance
// @access  Private (Student)
const getAttendance = async (req, res, next) => {
  try {
    const student = await getStudentDoc(req.user._id);
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found.' });

    const records = await Attendance.find({ studentId: student._id }).populate('subjectId');

    let totalClasses = 0;
    let attendedClasses = 0;

    const subjects = records.map((r) => {
      totalClasses += r.totalClasses;
      attendedClasses += r.attendedClasses;
      const pct = r.totalClasses > 0 ? Math.round((r.attendedClasses / r.totalClasses) * 100) : 0;

      // Status indicator
      let status = 'Good'; // >= 75%
      let classesNeededFor75 = 0;
      if (pct < 75) {
        status = pct >= 65 ? 'Warning' : 'Critical';
        // (attended + x) / (total + x) >= 0.75 => x >= (0.75 * total - attended) / 0.25
        classesNeededFor75 = Math.max(0, Math.ceil((0.75 * r.totalClasses - r.attendedClasses) / 0.25));
      }

      return {
        _id: r._id,
        subject: r.subjectId,
        attendedClasses: r.attendedClasses,
        totalClasses: r.totalClasses,
        percentage: pct,
        status,
        classesNeededFor75,
      };
    });

    const overallPercentage = totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 0;

    res.status(200).json({
      success: true,
      data: {
        overallPercentage,
        totalAttended: attendedClasses,
        totalClasses,
        subjects,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get academic marks and exam results
// @route   GET /api/student/marks
// @access  Private (Student)
const getMarks = async (req, res, next) => {
  try {
    const student = await getStudentDoc(req.user._id);
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found.' });

    const marksRecords = await Marks.find({ studentId: student._id }).populate('subjectId');

    // Group marks by subject
    const subjectMap = {};
    marksRecords.forEach((m) => {
      const subId = m.subjectId?._id?.toString() || 'unknown';
      if (!subjectMap[subId]) {
        subjectMap[subId] = {
          subject: m.subjectId,
          semester: m.semester,
          exams: [],
          totalObtained: 0,
          totalMax: 0,
        };
      }
      subjectMap[subId].exams.push({
        examType: m.examType,
        marksObtained: m.marksObtained,
        maximumMarks: m.maximumMarks,
        percentage: Math.round((m.marksObtained / m.maximumMarks) * 100),
      });
      subjectMap[subId].totalObtained += m.marksObtained;
      subjectMap[subId].totalMax += m.maximumMarks;
    });

    const subjectWiseMarks = Object.values(subjectMap).map((item) => ({
      ...item,
      overallPercentage: item.totalMax > 0 ? Math.round((item.totalObtained / item.totalMax) * 100) : 0,
    }));

    res.status(200).json({
      success: true,
      data: {
        cgpa: student.cgpa,
        sgpa: student.sgpa,
        semester: student.semester,
        subjectWiseMarks,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get full weekly timetable
// @route   GET /api/student/timetable
// @access  Private (Student)
const getTimetable = async (req, res, next) => {
  try {
    const student = await getStudentDoc(req.user._id);
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found.' });

    const timetable = await Timetable.find({
      branch: student.branch,
      section: student.section,
      semester: student.semester,
    })
      .populate('subjectId')
      .sort({ startTime: 1 });

    // Group by day of week
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const grouped = {};
    days.forEach((day) => {
      grouped[day] = timetable.filter((t) => t.dayOfWeek === day);
    });

    res.status(200).json({
      success: true,
      data: {
        branch: student.branch,
        section: student.section,
        semester: student.semester,
        schedule: grouped,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get student assignments with submission status
// @route   GET /api/student/assignments
// @access  Private (Student)
const getAssignments = async (req, res, next) => {
  try {
    const student = await getStudentDoc(req.user._id);
    if (!student) return res.status(404).json({ success: false, message: 'Student profile not found.' });

    const assignments = await Assignment.find({
      targetBranch: student.branch,
      targetSemester: student.semester,
      $or: [{ targetSection: student.section }, { targetSection: 'all' }],
    })
      .populate('subjectId')
      .sort({ dueDate: 1 });

    const submissions = await AssignmentSubmission.find({ studentId: student._id });
    const submissionMap = {};
    submissions.forEach((s) => {
      submissionMap[s.assignmentId.toString()] = s;
    });

    const now = new Date();
    const enriched = assignments.map((a) => {
      const sub = submissionMap[a._id.toString()];
      const isPastDue = new Date(a.dueDate) < now;
      let status = sub ? sub.status : isPastDue ? 'Overdue' : 'Pending';

      return {
        _id: a._id,
        title: a.title,
        description: a.description,
        dueDate: a.dueDate,
        subject: a.subjectId,
        maxMarks: a.maxMarks,
        status,
        submittedAt: sub?.submittedAt || null,
        grade: sub?.grade || null,
      };
    });

    res.status(200).json({
      success: true,
      data: enriched,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Submit an assignment
// @route   POST /api/student/assignments/:id/submit
// @access  Private (Student)
const submitAssignment = async (req, res, next) => {
  try {
    const student = await getStudentDoc(req.user._id);
    const { id } = req.params;

    const assignment = await Assignment.findById(id);
    if (!assignment) {
      return res.status(404).json({ success: false, message: 'Assignment not found.' });
    }

    const submission = await AssignmentSubmission.findOneAndUpdate(
      { assignmentId: id, studentId: student._id },
      {
        assignmentId: id,
        studentId: student._id,
        status: 'Submitted',
        submittedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    res.status(200).json({
      success: true,
      message: 'Assignment submitted successfully!',
      data: submission,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get upcoming events
// @route   GET /api/student/events
// @access  Private (Student)
const getEvents = async (req, res, next) => {
  try {
    const { category } = req.query;
    const filter = { isActive: true };
    if (category && category !== 'All') {
      filter.category = category;
    }

    const events = await Event.find(filter).sort({ date: 1 });
    res.status(200).json({ success: true, data: events });
  } catch (error) {
    next(error);
  }
};

// @desc    Get academic leaderboard
// @route   GET /api/student/leaderboard
// @access  Private (Student)
const getLeaderboard = async (req, res, next) => {
  try {
    const student = await getStudentDoc(req.user._id);
    const { filter = 'branch' } = req.query; // 'branch' or 'college'

    const query = {};
    if (filter === 'branch' && student) {
      query.branch = student.branch;
      query.semester = student.semester;
    }

    const topStudents = await Student.find(query)
      .select('name studentId branch semester cgpa sgpa section avatar')
      .sort({ cgpa: -1, sgpa: -1 })
      .limit(20);

    // Calculate current student's rank
    let myRank = null;
    topStudents.forEach((s, idx) => {
      if (student && s._id.toString() === student._id.toString()) {
        myRank = idx + 1;
      }
    });

    res.status(200).json({
      success: true,
      data: {
        leaderboard: topStudents,
        myRank,
        currentStudentId: student?._id,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get searchable study resources
// @route   GET /api/student/resources
// @access  Private (Student)
const getResources = async (req, res, next) => {
  try {
    const { branch, semester, type, search } = req.query;
    const filter = {};

    if (branch && branch !== 'All') filter.branch = branch;
    if (semester && semester !== 'All') filter.semester = Number(semester);
    if (type && type !== 'All') filter.resourceType = type;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } },
      ];
    }

    const resources = await Resource.find(filter).populate('subjectId').sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: resources });
  } catch (error) {
    next(error);
  }
};

// @desc    Get campus bus routes
// @route   GET /api/student/bus-routes
// @access  Private (Student)
const getBusRoutes = async (req, res, next) => {
  try {
    const routes = await BusRoute.find().sort({ routeNumber: 1 });
    res.status(200).json({ success: true, data: routes });
  } catch (error) {
    next(error);
  }
};

// @desc    Get academic calendar holidays
// @route   GET /api/student/holidays
// @access  Private (Student)
const getHolidays = async (req, res, next) => {
  try {
    const holidays = await Holiday.find().sort({ date: 1 });
    res.status(200).json({ success: true, data: holidays });
  } catch (error) {
    next(error);
  }
};

module.exports = {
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
};
