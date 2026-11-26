import { useNavigate } from 'react-router-dom';
import { GraduationCap, ArrowLeft, Home, Sparkles } from 'lucide-react';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-950 px-4 py-12 text-center">
      <div className="max-w-md w-full space-y-6">
        {/* Animated 404 Icon */}
        <div className="mx-auto w-24 h-24 rounded-3xl bg-primary-100 dark:bg-primary-950/60 text-primary-600 dark:text-primary-400 flex items-center justify-center shadow-inner">
          <GraduationCap className="w-12 h-12" />
        </div>

        <div className="space-y-2">
          <h1 className="text-6xl font-extrabold text-gray-900 dark:text-white tracking-tight">
            404
          </h1>
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-200">
            Campus Route Not Found
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto leading-relaxed">
            The page or campus record you are looking for has been relocated or does not exist.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => navigate('/dashboard')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold shadow-md shadow-primary-500/20 transition-all cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Go to Dashboard</span>
          </button>

          <button
            onClick={() => navigate('/chat/student')}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold transition-all cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span>Ask StudentSaathi AI</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
