import { useState, useEffect } from 'react';
import {
  MessageSquare,
  CheckCircle2,
  Clock,
  AlertCircle,
  Filter,
  Loader2,
  Save,
  Trash2,
} from 'lucide-react';
import adminService from '../../services/adminService';

const FeedbackReview = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [updating, setUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchFeedback();
  }, [statusFilter]);

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const res = await adminService.getFeedback(statusFilter || undefined);
      setFeedbackList(res || []);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load feedback');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDetail = (fb) => {
    setSelectedItem(fb);
    setNewStatus(fb.status);
    setAdminNotes(fb.adminNotes || '');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;

    try {
      setUpdating(true);
      const updated = await adminService.updateFeedbackStatus(selectedItem._id, newStatus, adminNotes);
      setFeedbackList(prev => prev.map(f => f._id === updated._id ? { ...f, ...updated } : f));
      setSelectedItem(null);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update feedback');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteFeedback = async (id, e) => {
    if (e) e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this feedback permanently?')) return;

    try {
      setDeletingId(id);
      await adminService.deleteFeedback(id);
      setFeedbackList(prev => prev.filter(f => f._id !== id));
      if (selectedItem?._id === id) {
        setSelectedItem(null);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete feedback');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-600" />
            Student Feedback Review
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Review, update status, and manage student grievances, feature requests, bug reports, and hostel feedback
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto">
          {['', 'pending', 'reviewed', 'resolved'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-colors cursor-pointer ${
                statusFilter === s
                  ? 'bg-amber-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50'
              }`}
            >
              {s || 'All Feedback'}
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: List + Detail Pane */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Feedback List */}
        <div className={`space-y-3 ${selectedItem ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          {loading ? (
            <div className="flex items-center justify-center min-h-[300px]">
              <Loader2 className="w-8 h-8 animate-spin text-amber-600" />
            </div>
          ) : feedbackList.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 text-sm">
              No feedback submissions match this filter.
            </div>
          ) : (
            feedbackList.map((fb) => (
              <div
                key={fb._id}
                onClick={() => handleOpenDetail(fb)}
                className={`p-4 bg-white dark:bg-gray-800 border rounded-xl shadow-sm cursor-pointer transition-all ${
                  selectedItem?._id === fb._id
                    ? 'border-amber-500 ring-2 ring-amber-500/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-amber-300'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                        {fb.category}
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        fb.status === 'resolved'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : fb.status === 'reviewed'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}>
                        {fb.status}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-gray-900 dark:text-white line-clamp-2">
                      {fb.message}
                    </p>
                    <p className="text-[10px] text-gray-400">
                      By {fb.userId?.name || 'Student'} ({fb.userId?.email || 'N/A'}) • {new Date(fb.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Actions on Card */}
                  <div className="flex items-center gap-1.5 self-center">
                    <button
                      onClick={(e) => handleDeleteFeedback(fb._id, e)}
                      title="Delete Feedback"
                      disabled={deletingId === fb._id}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition-colors cursor-pointer"
                    >
                      {deletingId === fb._id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-red-600" />
                      ) : (
                        <Trash2 className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Selected Feedback Detail & Status Update Drawer */}
        {selectedItem && (
          <div className="bg-white dark:bg-gray-800 border border-amber-300 dark:border-amber-700/60 rounded-2xl p-5 shadow-lg space-y-4 self-start sticky top-20">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-700">
              <h3 className="font-bold text-sm text-gray-900 dark:text-white">
                Feedback Details
              </h3>
              <button
                onClick={() => setSelectedItem(null)}
                className="text-xs text-gray-400 hover:text-gray-600"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <span className="font-semibold text-gray-500 block">Submitted By:</span>
                <span className="text-gray-900 dark:text-white font-medium">
                  {selectedItem.userId?.name} ({selectedItem.userId?.email})
                </span>
              </div>
              <div>
                <span className="font-semibold text-gray-500 block">Category:</span>
                <span className="text-gray-900 dark:text-white capitalize">
                  {selectedItem.category}
                </span>
              </div>
              <div>
                <span className="font-semibold text-gray-500 block">Feedback:</span>
                <div className="p-3 bg-gray-50 dark:bg-gray-900 rounded-xl text-gray-800 dark:text-gray-200 mt-1 leading-relaxed">
                  {selectedItem.message}
                </div>
              </div>
            </div>

            {/* Action Form */}
            <form onSubmit={handleUpdate} className="space-y-3 pt-2 border-t border-gray-100 dark:border-gray-700">
              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Update Resolution Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                >
                  <option value="pending">Pending</option>
                  <option value="reviewed">Reviewed</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Admin Resolution Notes
                </label>
                <textarea
                  rows={3}
                  placeholder="Actions taken, internal notes, or remarks…"
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={updating}
                  className="flex-1 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {updating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Save Resolution</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDeleteFeedback(selectedItem._id)}
                  title="Delete Feedback"
                  className="px-3 py-2 border border-red-200 dark:border-red-900/60 bg-red-50 hover:bg-red-100 dark:bg-red-950/40 dark:hover:bg-red-900/60 text-red-600 dark:text-red-400 text-xs font-semibold rounded-xl transition-colors flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeedbackReview;
