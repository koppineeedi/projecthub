// Register.jsx: Register Page with Role Selection helper
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import AuthService from '../services/auth.service';

const Register = () => {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setServerError('');
    setSuccessMsg('');
    setSubmitting(true);
    try {
      const res = await AuthService.register({
        fullName: data.fullName,
        email: data.email,
        password: data.password,
        roleId: parseInt(data.roleId)
      });
      setSubmitting(false);

      if (res.success) {
        setSuccessMsg('Registration successful! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      } else {
        setServerError(res.message);
      }
    } catch (err) {
      setSubmitting(false);
      setServerError(err.message || 'Email already exists or registration failed.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-brand-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl -z-10"></div>

      <div className="w-full max-w-md glass-card p-8 border-slate-700/40">
        <div className="text-center mb-6">
          <div className="inline-flex w-12 h-12 rounded-xl bg-brand-500 items-center justify-center font-bold text-white text-xl shadow-accent mb-4">
            PH
          </div>
          <h1 className="text-3xl font-extrabold text-slate-100 font-sans tracking-tight">Create Account</h1>
          <p className="text-slate-400 mt-2 text-sm">Join the enterprise project hub today</p>
        </div>

        {/* Server Alert Banner */}
        {serverError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{serverError}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 01-18 0z" />
            </svg>
            <span>{successMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Full Name</label>
            <input
              type="text"
              placeholder="e.g. Jane Doe"
              className={`glass-input ${errors.fullName ? 'border-red-500 focus:ring-red-500' : ''}`}
              {...register('fullName', { required: 'Full name is required' })}
            />
            {errors.fullName && <p className="text-red-400 text-xxs mt-1 ml-1">{errors.fullName.message}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Email Address</label>
            <input
              type="email"
              placeholder="e.g. dev@projecthub.com"
              className={`glass-input ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
              {...register('email', { 
                required: 'Email address is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address'
                }
              })}
            />
            {errors.email && <p className="text-red-400 text-xxs mt-1 ml-1">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">Password</label>
            <input
              type="password"
              placeholder="Min. 6 characters"
              className={`glass-input ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
              {...register('password', { 
                required: 'Password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' }
              })}
            />
            {errors.password && <p className="text-red-400 text-xxs mt-1 ml-1">{errors.password.message}</p>}
          </div>

          {/* Role selection (Testing Convenience) */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">System Role</label>
            <select
              className="glass-input bg-dark-400 cursor-pointer"
              {...register('roleId', { required: 'Please choose a role' })}
            >
              <option value="3">Developer</option>
              <option value="2">Manager</option>
              <option value="1">Admin</option>
            </select>
            {errors.roleId && <p className="text-red-400 text-xxs mt-1 ml-1">{errors.roleId.message}</p>}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-primary py-3.5 mt-2 flex items-center justify-center space-x-2"
          >
            {submitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span>Create Account</span>
            )}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-700/30 text-center text-xs text-slate-400">
          <span>Already have an account? </span>
          <Link to="/login" className="text-brand-400 hover:text-brand-300 font-semibold transition-colors">
            Login here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
