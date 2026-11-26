import { useState, useEffect } from 'react';
import {
  Bell,
  Send,
  Trash2,
  AlertTriangle,
  Info,
  CheckCircle,
  X,
  Loader2,
  Users,
} from 'lucide-react';
import adminService from '../../services/adminService';

const AUDIENCES = ['ALL', 'CSE', 'ECE', 'MECH', 'CIVIL', 'IT'];
const PRIORITIES = ['low', 'normal', 'high', 'urgent'];
const CATEGORIES = ['Announcement', 'Academic', 'Exam', 'Placement', 'Event', 'Urgent'];

const NotificationBroadcaster = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [broadcasting, setBroadcasting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    category: 'Announcement',
    priority: 'normal',
    targetAudience: 'ALL',
  });
  const [successMsg, setSuccessMsg] = useState(null);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await adminService.getNotifications();
      setNotifications(res);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.message) return;

    try {
      setBroadcasting(true);
      const newNotif = await adminService.broadcastNotification(formData);
      setNotifications(prev => [newNotif, ...prev]);
      setFormData({
        title: '',
        message: '',
        category: 'Announcement',
        priority: 'normal',
        targetAudience: 'ALL',
      });
      setSuccessMsg('Notification broadcasted to students successfully!');
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to broadcast notification');
    } finally {
      setBroadcasting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this broadcasted notification?')) return;
    try {
      await adminService.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete notification');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Bell className="w-5 h-5 text-amber-600" />
          Campus Notification Broadcaster
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Push real-time alerts and announcements to all students or specific departments
        </p>
      </div>

      {successMsg && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Broadcast Form Card */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm">
        <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-2">
          <Send className="w-4 h-4 text-amber-600" />
          Broadcast New Announcement
        </h3>

        <form onSubmit={handleBroadcast} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. End Semester Exam Registration Deadline"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
              >
                {CATEGORIES.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Priority
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
              >
                {PRIORITIES.map(p => (
                  <option key={p} value={p}>{p.toUpperCase()}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Target Audience
              </label>
              <select
                value={formData.targetAudience}
                onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
              >
                {AUDIENCES.map(a => (
                  <option key={a} value={a}>{a === 'ALL' ? 'All Students (Campus-wide)' : `${a} Branch Only`}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Message Content *
            </label>
            <textarea
              rows={3}
              required
              placeholder="Full details of the notice for students…"
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex justify-end pt-1">
            <button
              type="submit"
              disabled={broadcasting}
              className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow-md transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {broadcasting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              <span>Broadcast Notice</span>
            </button>
          </div>
        </form>
      </div>

      {/* Broadcast History */}
      <div className="space-y-3">
        <h3 className="font-bold text-sm text-gray-900 dark:text-white">
          Broadcast History ({notifications.length})
        </h3>

        {loading ? (
          <div className="flex items-center justify-center min-h-[200px]">
            <Loader2 className="w-6 h-6 animate-spin text-amber-600" />
          </div>
        ) : notifications.length === 0 ? (
          <div className="p-6 text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 text-xs">
            No notices broadcasted yet.
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((notif) => (
              <div
                key={notif._id}
                className="p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm flex items-start justify-between gap-3"
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300">
                      {notif.category}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                      Audience: {notif.targetAudience}
                    </span>
                    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                      notif.priority === 'urgent'
                        ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300'
                        : notif.priority === 'high'
                        ? 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300'
                        : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                    }`}>
                      {notif.priority}
                    </span>
                  </div>
                  <h4 className="font-semibold text-sm text-gray-900 dark:text-white">
                    {notif.title}
                  </h4>
                  <p className="text-xs text-gray-600 dark:text-gray-300">
                    {notif.message}
                  </p>
                  <p className="text-[10px] text-gray-400 pt-1">
                    Sent on {new Date(notif.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(notif._id)}
                  title="Delete notice"
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationBroadcaster;
