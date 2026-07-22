// Profile.jsx: User accounts settings and passwords modification panel
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import AuthService from '../services/auth.service';
import UserService from '../services/user.service';
import { useAuth } from '../context/AuthContext';
import { User, Shield, KeyRound, CheckCircle2 } from 'lucide-react';

const Profile = () => {
  const { user, refreshProfile } = useAuth();
  
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [passSuccess, setPassSuccess] = useState('');
  const [passError, setPassError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register: regProfile, handleSubmit: handleProfileSubmit } = useForm({
    defaultValues: {
      fullName: user?.full_name,
      email: user?.email
    }
  });

  const { register: regPass, handleSubmit: handlePassSubmit, reset: resetPass } = useForm();

  const onUpdateProfile = async (data) => {
    setProfileSuccess('');
    setProfileError('');
    setLoading(true);
    try {
      const res = await UserService.update(user.id, {
        fullName: data.fullName,
        email: data.email
      });
      if (res.success) {
        setProfileSuccess('Profile updated successfully.');
        await refreshProfile();
      }
    } catch (err) {
      setProfileError(err.message || 'Profile update failed.');
    } finally {
      setLoading(false);
    }
  };

  const onChangePassword = async (data) => {
    setPassSuccess('');
    setPassError('');
    setLoading(true);
    try {
      const res = await AuthService.changePassword({
        oldPassword: data.oldPassword,
        newPassword: data.newPassword
      });
      if (res.success) {
        setPassSuccess('Password changed successfully.');
        resetPass();
      }
    } catch (err) {
      setPassError(err.message || 'Password update failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
        <p className="text-slate-400 mt-1">Configure your personal profile details and update passwords.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Side: Summary Card */}
        <div className="glass-card p-6 flex flex-col items-center text-center h-fit">
          <div className="w-20 h-20 rounded-full bg-brand-500 flex items-center justify-center font-bold text-white text-3xl uppercase mb-4 shadow-accent">
            {user?.full_name?.charAt(0)}
          </div>
          <h2 className="text-lg font-bold text-slate-100">{user?.full_name}</h2>
          <p className="text-xs text-slate-400 mt-1">{user?.email}</p>
          <div className="mt-6 flex items-center space-x-2 px-3 py-1 bg-brand-500/10 text-brand-400 border border-brand-500/20 rounded-full text-xxs font-semibold">
            <Shield size={12} />
            <span>{user?.role_name} Access Level</span>
          </div>
        </div>

        {/* Right Side: Editors */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Profile form */}
          <div className="glass-card p-6">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-6 flex items-center space-x-2">
              <User size={16} />
              <span>Update Profile Details</span>
            </h3>

            {profileSuccess && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">
                {profileSuccess}
              </div>
            )}
            {profileError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                {profileError}
              </div>
            )}

            <form onSubmit={handleProfileSubmit(onUpdateProfile)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
                <input
                  type="text"
                  className="glass-input"
                  {...regProfile('fullName')}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Email Address</label>
                <input
                  type="email"
                  className="glass-input"
                  {...regProfile('email')}
                />
              </div>

              <div className="pt-2">
                <button type="submit" disabled={loading} className="btn-primary">
                  Save Settings
                </button>
              </div>
            </form>
          </div>

          {/* Change Password form */}
          <div className="glass-card p-6">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider mb-6 flex items-center space-x-2">
              <KeyRound size={16} />
              <span>Update Password Security</span>
            </h3>

            {passSuccess && (
              <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg">
                {passSuccess}
              </div>
            )}
            {passError && (
              <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg">
                {passError}
              </div>
            )}

            <form onSubmit={handlePassSubmit(onChangePassword)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Current Password</label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  className="glass-input"
                  {...regPass('oldPassword', { required: true })}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">New Password</label>
                <input
                  type="password"
                  placeholder="Min. 6 characters"
                  className="glass-input"
                  {...regPass('newPassword', { required: true, minLength: 6 })}
                />
              </div>

              <div className="pt-2">
                <button type="submit" disabled={loading} className="btn-primary">
                  Change Password
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};

export default Profile;
