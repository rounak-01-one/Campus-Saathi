import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Login from '../pages/auth/Login.jsx';
import Register from '../pages/auth/Register.jsx';
import NotFound from '../pages/NotFound.jsx';

// Layouts
import StudentLayout from '../layouts/StudentLayout.jsx';
import AdminLayout from '../layouts/AdminLayout.jsx';

// Student Pages
import Dashboard from '../pages/student/Dashboard.jsx';
import Attendance from '../pages/student/Attendance.jsx';
import Marks from '../pages/student/Marks.jsx';
import Timetable from '../pages/student/Timetable.jsx';
import Assignments from '../pages/student/Assignments.jsx';
import Events from '../pages/student/Events.jsx';
import Leaderboard from '../pages/student/Leaderboard.jsx';
import Resources from '../pages/student/Resources.jsx';
import BusRoutes from '../pages/student/BusRoutes.jsx';
import CollegeSaathi from '../pages/student/CollegeSaathi.jsx';
import StudentSaathi from '../pages/student/StudentSaathi.jsx';
import Feedback from '../pages/student/Feedback.jsx';
import Settings from '../pages/student/Settings.jsx';

// Admin Pages
import AdminDashboard from '../pages/admin/AdminDashboard.jsx';
import FaqManagement from '../pages/admin/FaqManagement.jsx';
import EventManagement from '../pages/admin/EventManagement.jsx';
import NotificationBroadcaster from '../pages/admin/NotificationBroadcaster.jsx';
import ResourceManagement from '../pages/admin/ResourceManagement.jsx';
import FeedbackReview from '../pages/admin/FeedbackReview.jsx';
import SeniorTipsModeration from '../pages/admin/SeniorTipsModeration.jsx';
import StudentErpViewer from '../pages/admin/StudentErpViewer.jsx';
import AdminSettings from '../pages/admin/AdminSettings.jsx';

// ── Route Guards ──────────────────────────────────────────────────────────────
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, loading, isAdmin } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!isAdmin) return <Navigate to="/dashboard" replace />;
  return children;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex items-center justify-center h-screen">Loading...</div>;
  return !user ? children : <Navigate to="/dashboard" replace />;
};

// ── Route Tree ────────────────────────────────────────────────────────────────
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

      {/* Student protected routes wrapped in StudentLayout */}
      <Route
        element={
          <ProtectedRoute>
            <StudentLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/marks" element={<Marks />} />
        <Route path="/timetable" element={<Timetable />} />
        <Route path="/assignments" element={<Assignments />} />
        <Route path="/events" element={<Events />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/resources" element={<Resources />} />
        <Route path="/bus-routes" element={<BusRoutes />} />

        {/* Dual Chatbots */}
        <Route path="/chat" element={<Navigate to="/chat/college" replace />} />
        <Route path="/chat/college" element={<CollegeSaathi />} />
        <Route path="/chat/student" element={<StudentSaathi />} />

        <Route path="/feedback" element={<Feedback />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Admin protected routes wrapped in AdminLayout */}
      <Route
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/faqs" element={<FaqManagement />} />
        <Route path="/admin/events" element={<EventManagement />} />
        <Route path="/admin/notifications" element={<NotificationBroadcaster />} />
        <Route path="/admin/resources" element={<ResourceManagement />} />
        <Route path="/admin/feedback" element={<FeedbackReview />} />
        <Route path="/admin/tips" element={<SeniorTipsModeration />} />
        <Route path="/admin/students" element={<StudentErpViewer />} />
        <Route path="/admin/settings" element={<AdminSettings />} />
      </Route>

      {/* 404 Not Found */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default AppRoutes;
