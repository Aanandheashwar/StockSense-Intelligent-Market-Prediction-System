import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { FiUser, FiLock, FiSettings, FiBell, FiCheckCircle, FiAlertCircle } from 'react-icons/fi';

const UserProfile = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const { theme, setTheme } = useTheme();

  // Profile forms
  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [emailNotif, setEmailNotif] = useState(user?.emailNotificationsEnabled ?? true);
  const [secAlert, setSecAlert] = useState(user?.securityAlertsEnabled ?? true);
  
  // Password forms
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  // States
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState('');
  const [passSuccess, setPassSuccess] = useState(false);
  const [passError, setPassError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setProfileError('');
    setProfileSuccess(false);

    try {
      await updateProfile({
        firstName,
        lastName,
        avatarUrl,
        emailNotificationsEnabled: emailNotif,
        securityAlertsEnabled: secAlert
      });
      setProfileSuccess(true);
    } catch (err) {
      setProfileError(err.message || 'Profile updates failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!oldPassword || !newPassword) return;

    setSaving(true);
    setPassError('');
    setPassSuccess(false);

    try {
      await changePassword(oldPassword, newPassword);
      setPassSuccess(true);
      setOldPassword('');
      setNewPassword('');
    } catch (err) {
      setPassError(err.message || 'Password update failed. Make sure current credentials are correct.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">Profile Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Customize your profile, configure dashboard preferences, and manage security rules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Personal Info & Avatar */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="p-6 rounded-2xl glass-panel">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Personal Profiles</h3>
            
            {profileSuccess && (
              <div className="mb-4 p-3.5 rounded-xl bg-brand-secondary/10 border border-brand-secondary/30 text-brand-secondary text-xs flex items-center gap-2">
                <FiCheckCircle size={16} />
                <span>Profile updated successfully!</span>
              </div>
            )}

            {profileError && (
              <div className="mb-4 p-3.5 rounded-xl bg-brand-danger/10 border border-brand-danger/30 text-brand-danger text-xs flex items-center gap-2">
                <FiAlertCircle size={16} />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs font-semibold focus:outline-none"
                    placeholder="Sarah"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs font-semibold focus:outline-none"
                    placeholder="Jenkins"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Avatar Image URL</label>
                <input
                  type="text"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs font-semibold focus:outline-none"
                  placeholder="https://images.unsplash.com/..."
                />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Notification Options</h4>
                
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="emailNotif"
                    checked={emailNotif}
                    onChange={(e) => setEmailNotif(e.target.checked)}
                    className="rounded text-brand-primary focus:ring-brand-primary"
                  />
                  <label htmlFor="emailNotif" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Enable daily profit/loss email summaries
                  </label>
                </div>

                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="secAlert"
                    checked={secAlert}
                    onChange={(e) => setSecAlert(e.target.checked)}
                    className="rounded text-brand-primary focus:ring-brand-primary"
                  />
                  <label htmlFor="secAlert" className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Enable security alerts for login events
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 rounded-xl bg-brand-primary text-white text-xs font-bold shadow-glow-primary hover:bg-brand-primary/95 transition-all"
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </button>
            </form>
          </div>

        </div>

        {/* Right Side: Password adjustment */}
        <div className="space-y-6">
          
          <div className="p-6 rounded-2xl glass-panel">
            <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-6">Security Credentials</h3>

            {passSuccess && (
              <div className="mb-4 p-3.5 rounded-xl bg-brand-secondary/10 border border-brand-secondary/30 text-brand-secondary text-xs flex items-center gap-2">
                <FiCheckCircle size={16} />
                <span>Password updated successfully!</span>
              </div>
            )}

            {passError && (
              <div className="mb-4 p-3.5 rounded-xl bg-brand-danger/10 border border-brand-danger/30 text-brand-danger text-xs flex items-center gap-2">
                <FiAlertCircle size={16} />
                <span>{passError}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">Current Password</label>
                <input
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs font-semibold focus:outline-none"
                  placeholder="••••••••"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 mb-1.5 uppercase tracking-wider">New Password</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 border-none text-xs font-semibold focus:outline-none"
                  placeholder="At least 6 characters"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full py-2.5 rounded-xl bg-slate-800/40 border border-white/5 hover:border-brand-primary text-slate-300 hover:text-white text-xs font-bold transition-all"
              >
                {saving ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};

export default UserProfile;
