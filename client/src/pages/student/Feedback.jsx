import { useState, useEffect } from 'react';
import chatService from '../../services/chatService';
import {
  MessageSquare,
  Lightbulb,
  Send,
  CheckCircle2,
  Clock,
  AlertCircle,
  HelpCircle,
  Loader2,
  History,
} from 'lucide-react';
import toast from 'react-hot-toast';

const Feedback = () => {
  const [activeTab, setActiveTab] = useState('feedback'); // 'feedback' or 'tips'
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackType, setFeedbackType] = useState('General Feedback');
  const [myFeedbacks, setMyFeedbacks] = useState([]);
  const [loadingMyFeedbacks, setLoadingMyFeedbacks] = useState(true);

  const [tipText, setTipText] = useState('');
  const [tipCategory, setTipCategory] = useState('Academics');
  const [approvedTips, setApprovedTips] = useState([]);
  const [submittingTip, setSubmittingTip] = useState(false);
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    fetchMyFeedbacks();
    fetchTips();
  }, []);

  const fetchMyFeedbacks = async () => {
    try {
      setLoadingMyFeedbacks(true);
      const res = await chatService.getMyFeedback();
      setMyFeedbacks(res || []);
    } catch (err) {
      console.error('Failed to load my feedbacks:', err);
    } finally {
      setLoadingMyFeedbacks(false);
    }
  };

  const fetchTips = async () => {
    try {
      const res = await chatService.getApprovedSeniorTips();
      setApprovedTips(res || []);
    } catch (err) {
      console.error('Failed to load senior tips:', err);
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    setSubmittingFeedback(true);
    try {
      const res = await chatService.submitFeedback(feedbackText, feedbackType);
      toast.success('Feedback submitted! Thank you for helping us improve.');
      setFeedbackText('');
      if (res.data) {
        setMyFeedbacks((prev) => [res.data, ...prev]);
      } else {
        fetchMyFeedbacks();
      }
    } catch (err) {
      toast.error('Failed to submit feedback.');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const handleTipSubmit = async (e) => {
    e.preventDefault();
    if (!tipText.trim()) return;

    setSubmittingTip(true);
    try {
      await chatService.submitSeniorTip(tipText, tipCategory);
      toast.success('Tip submitted! It will appear once approved by admin.');
      setTipText('');
    } catch (err) {
      toast.error('Failed to submit senior tip.');
    } finally {
      setSubmittingTip(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'resolved':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
            <CheckCircle2 className="w-3 h-3" /> Resolved
          </span>
        );
      case 'reviewed':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300">
            <AlertCircle className="w-3 h-3" /> Under Review
          </span>
        );
      case 'pending':
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
            <Clock className="w-3 h-3" /> Pending Review
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Feedback & Senior Guidance</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Share your campus experience, report bugs, track resolution status, or pass down valuable advice to junior students.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 pb-2">
        <button
          onClick={() => setActiveTab('feedback')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${activeTab === 'feedback'
              ? 'bg-primary-600 text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Submit Feedback & View History ({myFeedbacks.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('tips')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${activeTab === 'tips'
              ? 'bg-primary-600 text-white shadow-sm'
              : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
        >
          <Lightbulb className="w-3.5 h-3.5" />
          <span>Senior Tips for Juniors ({approvedTips.length})</span>
        </button>
      </div>

      {/* ── Tab 1: Feedback Form & History ── */}
      {activeTab === 'feedback' && (
        <div className="space-y-6">
          {/* Submission Card */}
          <div className="card p-6">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-4">
              Help Us Improve CampusSaathi
            </h3>
            <form onSubmit={handleFeedbackSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Category
                </label>
                <select
                  value={feedbackType}
                  onChange={(e) => setFeedbackType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="General Feedback">General Feedback</option>
                  <option value="Bug Report">Bug Report</option>
                  <option value="Feature Request">Feature Request</option>
                  <option value="Campus Suggestion">Campus Suggestion</option>
                  <option value="Hostel & Mess">Hostel & Mess</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wider">
                  Your Message
                </label>
                <textarea
                  rows={4}
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  placeholder="Describe your suggestion, grievance, or issue in detail..."
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>

              <button
                type="submit"
                disabled={submittingFeedback}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white font-medium text-xs shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {submittingFeedback ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>{submittingFeedback ? 'Submitting...' : 'Send Feedback'}</span>
              </button>
            </form>
          </div>

          {/* Feedback History List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs uppercase tracking-wider text-gray-500 flex items-center gap-2">
                <History className="w-3.5 h-3.5" />
                <span>Your Submitted Feedback & Status</span>
              </h4>
              <span className="text-xs text-gray-400">
                {myFeedbacks.length} {myFeedbacks.length === 1 ? 'submission' : 'submissions'}
              </span>
            </div>

            {loadingMyFeedbacks ? (
              <div className="flex items-center justify-center p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
                <Loader2 className="w-6 h-6 animate-spin text-primary-600" />
              </div>
            ) : myFeedbacks.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 text-xs">
                You haven't submitted any feedback yet. Share your experience or report bugs above!
              </div>
            ) : (
              <div className="space-y-3">
                {myFeedbacks.map((item) => (
                  <div
                    key={item._id}
                    className="p-4 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                          {item.category}
                        </span>
                        {getStatusBadge(item.status)}
                      </div>
                      <span className="text-[10px] text-gray-400">
                        {new Date(item.createdAt).toLocaleString(undefined, {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                    </div>

                    <p className="text-xs text-gray-800 dark:text-gray-200 leading-relaxed">
                      {item.message}
                    </p>

                    {item.adminNotes && (
                      <div className="mt-2 p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-xs">
                        <span className="font-semibold text-emerald-800 dark:text-emerald-300 block mb-0.5 text-[11px]">
                          Admin Resolution Note:
                        </span>
                        <p className="text-emerald-700 dark:text-emerald-200 text-[11px] leading-relaxed">
                          {item.adminNotes}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Tab 2: Senior Tips ── */}
      {activeTab === 'tips' && (
        <div className="space-y-6">
          {/* Tip Submission Form */}
          <div className="card p-5 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-gray-900 dark:to-gray-800 border-amber-200 dark:border-gray-700">
            <h3 className="font-bold text-sm text-gray-900 dark:text-white flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4 text-amber-500" />
              <span>Submit a Tip as a Senior</span>
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              Share real exam strategies, placement tips, or hostel survival advice with junior batches. All tips are reviewed by administrators before being published.
            </p>

            <form onSubmit={handleTipSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                    Category
                  </label>
                  <select
                    value={tipCategory}
                    onChange={(e) => setTipCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="Academics">Academics</option>
                    <option value="Placements">Placements</option>
                    <option value="Exam Prep">Exam Prep</option>
                    <option value="Hostel Life">Hostel Life</option>
                    <option value="Extracurricular">Extracurricular</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                    Your Advice / Tip
                  </label>
                  <input
                    type="text"
                    value={tipText}
                    onChange={(e) => setTipText(e.target.value)}
                    placeholder="e.g. Focus on Striver's SDE sheet for DSA..."
                    required
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingTip}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-sm transition-all cursor-pointer disabled:opacity-50"
              >
                {submittingTip && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{submittingTip ? 'Submitting...' : 'Submit Tip for Review'}</span>
              </button>
            </form>
          </div>

          {/* List of Approved Tips */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-gray-500">
              Community Senior Advice
            </h4>
            {approvedTips.length === 0 ? (
              <div className="p-8 text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 text-xs">
                No approved senior tips yet. Be the first senior to share guidance!
              </div>
            ) : (
              approvedTips.map((tip) => (
                <div key={tip._id} className="card p-4 hover:shadow-sm transition-shadow">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="badge text-[10px] bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300">
                      {tip.category}
                    </span>
                    <span className="text-[10px] text-gray-400">{tip.studentName}</span>
                  </div>
                  <p className="text-xs text-gray-700 dark:text-gray-200 leading-relaxed font-medium">
                    "{tip.tipText}"
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Feedback;
