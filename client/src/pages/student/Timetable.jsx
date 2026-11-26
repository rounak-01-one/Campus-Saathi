import { useState, useEffect } from 'react';
import studentService from '../../services/studentService';
import { Calendar, Clock, MapPin, User, ChevronRight, Printer } from 'lucide-react';

const Timetable = () => {
  const [data, setData] = useState(null);
  const [activeDay, setActiveDay] = useState('Monday');
  const [loading, setLoading] = useState(true);

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  useEffect(() => {
    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const today = dayNames[new Date().getDay()];
    if (days.includes(today)) {
      setActiveDay(today);
    }

    const fetchTimetable = async () => {
      try {
        const res = await studentService.getTimetable();
        setData(res);
      } catch (err) {
        console.error('Failed to load timetable:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTimetable();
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

  const schedule = data?.schedule || {};
  const currentDayClasses = schedule[activeDay] || [];

  return (
    <div className="space-y-6">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary-600" />
            Weekly Class Schedule
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {data?.branch || 'CSE'} • Semester {data?.semester || 5} • Section {data?.section || 'A'}
          </p>
        </div>

        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-primary-500 bg-white dark:bg-gray-800 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:text-primary-600 transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Print Schedule</span>
        </button>
      </div>

      {/* Day Selector Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
        {days.map((day) => {
          const classCount = schedule[day]?.length || 0;
          const isActive = activeDay === day;

          return (
            <button
              key={day}
              onClick={() => setActiveDay(day)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-primary-600 text-white shadow-sm shadow-primary-500/30'
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-750'
              }`}
            >
              <span>{day}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                }`}
              >
                {classCount}
              </span>
            </button>
          );
        })}
      </div>

      {/* Class Schedule List */}
      <div className="space-y-3">
        {currentDayClasses.length === 0 ? (
          <div className="card p-8 text-center text-gray-500">
            <p className="text-sm">No scheduled lectures for {activeDay}.</p>
            <p className="text-xs text-gray-400 mt-1">Enjoy your study break or lab time!</p>
          </div>
        ) : (
          currentDayClasses.map((item, idx) => (
            <div
              key={item._id || idx}
              className="card p-4 hover:border-primary-300 dark:hover:border-primary-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 font-bold text-xs flex flex-col items-center justify-center shrink-0 border border-primary-100 dark:border-primary-900">
                  <span>Slot</span>
                  <span className="text-sm font-extrabold">{item.slotNumber || idx + 1}</span>
                </div>

                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300">
                      {item.subjectCode || item.subjectId?.code || 'CS501'}
                    </span>
                    <span className="text-[10px] text-gray-400">•</span>
                    <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                      {item.type || 'Lecture'}
                    </span>
                  </div>

                  <h4 className="font-bold text-sm text-gray-900 dark:text-white">
                    {item.subjectName || item.subjectId?.name}
                  </h4>

                  <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                      {item.startTime} - {item.endTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-400" />
                      {item.roomNumber || 'Room 302'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 dark:border-gray-800 text-xs text-gray-500">
                <User className="w-3.5 h-3.5 text-gray-400" />
                <span>Faculty: {item.facultyName || 'Department Faculty'}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Timetable;
