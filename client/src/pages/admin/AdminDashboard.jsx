import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Users,
  HelpCircle,
  Calendar,
  BookOpen,
  MessageSquare,
  Bot,
  AlertCircle,
  ThumbsUp,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Loader2,
} from 'lucide-react';
import adminService from '../../services/adminService';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await adminService.getMetrics();
      setData(res);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard metrics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300">
        <p className="font-medium">{error}</p>
      </div>
    );
  }

  const { metrics, recentFeedback, upcomingEvents } = data || {};

  const statCards = [
    {
      title: 'Enrolled Students',
      value: metrics?.totalStudents ?? 0,
      icon: Users,
      color: 'blue',
      path: '/admin/students',
    },
    {
      title: 'College FAQs',
      value: metrics?.totalFaqs ?? 0,
      icon: HelpCircle,
      color: 'emerald',
      path: '/admin/faqs',
    },
    {
      title: 'Campus Events',
      value: metrics?.activeEvents ?? 0,
      icon: Calendar,
      color: 'purple',
      path: '/admin/events',
    },
    {
      title: 'Study Resources',
      value: metrics?.totalResources ?? 0,
      icon: BookOpen,
      color: 'indigo',
      path: '/admin/resources',
    },
    {
      title: 'Pending Feedback',
      value: metrics?.pendingFeedback ?? 0,
      icon: MessageSquare,
      color: 'amber',
      path: '/admin/feedback',
      highlight: (metrics?.pendingFeedback ?? 0) > 0,
    },
    {
      title: 'Senior Tips',
      value: metrics?.totalTips ?? 0,
      icon: ThumbsUp,
      color: 'rose',
      path: '/admin/tips',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 p-6 sm:p-8 text-white shadow-lg shadow-amber-600/20">
        <div className="relative z-10 max-w-xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-semibold mb-3">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Campus Admin Console</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Campus Operations Control Center
          </h2>
          <p className="mt-2 text-sm text-amber-100">
            Manage official FAQs, broadcast announcements, review student feedback, moderate tips, and inspect ERP records.
          </p>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              onClick={() => navigate(card.path)}
              className={`p-4 rounded-xl border bg-white dark:bg-gray-800 transition-all cursor-pointer hover:shadow-md ${
                card.highlight
                  ? 'border-amber-400 dark:border-amber-500 ring-2 ring-amber-400/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-amber-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700/60 text-gray-700 dark:text-gray-300">
                  <Icon className="w-4 h-4" />
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-amber-500" />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                {card.value}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">
                {card.title}
              </p>
            </div>
          );
        })}
      </div>

      {/* Two Column Layout: Recent Feedback & Upcoming Events */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Feedback Panel */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700 mb-4">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-amber-600" />
              <h3 className="font-bold text-gray-900 dark:text-white text-base">
                Recent Student Feedback
              </h3>
            </div>
            <button
              onClick={() => navigate('/admin/feedback')}
              className="text-xs font-semibold text-amber-600 dark:text-amber-400 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {!recentFeedback || recentFeedback.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 py-6 text-center">
              No feedback submissions yet.
            </p>
          ) : (
            <div className="space-y-3">
              {recentFeedback.map((fb) => (
                <div
                  key={fb._id}
                  className="p-3 rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                        {fb.category}
                      </span>
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded ${
                        fb.status === 'resolved'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : fb.status === 'reviewed'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}>
                        {fb.status}
                      </span>
                    </div>
                    <p className="text-xs text-gray-900 dark:text-white line-clamp-2">
                      {fb.message}
                    </p>
                    <p className="text-[10px] text-gray-400 mt-1">
                      By {fb.userId?.name || 'Anonymous Student'} • {new Date(fb.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Upcoming Campus Events */}
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700 mb-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-purple-600" />
              <h3 className="font-bold text-gray-900 dark:text-white text-base">
                Upcoming Events Schedule
              </h3>
            </div>
            <button
              onClick={() => navigate('/admin/events')}
              className="text-xs font-semibold text-purple-600 dark:text-purple-400 hover:underline flex items-center gap-1"
            >
              <span>Manage Events</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          {!upcomingEvents || upcomingEvents.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 py-6 text-center">
              No upcoming events scheduled.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((evt) => (
                <div
                  key={evt._id}
                  className="p-3 rounded-lg border border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                      {evt.title}
                    </p>
                    <p className="text-[10px] text-gray-500 dark:text-gray-400">
                      📍 {evt.venue} • {new Date(evt.date).toLocaleDateString()} at {evt.time}
                    </p>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 shrink-0">
                    {evt.category}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
