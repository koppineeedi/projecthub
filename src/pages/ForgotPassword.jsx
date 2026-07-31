// ForgotPassword.jsx: Account Password Reset Recovery Page
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import AuthService from '../services/auth.service';
import { KeyRound, ArrowLeft, Mail, CheckCircle2, AlertCircle } from 'lucide-react';

const ForgotPassword = () => {
  const [successMsg, setSuccessMsg] = useState('');
  const [generatedToken, setGeneratedToken] = useState('');
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    setServerError('');
    setSuccessMsg('');
    try {
      const res = await AuthService.forgotPassword(data.email);
      if (res.data && res.data.success) {
        setSuccessMsg('Password reset link generated! In production, this token is sent via email.');
        if (res.data.resetToken) {
          setGeneratedToken(res.data.resetToken);
        }
      }
    } catch (err) {
      setServerError(err.response?.data?.message || 'Failed to request password reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-dark-500 px-4">
      <div className="max-w-md w-full glass-card p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center mx-auto">
            <KeyRound size={24} />
          </div>
          <h2 className="text-2xl font-bold text-slate-100">Forgot Password?</h2>
          <p className="text-xs text-slate-400">
            Enter your registered email address below to receive password recovery instructions.
          </p>
        </div>

        {serverError && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center space-x-2 text-xs text-red-400">
            <AlertCircle size={16} />
            <span>{serverError}</span>
          </div>
        )}

        {successMsg ? (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-2 text-xs text-emerald-400">
              <div className="flex items-center space-x-2 font-semibold">
                <CheckCircle2 size={18} />
                <span>Reset Token Generated</span>
              </div>
              <p className="text-slate-300">{successMsg}</p>
            </div>

            {generatedToken && (
              <div className="p-3 bg-dark-300/40 rounded-xl border border-slate-700/50 space-y-2 text-xs">
                <span className="text-slate-400 block font-medium">Demo Reset Token:</span>
                <code className="block break-all bg-dark-500 p-2 rounded text-brand-400 text-[11px]">
                  {generatedToken}
                </code>
                <Link
                  to={`/reset-password?token=${generatedToken}`}
                  className="btn-primary block text-center mt-2 text-xs py-2"
                >
                  Proceed to Reset Password &rarr;
                </Link>
              </div>
            )}

            <Link
              to="/login"
              className="flex items-center justify-center space-x-2 text-xs text-slate-400 hover:text-slate-200 pt-2"
            >
              <ArrowLeft size={14} />
              <span>Back to Login</span>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3.5 text-slate-500" size={16} />
                <input
                  type="email"
                  placeholder="admin@projecthub.com"
                  className="glass-input pl-10 text-sm"
                  {...register('email', { 
                    required: 'Email address is required',
                    pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' }
                  })}
                />
              </div>
              {errors.email && <span className="text-[11px] text-red-400 mt-1 block">{errors.email.message}</span>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full py-3 text-sm flex items-center justify-center space-x-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span>Send Reset Link</span>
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

export default ForgotPassword;
