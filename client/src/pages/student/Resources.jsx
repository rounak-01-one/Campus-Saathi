import { useState, useEffect } from 'react';
import studentService from '../../services/studentService';
import { BookOpen, Search, ExternalLink, Download, Tag } from 'lucide-react';

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState('All');
  const [loading, setLoading] = useState(true);

  const types = ['All', 'Notes', 'Syllabus', 'Question Paper', 'Book', 'Video', 'Code'];

  const fetchResources = async () => {
    setLoading(true);
    try {
      const res = await studentService.getResources({ type, search });
      setResources(res);
    } catch (err) {
      console.error('Failed to load resources:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [type]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchResources();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Academic Study Resources</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Access lecture notes, question papers, syllabus copies, and recommended reference books.
        </p>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearch} className="flex-1 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by topic, subject (e.g. DBMS, OS, LeetCode)..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </form>

        {/* Type Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {types.map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                type === t
                  ? 'bg-primary-600 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:bg-gray-100'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-8 h-8 border-3 border-primary-600/30 border-t-primary-600 rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {resources.map((r) => (
            <div key={r._id} className="card p-5 flex flex-col justify-between hover:shadow-md transition-shadow">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="badge text-[10px] bg-primary-100 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300">
                    {r.resourceType}
                  </span>
                  <span className="text-[10px] text-gray-400">
                    {r.branch} • Sem {r.semester}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-gray-900 dark:text-white line-clamp-2">
                  {r.title}
                </h3>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 line-clamp-2">
                  {r.description}
                </p>

                {/* Tags */}
                {r.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {r.tags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="text-[10px] font-medium bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-md"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-gray-100 hover:bg-primary-50 hover:text-primary-600 dark:bg-gray-800 dark:hover:bg-primary-950/50 dark:hover:text-primary-300 text-xs font-semibold transition-colors"
                >
                  <span>Open Resource</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Resources;
