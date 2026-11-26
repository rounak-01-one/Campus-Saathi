import { useState, useEffect } from 'react';
import {
  User,
  Lock,
  Moon,
  Sun,
  Shield,
  CheckCircle,
  AlertCircle,
  Loader2,
  Bell,
  Smartphone,
  Home,
  Info,
  GraduationCap,
  Save,
  Mail,
  Award,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../services/api';
import toast from 'react-hot-toast';

const Settings = () => {
  const { user, updateUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();

  const student = user?.studentProfile;

  // Profile editable fields
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(student?.phone || '');
  const [hostelName, setHostelName] = useState(student?.hostelName || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(null);
  const [profileError, setProfileError] = useState(null);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(null);
  const [passwordError, setPasswordError] = useState(null);

  // App notification toggles
  const [assignmentAlerts, setAssignmentAlerts] = useState(true);
  const [campusNotices, setCampusNotices] = useState(true);

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(student?.phone || '');
      setHostelName(student?.hostelName || '');
    }
  }, [user, student]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);

    try {
      setProfileSaving(true);
      const res = await api.put('/auth/profile', {
        name,
        phone,
        hostelName,
      });

      if (updateUser) {
        updateUser(res.data.user);
      }
      setProfileSuccess('Profile details updated successfully!');
      toast.success('Profile updated!');
    } catch (err) {
      setProfileError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirm password do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters long.');
      return;
    }

    try {
      setPasswordLoading(true);
      const res = await api.put('/auth/update-password', {
        currentPassword,
        newPassword,
      });

      setPasswordSuccess(res.data.message || 'Password changed successfully!');
      toast.success('Password changed!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <GraduationCap className="w-5 h-5 text-primary-600" />
          Student Account & System Settings
        </h2>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Manage your personal details, credentials, academic profile, and notification preferences
        </p>
      </div>

      {/* 1. Official ERP Academic Details (Read-Only) */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
          <Award className="w-4 h-4 text-primary-600" />
          <h3 className="font-bold text-sm text-gray-900 dark:text-white">
            Academic Registry Record (Verified by Registrar)
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-gray-400 block text-[10px] uppercase font-bold">Student Roll No</span>
            <span className="text-primary-600 dark:text-primary-400 font-mono font-bold text-sm">
              {student?.studentId || 'STUDENT'}
            </span>
          </div>

          <div>
            <span className="text-gray-400 block text-[10px] uppercase font-bold">Department</span>
            <span className="text-gray-900 dark:text-white font-medium">
              {student?.branch || 'CSE'} (Sec {student?.section || 'A'})
            </span>
          </div>

          <div>
            <span className="text-gray-400 block text-[10px] uppercase font-bold">Year & Semester</span>
            <span className="text-gray-900 dark:text-white font-medium">
              Year {student?.year || 3} • Sem {student?.semester || 5}
            </span>
          </div>

          <div>
            <span className="text-gray-400 block text-[10px] uppercase font-bold">Current CGPA</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">
              {student?.cgpa ? student.cgpa.toFixed(2) : '8.40'} / 10.0
            </span>
          </div>
        </div>
      </div>

      {/* 2. Editable Personal Profile Details */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
          <User className="w-4 h-4 text-primary-600" />
          <h3 className="font-bold text-sm text-gray-900 dark:text-white">
            Personal & Contact Details
          </h3>
        </div>

        {profileSuccess && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{profileSuccess}</span>
          </div>
        )}

        {profileError && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{profileError}</span>
          </div>
        )}

        <form onSubmit={handleProfileSave} className="space-y-4 max-w-xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                College Email (Read Only)
              </label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full px-3 py-2 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-500 dark:text-gray-400 cursor-not-allowed"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Contact Phone Number
              </label>
              <input
                type="tel"
                placeholder="e.g. 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Hostel / Accommodation Name
              </label>
              <input
                type="text"
                placeholder="e.g. Tagore Hostel or Day Scholar"
                value={hostelName}
                onChange={(e) => setHostelName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={profileSaving}
            className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {profileSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Profile Details</span>
          </button>
        </form>
      </div>

      {/* 3. Account Security (Change Password) */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
          <Lock className="w-4 h-4 text-primary-600" />
          <h3 className="font-bold text-sm text-gray-900 dark:text-white">
            Security & Password Management
          </h3>
        </div>

        {passwordSuccess && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-emerald-800 dark:text-emerald-300 text-xs flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span>{passwordSuccess}</span>
          </div>
        )}

        {passwordError && (
          <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-xl text-rose-800 dark:text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600" />
            <span>{passwordError}</span>
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-3 max-w-md">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Current Password *
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              New Password *
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Confirm New Password *
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter new password"
              className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-900 dark:text-white focus:outline-none focus:border-primary-500"
            />
          </div>

          <button
            type="submit"
            disabled={passwordLoading}
            className="px-5 py-2.5 bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {passwordLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>Update Password</span>
          </button>
        </form>
      </div>

      {/* 4. App Preferences */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100 dark:border-gray-700">
          <Moon className="w-4 h-4 text-primary-600" />
          <h3 className="font-bold text-sm text-gray-900 dark:text-white">
            App Appearance & Notifications
          </h3>
        </div>

        <div className="space-y-3 divide-y divide-gray-100 dark:divide-gray-700 text-xs">
          <div className="flex items-center justify-between pt-1">
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">Dark Theme</p>
              <p className="text-[10px] text-gray-500">Toggle dark and light visual mode</p>
            </div>
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-xl transition-colors cursor-pointer ${
                isDark ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300' : 'bg-gray-100 text-gray-700'
              }`}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center justify-between pt-3">
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">Assignment Deadline Reminders</p>
              <p className="text-[10px] text-gray-500">In-app alert 24h prior to submission deadlines</p>
            </div>
            <input
              type="checkbox"
              checked={assignmentAlerts}
              onChange={(e) => setAssignmentAlerts(e.target.checked)}
              className="w-4 h-4 accent-primary-600 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between pt-3">
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">Campus Announcement Badges</p>
              <p className="text-[10px] text-gray-500">Show notification dot for new official college notices</p>
            </div>
            <input
              type="checkbox"
              checked={campusNotices}
              onChange={(e) => setCampusNotices(e.target.checked)}
              className="w-4 h-4 accent-primary-600 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
