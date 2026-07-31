// ResetPassword.jsx: Account Password Reset Page with token validation
import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import AuthService from '../services/auth.service';
import { Lock, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const tokenFromUrl = searchParams.get('token') || '';
  
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      token: tokenFromUrl
    }
  });

  const newPassword = watch('newPassword');

  const onSubmit = async (data) => {
    setLoading(true);
    setServerError('');
    try {
      const res = await AuthService.resetPassword({
        token: data.token,
        newPassword: data.newPassword
      });
      if (res.data && res.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to reset password. Token may be invalid or expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-500 px-4">
      <div className="max-w-md w-full glass-card p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center mx-auto">
            <Lock size={24} />
          </div>
          <h2 className="text-2xl font-bold text-slate-100">Set New Password</h2>
          <p className="text-xs text-slate-400">
            Enter your reset token and new secure password below.
          </p>
        </div>

        {serverError && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center space-x-2 text-xs text-red-400">
            <AlertCircle size={16} />
            <span>{serverError}</span>
          </div>
        )}

        {success ? (
          <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-2 text-center text-xs text-emerald-400">
            <CheckCircle2 size={32} className="mx-auto" />
            <h3 className="text-sm font-bold">Password Reset Successful!</h3>
            <p className="text-slate-300">Redirecting to login page in 3 seconds...</p>
            <Link to="/login" className="btn-primary inline-block text-xs py-2 px-4 mt-2">
              Go to Login Now
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Reset Token</label>
              <input
                type="text"
                placeholder="Paste token here"
                className="glass-input text-xs font-mono"
                {...register('token', { required: 'Reset token is required' })}
              />
              {errors.token && <span className="text-[11px] text-red-400 mt-1 block">{errors.token.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">New Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="glass-input text-sm"
                {...register('newPassword', { 
                  required: 'New password is required',
                  minLength: { value: 6, message: 'Password must be at least 6 characters' }
                })}
              />
              {errors.newPassword && <span className="text-[11px] text-red-400 mt-1 block">{errors.newPassword.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Confirm New Password</label>
              <input
                type="password"
                placeholder="••••••••"
                className="glass-input text-sm"
                {...register('confirmPassword', { 
                  required: 'Please confirm your password',
                  validate: value => value === newPassword || 'Passwords do not match'
                })}
              />
              {errors.confirmPassword && <span className="text-[11px] text-red-400 mt-1 block">{errors.confirmPassword.message}</span>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-sm flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Reset Password</span>
              )}
            </button>

            <div className="text-center pt-2">
              <Link
                to="/login"
                className="inline-flex items-center space-x-1.5 text-xs text-slate-400 hover:text-slate-200 transition-colors"
              >
                <ArrowLeft size={14} />
                <span>Back to Login</span>
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
