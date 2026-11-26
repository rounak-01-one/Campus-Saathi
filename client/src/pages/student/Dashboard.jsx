import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import studentService from '../../services/studentService';
import {
  CalendarCheck,
  Award,
  FileCheck,
  Calendar,
  Sparkles,
  ArrowRight,
  Clock,
  MapPin,
  AlertCircle,
  CheckCircle2,
  Bell,
  GraduationCap,
} from 'lucide-react';

const Dashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await studentService.getDashboard();
        setData(res);
      } catch (err) {
        console.error('Failed to load dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-3 border-primary-600/30 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  const { profile, metrics, timetableToday, pendingAssignments, upcomingEvents, recentNotifications } = data || {};

  return (
    <div className="space-y-6">
      {/* ── 1. Hero Student Profile Card ── */}
      <div className="bg-gradient-to-r from-primary-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg shadow-primary-500/10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md border border-white/30 flex items-center justify-center text-2xl font-bold">
              {profile?.name?.charAt(0) || 'S'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold tracking-tight">{profile?.name}</h2>
                <span className="bg-white/20 text-white text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wider backdrop-blur-sm">
                  {profile?.studentId}
                </span>
              </div>
              <p className="text-white/80 text-xs mt-0.5">
                {profile?.branch} Engineering • Year {profile?.year} • Semester {profile?.semester} • Section {profile?.section}
              </p>
            </div>
          </div>

          <Link
            to="/chat"
            className="flex items-center gap-2 bg-white text-primary-700 hover:bg-white/95 px-4 py-2 rounded-xl text-xs font-semibold shadow-md transition-all cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-primary-600" />
            <span>Ask CampusSaathi AI</span>
          </Link>
        </div>
      </div>

      {/* ── 2. Metric KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Attendance */}
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Attendance</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {metrics?.overallAttendance}%
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
            {metrics?.totalAttended} of {metrics?.totalClasses} classes attended
          </p>
        </div>

        {/* Current SGPA */}
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Current SGPA</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {metrics?.sgpa || '0.0'}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
            Cumulative CGPA: <span className="font-semibold text-gray-700 dark:text-gray-300">{metrics?.cgpa}</span>
          </p>
        </div>

        {/* Pending Assignments */}
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Assignments</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <FileCheck className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {metrics?.pendingAssignmentsCount}
          </p>
          <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 font-medium">
            Pending submissions
          </p>
        </div>

        {/* Upcoming Events */}
        <div className="card p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">Upcoming Events</span>
            <div className="w-8 h-8 rounded-lg bg-purple-50 dark:bg-purple-950/50 text-purple-600 dark:text-purple-400 flex items-center justify-center">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
            {metrics?.upcomingEventsCount}
          </p>
          <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-1">
            Active on campus
          </p>
        </div>
      </div>

      {/* ── 3. Two Column Grid: Today's Timetable + Assignments & Alerts ── */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Today's Schedule (2 cols on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Timetable Widget */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary-600" />
                  <span>Classes for {timetableToday?.day}</span>
                </h3>
                {timetableToday?.isWeekendPreview && (
                  <span className="text-[10px] text-gray-400">Weekend preview (showing Monday's classes)</span>
                )}
              </div>
              <Link to="/timetable" className="text-xs text-primary-600 hover:underline flex items-center gap-1 font-medium">
                <span>Full Timetable</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {timetableToday?.classes?.length > 0 ? (
              <div className="space-y-2.5">
                {timetableToday.classes.map((cls, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 font-bold text-xs flex items-center justify-center">
                        {cls.subjectId?.subjectCode || 'SUB'}
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-gray-900 dark:text-white">
                          {cls.subjectId?.subjectName}
                        </p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-0.5">
                          <span>{cls.facultyName}</span>
                          <span>•</span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {cls.room}
                          </span>
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 px-2 py-1 rounded-md border border-gray-200 dark:border-gray-700">
                        <Clock className="w-3 h-3 text-gray-400" />
                        {cls.startTime} - {cls.endTime}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-500 text-center py-6">No scheduled classes for this day.</p>
            )}
          </div>

          {/* Pending Assignments Widget */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                <FileCheck className="w-4 h-4 text-amber-500" />
                <span>Upcoming Assignments</span>
              </h3>
              <Link to="/assignments" className="text-xs text-primary-600 hover:underline flex items-center gap-1 font-medium">
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {pendingAssignments?.length > 0 ? (
              <div className="space-y-2.5">
                {pendingAssignments.map((a) => (
                  <div
                    key={a._id}
                    className="p-3 rounded-xl border border-gray-100 dark:border-gray-700/60 bg-gray-50/50 dark:bg-gray-800/40 flex items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-[10px] font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                        {a.subjectId?.subjectCode} • {a.subjectId?.subjectName}
                      </span>
                      <p className="text-xs font-semibold text-gray-900 dark:text-white mt-0.5">{a.title}</p>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-1 mt-0.5">
                        {a.description}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900/50">
                        Due: {new Date(a.dueDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-6 text-xs text-emerald-600 dark:text-emerald-400 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>All caught up! No pending assignments.</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Events & Notifications */}
        <div className="space-y-6">
          {/* Notifications Widget */}
          <div className="card p-5">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2 mb-3">
              <Bell className="w-4 h-4 text-primary-600" />
              <span>Campus Notices</span>
            </h3>
            <div className="space-y-3">
              {recentNotifications?.map((n) => (
                <div key={n._id} className="pb-3 border-b border-gray-100 dark:border-gray-800 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-primary-600 dark:text-primary-400 uppercase tracking-wider">
                      {n.type}
                    </span>
                    <span className="text-[10px] text-gray-400">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-gray-900 dark:text-white mt-0.5">{n.title}</p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">{n.message}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick AI Assistant Card */}
          <div className="rounded-2xl p-5 bg-gradient-to-br from-indigo-500 to-purple-700 text-white shadow-md">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-5 h-5 text-amber-300" />
              <h4 className="font-bold text-sm">Need Help or Guidance?</h4>
            </div>
            <p className="text-xs text-white/90 leading-relaxed mb-4">
              Ask CampusSaathi about your attendance, exam syllabus, library rules, or career roadmaps.
            </p>
            <Link
              to="/chat"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white text-indigo-700 hover:bg-white/95 font-semibold text-xs transition-all shadow-sm cursor-pointer"
            >
              <span>Open Chatbot</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
