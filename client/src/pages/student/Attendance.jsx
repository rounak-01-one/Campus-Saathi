import { useState, useEffect } from 'react';
import studentService from '../../services/studentService';
import { CalendarCheck, AlertTriangle, CheckCircle2, AlertOctagon, Printer, BarChart3 } from 'lucide-react';

const Attendance = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        const res = await studentService.getAttendance();
        setData(res);
      } catch (err) {
        console.error('Failed to load attendance:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-3 border-primary-600/30 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  const { overallPercentage, totalAttended, totalClasses, subjects } = data || {};
  const safeCount = subjects?.filter(s => s.percentage >= 75).length || 0;
  const shortageCount = (subjects?.length || 0) - safeCount;

  return (
    <div className="space-y-6">
      {/* ── Overview Header Card ── */}
      <div className="card p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 border-blue-100 dark:border-gray-700">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-primary-600" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Overall Attendance Status</h2>
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Minimum mandatory college requirement is <strong className="text-gray-700 dark:text-gray-200">75%</strong> in each subject.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-3xl font-extrabold text-primary-600 dark:text-primary-400">
                {overallPercentage}%
              </span>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                {totalAttended} / {totalClasses} classes
              </p>
            </div>

            <button
              onClick={handlePrint}
              title="Print official attendance summary"
              className="p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-primary-500 text-gray-600 dark:text-gray-300 hover:text-primary-600 transition-colors cursor-pointer shadow-xs"
            >
              <Printer className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 dark:bg-gray-700 h-3 rounded-full mt-4 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-500 ${overallPercentage >= 75
                ? 'bg-emerald-500'
                : overallPercentage >= 65
                  ? 'bg-amber-500'
                  : 'bg-red-500'
              }`}
            style={{ width: `${Math.min(overallPercentage, 100)}%` }}
          />
        </div>

        {/* Status Pills */}
        <div className="flex items-center gap-3 mt-4 pt-3 border-t border-blue-100/60 dark:border-gray-700 text-xs">
          <span className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
            <CheckCircle2 className="w-4 h-4" /> {safeCount} Subjects Safe (≥75%)
          </span>
          {shortageCount > 0 && (
            <span className="flex items-center gap-1.5 text-rose-700 dark:text-rose-400 font-semibold">
              <AlertTriangle className="w-4 h-4" /> {shortageCount} Shortage Risk
            </span>
          )}
        </div>
      </div>

      {/* ── Visual Attendance Comparison Chart ── */}
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-primary-600" />
            <h3 className="font-bold text-sm text-gray-900 dark:text-white">
              Subject Attendance Chart (75% Threshold Line)
            </h3>
          </div>
          <span className="text-[11px] text-gray-400">Threshold: 75%</span>
        </div>

        {/* SVG-based Bar Chart */}
        <div className="space-y-3 pt-2">
          {subjects?.map((item) => {
            const isSafe = item.percentage >= 75;
            return (
              <div key={item._id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-gray-800 dark:text-gray-200 truncate max-w-[200px] sm:max-w-xs">
                    {item.subject?.subjectCode} — {item.subject?.subjectName}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-400 font-mono">
                      {item.attendedClasses}/{item.totalClasses}
                    </span>
                    <span className={`font-bold ${isSafe ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600'}`}>
                      {item.percentage}%
                    </span>
                  </div>
                </div>

                <div className="relative w-full bg-gray-100 dark:bg-gray-700/60 h-4 rounded-lg overflow-hidden">
                  <div className="absolute top-0 bottom-0 left-[75%] w-0.5 bg-gray-400 dark:bg-gray-500 z-10" />
                  <div
                    className={`h-full rounded-lg transition-all duration-500 ${isSafe ? 'bg-emerald-500' : 'bg-rose-500'
                      }`}
                    style={{ width: `${Math.min(item.percentage, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Subject-Wise Cards Grid ── */}
      <div>
        <h3 className="font-bold text-sm text-gray-900 dark:text-white mb-3">
          Subject Details
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects?.map((item) => {
            const isSafe = item.percentage >= 75;
            const isWarning = item.percentage >= 65 && item.percentage < 75;

            return (
              <div key={item._id} className="card p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300">
                      {item.subject?.subjectCode}
                    </span>
                    <span
                      className={`badge text-[10px] ${isSafe
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : isWarning
                            ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                            : 'bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-300'
                        }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <h4 className="font-bold text-sm text-gray-900 dark:text-white line-clamp-1">
                    {item.subject?.subjectName}
                  </h4>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                    Faculty: {item.subject?.facultyName || 'Department Faculty'}
                  </p>

                  <div className="mt-4 flex items-end justify-between">
                    <div>
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        {item.percentage}%
                      </span>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400">
                        {item.attendedClasses} / {item.totalClasses} classes
                      </p>
                    </div>

                    {!isSafe && (
                      <div className="text-right">
                        <span className="text-[10px] font-semibold text-red-600 dark:text-red-400 block">
                          Attend next {item.classesNeededFor75} classes
                        </span>
                        <span className="text-[9px] text-gray-400">to reach 75%</span>
                      </div>
                    )}
                  </div>

                  <div className="w-full bg-gray-100 dark:bg-gray-700/60 h-2 rounded-full mt-2.5 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${isSafe ? 'bg-emerald-500' : isWarning ? 'bg-amber-500' : 'bg-red-500'
                        }`}
                      style={{ width: `${Math.min(item.percentage, 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Attendance;
