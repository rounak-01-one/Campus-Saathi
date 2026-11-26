import { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  Eye,
  Award,
  CalendarCheck,
  GraduationCap,
  X,
  Loader2,
} from 'lucide-react';
import adminService from '../../services/adminService';

const BRANCHES = ['All', 'CSE', 'ECE', 'MECH', 'CIVIL', 'IT'];

const StudentErpViewer = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [branch, setBranch] = useState('All');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [studentDetail, setStudentDetail] = useState(null);

  useEffect(() => {
    fetchStudents();
  }, [branch]);

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = {};
      if (branch !== 'All') params.branch = branch;
      const res = await adminService.getStudents(params);
      setStudents(res);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const handleViewStudent = async (student) => {
    setSelectedStudent(student);
    try {
      setDetailLoading(true);
      const res = await adminService.getStudentDetails(student._id);
      setStudentDetail(res);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to load student details');
    } finally {
      setDetailLoading(false);
    }
  };

  const filtered = students.filter(s => {
    const q = search.toLowerCase();
    const name = s.name?.toLowerCase() || s.userId?.name?.toLowerCase() || '';
    const id = s.studentId?.toLowerCase() || '';
    const email = s.email?.toLowerCase() || s.userId?.email?.toLowerCase() || '';
    return name.includes(q) || id.includes(q) || email.includes(q);
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-600" />
            Student ERP Record Viewer
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Read-only registry of all enrolled students, academic attendance, and semester CGPA
          </p>
        </div>

        {/* Branch Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {BRANCHES.map(b => (
            <button
              key={b}
              onClick={() => setBranch(b)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                branch === b
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50'
              }`}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400" />
        <input
          type="text"
          placeholder="Search by student name, roll number, or enrollment number…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Student Table */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[300px]">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-8 text-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-gray-500 text-sm">
          No students match the criteria.
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-gray-900/60 border-b border-gray-200 dark:border-gray-700 text-gray-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Student ID</th>
                  <th className="px-4 py-3">Branch & Sem</th>
                  <th className="px-4 py-3">CGPA</th>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                {filtered.map((s) => (
                  <tr key={s._id} className="hover:bg-gray-50 dark:hover:bg-gray-750/50 transition-colors">
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-semibold text-gray-900 dark:text-white">
                          {s.name || s.userId?.name || 'Student'}
                        </p>
                        <p className="text-[10px] text-gray-400">
                          {s.email || s.userId?.email || 'N/A'}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono font-medium text-gray-700 dark:text-gray-300">
                      {s.studentId}
                    </td>
                    <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                      {s.branch} • Sem {s.semester}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-blue-600 dark:text-blue-400">
                        {s.cgpa ? s.cgpa.toFixed(2) : 'N/A'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-500 font-mono">
                      Sec {s.section || 'A'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleViewStudent(s)}
                        className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/60 dark:hover:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg font-medium transition-colors cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Inspect Student Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-6 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-gray-800 mb-4">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-base text-gray-900 dark:text-white">
                  Student ERP Record: {selectedStudent.userId?.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedStudent(null)}
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
              </div>
            ) : !studentDetail ? (
              <p className="text-xs text-gray-500">Failed to load details.</p>
            ) : (
              <div className="space-y-5 text-xs">
                {/* Profile Overview */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase">Student ID</span>
                    <span className="font-mono font-bold text-gray-800 dark:text-gray-200">{selectedStudent.studentId}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase">Branch</span>
                    <span className="font-bold text-gray-800 dark:text-gray-200">{selectedStudent.branch} (Sem {selectedStudent.semester})</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase">CGPA</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400">{selectedStudent.cgpa?.toFixed(2)}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block text-[10px] uppercase">Overall Attendance</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {studentDetail.attendanceStats?.percentage}% ({studentDetail.attendanceStats?.totalAttended}/{studentDetail.attendanceStats?.totalConducted})
                    </span>
                  </div>
                </div>

                {/* Subject-wise Attendance */}
                <div>
                  <h4 className="font-bold text-xs text-gray-900 dark:text-white mb-2 flex items-center gap-1.5">
                    <CalendarCheck className="w-4 h-4 text-emerald-600" />
                    Subject Attendance Records
                  </h4>
                  <div className="space-y-1.5">
                    {studentDetail.attendanceStats?.records?.map((att) => {
                      const pct = att.totalClasses > 0 ? Math.round((att.attendedClasses / att.totalClasses) * 100) : 100;
                      return (
                        <div key={att._id} className="p-2.5 rounded-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-between">
                          <div>
                            <p className="font-semibold text-gray-900 dark:text-white">
                              {att.subjectId?.name || 'Subject'} ({att.subjectId?.code})
                            </p>
                            <p className="text-[10px] text-gray-400">
                              {att.attendedClasses} attended out of {att.totalClasses} classes
                            </p>
                          </div>
                          <span className={`font-bold text-xs ${pct >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {pct}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Examination Marks */}
                <div>
                  <h4 className="font-bold text-xs text-gray-900 dark:text-white mb-2 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-blue-600" />
                    Examination Marks
                  </h4>
                  <div className="space-y-1.5">
                    {studentDetail.marks?.map((m) => (
                      <div key={m._id} className="p-2.5 rounded-lg border border-gray-100 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-gray-900 dark:text-white">
                            {m.subjectId?.name || 'Subject'} ({m.subjectId?.code})
                          </p>
                          <p className="text-[10px] text-gray-400 capitalize">
                            Exam: {m.examType || 'Semester'} • Grade: {m.grade || 'A'}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-xs text-blue-600 dark:text-blue-400">
                          {m.marksObtained} / {m.maxMarks}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentErpViewer;
