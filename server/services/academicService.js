const Student = require('../models/Student');
const Attendance = require('../models/Attendance');
const Marks = require('../models/Marks');
const Timetable = require('../models/Timetable');
const Assignment = require('../models/Assignment');
const AssignmentSubmission = require('../models/AssignmentSubmission');
const Event = require('../models/Event');
const BusRoute = require('../models/BusRoute');
const Holiday = require('../models/Holiday');

/**
 * Resolves live database-driven queries for the authenticated student.
 */
const resolveAcademicQuery = async (intentType, user, queryText) => {
  const student = await Student.findOne({ userId: user._id }).populate('busRoute');
  if (!student) {
    return {
      message: 'Student record could not be found for your account.',
      replySource: 'College Database',
      section: 'ERP',
    };
  }

  const query = queryText.toLowerCase();

  // ── 1. Attendance Query ─────────────────────────────────────────────────────
  if (intentType === 'ERP_ATTENDANCE') {
    const records = await Attendance.find({ studentId: student._id }).populate('subjectId');
    if (!records || records.length === 0) {
      return {
        message: `No attendance records are currently uploaded for Semester ${student.semester}.`,
        replySource: 'College Database',
        section: 'ERP',
      };
    }

    // Check if query is asking for a specific subject (e.g. "DBMS attendance", "OS attendance")
    const specificRecord = records.find((r) => {
      const code = r.subjectId?.subjectCode?.toLowerCase() || '';
      const name = r.subjectId?.subjectName?.toLowerCase() || '';
      return (
        query.includes(code) ||
        name.split(/\s+/).some((w) => w.length > 2 && query.includes(w))
      );
    });

    if (specificRecord) {
      const pct = specificRecord.totalClasses > 0
        ? Math.round((specificRecord.attendedClasses / specificRecord.totalClasses) * 100)
        : 0;
      const statusText = pct >= 75 ? 'Safe (>= 75%)' : 'Shortage Alert (< 75%)';

      return {
        message: `📊 **${specificRecord.subjectId.subjectName} (${specificRecord.subjectId.subjectCode}) Attendance:**\n- **Attended:** ${specificRecord.attendedClasses} / ${specificRecord.totalClasses} classes\n- **Percentage:** ${pct}%\n- **Status:** ${statusText}${pct < 75 ? `\n\n⚠️ *You must attend classes regularly to stay above the 75% exam eligibility threshold.*` : ''}`,
        replySource: 'College Database',
        section: 'ERP',
      };
    }

    // Otherwise return overall attendance summary
    let total = 0;
    let attended = 0;
    const breakdown = records.map((r) => {
      total += r.totalClasses;
      attended += r.attendedClasses;
      const pct = r.totalClasses > 0 ? Math.round((r.attendedClasses / r.totalClasses) * 100) : 0;
      return `- **${r.subjectId?.subjectCode}**: ${pct}% (${r.attendedClasses}/${r.totalClasses})`;
    });

    const overall = total > 0 ? Math.round((attended / total) * 100) : 0;
    return {
      message: `📊 **Your Attendance Overview:**\n- **Overall Attendance:** ${overall}% (${attended}/${total} classes)\n- **Status:** ${overall >= 75 ? '✅ Safe (Above 75% threshold)' : '⚠️ Warning (Below 75% threshold)'}\n\n**Subject Breakdown:**\n${breakdown.join('\n')}`,
      replySource: 'College Database',
      section: 'ERP',
    };
  }

  // ── 2. Marks Query ──────────────────────────────────────────────────────────
  if (intentType === 'ERP_MARKS') {
    const marks = await Marks.find({ studentId: student._id }).populate('subjectId');
    if (!marks || marks.length === 0) {
      return {
        message: 'No examination marks are currently recorded for this semester.',
        replySource: 'College Database',
        section: 'ERP',
      };
    }

    // Group by subject
    const subjectMarks = {};
    marks.forEach((m) => {
      const code = m.subjectId?.subjectCode || 'General';
      if (!subjectMarks[code]) subjectMarks[code] = [];
      subjectMarks[code].push(`${m.examType}: ${m.marksObtained}/${m.maximumMarks}`);
    });

    const list = Object.entries(subjectMarks)
      .map(([code, scores]) => `- **${code}**: ${scores.join(' | ')}`)
      .join('\n');

    return {
      message: `📝 **Your Academic Results:**\n- **Cumulative CGPA:** ${student.cgpa}\n- **Current Semester SGPA:** ${student.sgpa} (Semester ${student.semester})\n\n**Subject Examination Breakdown:**\n${list}`,
      replySource: 'College Database',
      section: 'ERP',
    };
  }

  // ── 3. Timetable Query ──────────────────────────────────────────────────────
  if (intentType === 'ERP_TIMETABLE') {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const currentDay = days[new Date().getDay()];
    const targetDay = currentDay === 'Sunday' || currentDay === 'Saturday' ? 'Monday' : currentDay;

    const classes = await Timetable.find({
      branch: student.branch,
      section: student.section,
      semester: student.semester,
      dayOfWeek: targetDay,
    })
      .populate('subjectId')
      .sort({ startTime: 1 });

    if (classes.length === 0) {
      return {
        message: `No classes are scheduled for ${targetDay}. Enjoy your day!`,
        replySource: 'College Database',
        section: 'ERP',
      };
    }

    const scheduleList = classes
      .map(
        (c) =>
          `- **${c.startTime} - ${c.endTime}**: ${c.subjectId?.subjectName} (${c.subjectId?.subjectCode}) — *Room: ${c.room}* (Faculty: ${c.facultyName})`
      )
      .join('\n');

    return {
      message: `🗓️ **Class Schedule for ${targetDay}:**\n${scheduleList}`,
      replySource: 'College Database',
      section: 'ERP',
    };
  }

  // ── 4. Assignments Query ────────────────────────────────────────────────────
  if (intentType === 'ERP_ASSIGNMENT') {
    const assignments = await Assignment.find({
      targetBranch: student.branch,
      targetSemester: student.semester,
      $or: [{ targetSection: student.section }, { targetSection: 'all' }],
    })
      .populate('subjectId')
      .sort({ dueDate: 1 });

    const submissions = await AssignmentSubmission.find({ studentId: student._id });
    const subMap = {};
    submissions.forEach((s) => {
      subMap[s.assignmentId.toString()] = s.status;
    });

    const pending = assignments.filter((a) => !subMap[a._id.toString()] || subMap[a._id.toString()] === 'Pending');

    if (pending.length === 0) {
      return {
        message: '🎉 You have no pending assignments! All current course tasks are submitted.',
        replySource: 'College Database',
        section: 'ERP',
      };
    }

    const list = pending
      .map(
        (a) =>
          `- **${a.title}** (${a.subjectId?.subjectCode})\n  Due Date: ${new Date(a.dueDate).toLocaleDateString()} | Max Marks: ${a.maxMarks}`
      )
      .join('\n');

    return {
      message: `📋 **Pending Assignments (${pending.length}):**\n${list}\n\n*Submit them on the Assignments page before the deadline!*`,
      replySource: 'College Database',
      section: 'ERP',
    };
  }

  // ── 5. Events Query ─────────────────────────────────────────────────────────
  if (intentType === 'ERP_EVENT') {
    const events = await Event.find({ isActive: true, date: { $gte: new Date() } })
      .sort({ date: 1 })
      .limit(4);

    if (events.length === 0) {
      return {
        message: 'There are no active upcoming events scheduled right now.',
        replySource: 'College Database',
        section: 'ERP',
      };
    }

    const list = events
      .map(
        (e) =>
          `- **${e.title}** [${e.category}]\n  📅 ${new Date(e.date).toLocaleDateString()} at ${e.time} | 📍 Venue: ${e.venue}\n  ${e.description}`
      )
      .join('\n\n');

    return {
      message: `🎉 **Upcoming Campus Events:**\n\n${list}`,
      replySource: 'College Database',
      section: 'ERP',
    };
  }

  // ── 6. Bus & Transport Query ────────────────────────────────────────────────
  if (intentType === 'ERP_BUS') {
    const routes = await BusRoute.find().sort({ routeNumber: 1 });
    const list = routes
      .map(
        (r) =>
          `- **Route ${r.routeNumber} (${r.routeName}):** Pickup ${r.startTime} AM | Return ${r.returnTime} PM\n  *Key stops: ${r.stops.map((s) => s.stopName).join(' ➔ ')}*`
      )
      .join('\n\n');

    return {
      message: `🚌 **College Bus Transport Routes:**\n\n${list}`,
      replySource: 'College Database',
      section: 'ERP',
    };
  }

  // ── 7. Holidays Query ───────────────────────────────────────────────────────
  if (intentType === 'ERP_HOLIDAY') {
    const holidays = await Holiday.find({ date: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } })
      .sort({ date: 1 })
      .limit(5);

    if (holidays.length === 0) {
      return {
        message: 'No upcoming holidays are listed in the academic calendar for this term.',
        replySource: 'College Database',
        section: 'ERP',
      };
    }

    const list = holidays
      .map((h) => `- **${h.name}**: ${new Date(h.date).toLocaleDateString()} (${h.holidayType})`)
      .join('\n');

    return {
      message: `📅 **Upcoming Holidays & Breaks:**\n${list}`,
      replySource: 'College Database',
      section: 'ERP',
    };
  }

  return null;
};

module.exports = { resolveAcademicQuery };
