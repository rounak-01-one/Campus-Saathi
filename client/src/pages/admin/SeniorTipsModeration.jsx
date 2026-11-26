import { useState, useEffect } from 'react';
import {
  ThumbsUp,
  Check,
  X,
  Trash2,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import adminService from '../../services/adminService';

const SeniorTipsModeration = () => {
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    fetchTips();
  }, []);

  const fetchTips = async () => {
    try {
      setLoading(true);
      const res = await adminService.getSeniorTips();
      setTips(res || []);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load senior tips');
    } finally {
      setLoading(false);
    }
  };

  const handleSetStatus = async (id, isApproved) => {
    try {
      setProcessingId(id);
      const updated = await adminService.setTipStatus(id, isApproved);
      setTips(prev => prev.map(t => t._id === updated._id ? updated : t));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update tip status');
    } finally {
      setProcessingId(null);
    }
  };

  const handleToggle = async (id) => {
    try {
      setProcessingId(id);
      const updated = await adminService.toggleTipApproval(id);
      setTips(prev => prev.map(t => t._id === updated._id ? updated : t));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle tip status');
    } finally {
      setProcessingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this senior tip permanently?')) return;
    try {
      setProcessingId(id);
      await adminService.deleteSeniorTip(id);
      setTips(prev => prev.filter(t => t._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete tip');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <ThumbsUp className="w-5 h-5 text-rose-600" />
          Senior Advice & Tips Moderation
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Approve or decline advice contributed by graduating seniors before it is displayed on student dashboards, or delete inappropriate submissions.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <Loader2 className="w-8 h-8 animate-spin text-rose-600" />
        </div>
      ) : tips.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 text-sm">
          No senior tips submitted yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tips.map((tip) => (
            <div
              key={tip._id}
              className={`p-4 bg-white dark:bg-gray-800 border rounded-xl shadow-sm flex flex-col justify-between transition-colors ${tip.isApproved
                  ? 'border-emerald-200 dark:border-emerald-800/60'
                  : 'border-amber-300 dark:border-amber-800/80 bg-amber-50/20'
                }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                    {tip.category || 'General'}
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${tip.isApproved
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                    }`}>
                    {tip.isApproved ? 'Approved' : 'Pending Approval'}
                  </span>
                </div>

                <p className="text-xs text-gray-800 dark:text-gray-200 leading-relaxed font-medium">
                  "{tip.tipText || tip.tip || tip.content}"
                </p>

                <p className="text-[10px] text-gray-400">
                  By {tip.studentName || 'Senior Batch'} ({tip.branch || 'CSE'}, Year {tip.year || '4'}) • {new Date(tip.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="pt-3 border-t border-gray-100 dark:border-gray-700 mt-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {tip.isApproved ? (
                    <button
                      onClick={() => handleSetStatus(tip._id, false)}
                      disabled={processingId === tip._id}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-100 hover:bg-amber-200 text-amber-800 dark:bg-amber-950 dark:text-amber-300 transition-colors cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Decline / Revoke</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSetStatus(tip._id, true)}
                      disabled={processingId === tip._id}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white transition-colors cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve Tip</span>
                    </button>
                  )}
                </div>

                <button
                  onClick={() => handleDelete(tip._id)}
                  disabled={processingId === tip._id}
                  title="Delete tip permanently"
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors cursor-pointer"
                >
                  {processingId === tip._id ? (
                    <Loader2 className="w-4 h-4 animate-spin text-red-600" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SeniorTipsModeration;
