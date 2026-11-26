import { useState, useEffect } from 'react';
import studentService from '../../services/studentService';
import { FileCheck, Clock, CheckCircle2, AlertCircle, UploadCloud } from 'lucide-react';
import toast from 'react-hot-toast';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);

  const fetchAssignments = async () => {
    try {
      const res = await studentService.getAssignments();
      setAssignments(res);
    } catch (err) {
      console.error('Failed to load assignments:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  const handleSubmit = async (id) => {
    setSubmittingId(id);
    try {
      await studentService.submitAssignment(id);
      toast.success('Assignment submitted successfully!');
      fetchAssignments();
    } catch (err) {
      toast.error('Failed to submit assignment.');
    } finally {
      setSubmittingId(null);
    }
  };

  const filtered = assignments.filter((a) => {
    if (filter === 'Pending') return a.status === 'Pending';
    if (filter === 'Submitted') return a.status === 'Submitted' || a.status === 'Graded';
    if (filter === 'Overdue') return a.status === 'Overdue';
    return true;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-3 border-primary-600/30 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Assignments & Submissions</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Track and submit course assignments before their deadlines.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
          {['All', 'Pending', 'Submitted', 'Overdue'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filter === tab
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <div className="space-y-3.5">
        {filtered.map((item) => {
          const isSubmitted = item.status === 'Submitted' || item.status === 'Graded';
          const isOverdue = item.status === 'Overdue';

          return (
            <div
              key={item._id}
              className="card p-5 hover:border-gray-300 dark:hover:border-gray-600 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono font-bold text-primary-600 dark:text-primary-400">
                      {item.subject?.subjectCode}
                    </span>
                    <span className="text-gray-300 dark:text-gray-600">•</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {item.subject?.subjectName}
                    </span>
                  </div>

                  <h3 className="font-bold text-sm text-gray-900 dark:text-white">{item.title}</h3>
                  <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl">
                    {item.description}
                  </p>
                </div>

                <div className="flex flex-col sm:items-end gap-2 shrink-0">
                  <span
                    className={`badge text-[11px] ${
                      isSubmitted
                        ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : isOverdue
                        ? 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                        : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {item.status}
                  </span>

                  <span className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Due: {new Date(item.dueDate).toLocaleDateString()}
                  </span>
                </div>
              </div>

              {/* Action Bar */}
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs">
                <span className="text-gray-500 dark:text-gray-400">
                  Max Marks: <strong className="text-gray-700 dark:text-gray-200">{item.maxMarks}</strong>
                  {item.grade !== null && ` • Grade: ${item.grade}/${item.maxMarks}`}
                </span>

                {!isSubmitted && (
                  <button
                    onClick={() => handleSubmit(item._id)}
                    disabled={submittingId === item._id}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-600 hover:bg-primary-700 text-white font-medium text-xs shadow-sm transition-all cursor-pointer disabled:opacity-50"
                  >
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>{submittingId === item._id ? 'Submitting...' : 'Mark as Submitted'}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Assignments;
