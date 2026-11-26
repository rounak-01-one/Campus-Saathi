import { useState, useEffect } from 'react';
import studentService from '../../services/studentService';
import { Trophy, Medal, Award, Crown, User } from 'lucide-react';

const Leaderboard = () => {
  const [leaderboard, setLeaderboard] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [filter, setFilter] = useState('branch');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const res = await studentService.getLeaderboard(filter);
        setLeaderboard(res.leaderboard || []);
        setMyRank(res.myRank);
      } catch (err) {
        console.error('Failed to load leaderboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, [filter]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-3 border-primary-600/30 border-t-primary-600 rounded-full animate-spin" />
      </div>
    );
  }

  const topThree = leaderboard.slice(0, 3);
  const remaining = leaderboard.slice(3);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <span>Academic Leaderboard</span>
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Top academic performers ranked by CGPA and semester performance.
          </p>
        </div>

        {/* Filter Toggle */}
        <div className="flex items-center gap-1.5 p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
          <button
            onClick={() => setFilter('branch')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              filter === 'branch'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            My Branch & Semester
          </button>
          <button
            onClick={() => setFilter('college')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              filter === 'college'
                ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'
            }`}
          >
            College-Wide
          </button>
        </div>
      </div>

      {/* Your Rank Banner */}
      {myRank && (
        <div className="card p-4 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-between border-blue-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-600 text-white font-bold text-base flex items-center justify-center">
              #{myRank}
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-900 dark:text-white">Your Current Rank</p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                You are in the top performers of your branch!
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-primary-600 dark:text-primary-400">
            Keep pushing!
          </span>
        </div>
      )}

      {/* Top 3 Podium */}
      {topThree.length >= 3 && (
        <div className="grid grid-cols-3 gap-3 sm:gap-4 max-w-2xl mx-auto pt-6">
          {/* #2 Rank */}
          <div className="card p-4 text-center order-1 sm:order-1 flex flex-col justify-end">
            <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-slate-300 flex items-center justify-center text-slate-600 dark:text-slate-300 font-bold mb-2">
              <Medal className="w-6 h-6 text-slate-400" />
            </div>
            <p className="font-bold text-xs truncate text-gray-900 dark:text-white">{topThree[1].name}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">{topThree[1].branch}</p>
            <p className="text-sm font-extrabold text-slate-700 dark:text-slate-300 mt-1">
              {topThree[1].cgpa} <span className="text-[10px] font-normal text-gray-400">CGPA</span>
            </p>
            <div className="mt-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold text-slate-600 dark:text-slate-300">
              Rank #2
            </div>
          </div>

          {/* #1 Rank (Center, elevated) */}
          <div className="card p-4 text-center order-2 sm:order-2 flex flex-col justify-end border-amber-300 dark:border-amber-700/60 shadow-lg shadow-amber-500/10 -translate-y-3">
            <div className="w-14 h-14 mx-auto rounded-full bg-amber-50 dark:bg-amber-950/60 border-2 border-amber-400 flex items-center justify-center text-amber-600 font-bold mb-2">
              <Crown className="w-7 h-7 text-amber-500 animate-bounce" />
            </div>
            <p className="font-bold text-xs truncate text-gray-900 dark:text-white">{topThree[0].name}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">{topThree[0].branch}</p>
            <p className="text-base font-extrabold text-amber-600 dark:text-amber-400 mt-1">
              {topThree[0].cgpa} <span className="text-[10px] font-normal text-gray-400">CGPA</span>
            </p>
            <div className="mt-2 py-1 rounded bg-amber-100 dark:bg-amber-950/80 text-[10px] font-bold text-amber-700 dark:text-amber-300">
              Rank #1 👑
            </div>
          </div>

          {/* #3 Rank */}
          <div className="card p-4 text-center order-3 sm:order-3 flex flex-col justify-end">
            <div className="w-12 h-12 mx-auto rounded-full bg-amber-50/50 dark:bg-amber-950/30 border-2 border-amber-600/40 flex items-center justify-center text-amber-700 font-bold mb-2">
              <Award className="w-6 h-6 text-amber-700" />
            </div>
            <p className="font-bold text-xs truncate text-gray-900 dark:text-white">{topThree[2].name}</p>
            <p className="text-[10px] text-gray-500 dark:text-gray-400">{topThree[2].branch}</p>
            <p className="text-sm font-extrabold text-amber-700 dark:text-amber-400 mt-1">
              {topThree[2].cgpa} <span className="text-[10px] font-normal text-gray-400">CGPA</span>
            </p>
            <div className="mt-2 py-1 rounded bg-amber-50 dark:bg-amber-950/40 text-[10px] font-bold text-amber-700 dark:text-amber-400">
              Rank #3
            </div>
          </div>
        </div>
      )}

      {/* Ranked Table */}
      <div className="card overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-bold text-xs text-gray-700 dark:text-gray-300 uppercase tracking-wider">
            All Rankings
          </h3>
        </div>
        <div className="divide-y divide-gray-100 dark:divide-gray-800">
          {leaderboard.map((s, idx) => (
            <div
              key={s._id}
              className="px-5 py-3.5 flex items-center justify-between hover:bg-gray-50/80 dark:hover:bg-gray-800/40 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="w-7 text-center font-mono font-bold text-xs text-gray-400">
                  #{idx + 1}
                </span>
                <div className="w-8 h-8 rounded-full bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 font-bold text-xs flex items-center justify-center">
                  {s.name.charAt(0)}
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-900 dark:text-white">{s.name}</p>
                  <p className="text-[10px] text-gray-400">
                    {s.studentId} • {s.branch} Sem {s.semester}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <span className="text-sm font-bold text-gray-900 dark:text-white">{s.cgpa}</span>
                <span className="text-[10px] text-gray-400 block">CGPA</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;
