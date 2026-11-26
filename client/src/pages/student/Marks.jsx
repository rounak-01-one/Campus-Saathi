import { useState, useEffect } from 'react';
import studentService from '../../services/studentService';
import { Award, BookOpen, CheckCircle, TrendingUp, Printer } from 'lucide-react';

const Marks = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMarks = async () => {
      try {
        const res = await studentService.getMarks();
        setData(res);
      } catch (err) {
        console.error('Failed to load marks:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMarks();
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

  const { cgpa, sgpa, semester, subjectWiseMarks } = data || {};

  return (
    <div className="space-y-6">
      {/* ── Page Header with Print ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-primary-600" />
            Academic Examination Results
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Semester {semester || 5} • Internal Assessments & Final Examination Records
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-500 bg-white dark:bg-gray-800 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:text-primary-600 transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Grade Card</span>
        </button>
      </div>

      {/* ── Summary Card ── */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5 bg-gradient-to-br from-primary-500 to-primary-700 text-white">
          <p className="text-xs text-white/80 font-medium">Cumulative CGPA</p>
          <p className="text-3xl font-extrabold mt-1">{cgpa ? cgpa.toFixed(2) : '0.0'}</p>
          <p className="text-[11px] text-white/70 mt-1">Scale of 10.0</p>
        </div>

        <div className="card p-5 bg-gradient-to-br from-indigo-500 to-indigo-700 text-white">
          <p className="text-xs text-white/80 font-medium">Current Semester SGPA</p>
          <p className="text-3xl font-extrabold mt-1">{sgpa ? sgpa.toFixed(2) : '0.0'}</p>
          <p className="text-[11px] text-white/70 mt-1">Semester {semester}</p>
        </div>

        <div className="card p-5 flex items-center justify-between">
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Enrolled Subjects</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {subjectWiseMarks?.length || 0}
            </p>
            <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium mt-1">
              All results published
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-950/50 text-primary-600 dark:text-primary-400 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* ── Subject-Wise Examination Cards ── */}
      <div className="space-y-4">
        <h3 className="font-bold text-sm text-gray-900 dark:text-white">
          Subject-Wise Examination Breakdown
        </h3>

        {subjectWiseMarks?.map((sub, idx) => (
          <div key={idx} className="card p-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
              <div>
                <span className="text-[11px] font-mono font-bold text-primary-600 dark:text-primary-400">
                  {sub.subject?.code}
                </span>
                <h4 className="font-bold text-sm text-gray-900 dark:text-white">
                  {sub.subject?.name}
                </h4>
                <p className="text-[11px] text-gray-500 dark:text-gray-400">
                  Credits: {sub.subject?.credits || 4}
                </p>
              </div>

              <div className="text-left sm:text-right">
                <span className="text-[11px] text-gray-500 dark:text-gray-400 block">Total Obtained</span>
                <span className="text-lg font-extrabold text-gray-900 dark:text-white">
                  {sub.totalMarksObtained} / {sub.totalMaxMarks}
                </span>
                <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 block">
                  Grade: {sub.finalGrade || 'A'}
                </span>
              </div>
            </div>

            {/* Assessment Breakdown Table */}
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-100 dark:border-gray-700">
                    <th className="pb-2 font-semibold">Assessment Component</th>
                    <th className="pb-2 font-semibold text-right">Marks Obtained</th>
                    <th className="pb-2 font-semibold text-right">Max Marks</th>
                    <th className="pb-2 font-semibold text-right">Percentage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                  {sub.components?.map((comp, cIdx) => (
                    <tr key={cIdx} className="text-gray-600 dark:text-gray-300">
                      <td className="py-2 capitalize font-medium">{comp.examType}</td>
                      <td className="py-2 text-right font-mono font-semibold">{comp.marksObtained}</td>
                      <td className="py-2 text-right font-mono text-gray-400">{comp.maxMarks}</td>
                      <td className="py-2 text-right font-mono text-primary-600 dark:text-primary-400 font-bold">
                        {Math.round((comp.marksObtained / comp.maxMarks) * 100)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Marks;
