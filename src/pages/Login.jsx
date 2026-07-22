// Login.jsx: Premium Glassmorphism Sign In Page
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();

  // Redirect to from path if exists, otherwise dashboard
  const from = location.state?.from?.pathname || '/dashboard';

  const onSubmit = async (data) => {
    setServerError('');
    setSubmitting(true);
    const res = await login(data.email, data.password);
    setSubmitting(false);

    if (res.success) {
      navigate(from, { replace: true });
    } else {
      setServerError(res.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Decorative Blur Orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-brand-500/10 rounded-full blur-3xl -z-10 animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl -z-10"></div>

      <div className="w-full max-w-md glass-card p-8 border-slate-700/40">
        {/* Title */}
        <div className="text-center mb-8">
          <div className="inline-flex w-12 h-12 rounded-xl bg-brand-500 items-center justify-center font-bold text-white text-xl shadow-accent mb-4">
            PH
          </div>
          <h1 className="text-3xl font-extrabold text-slate-100 font-sans tracking-tight">Welcome Back</h1>
          <p className="text-slate-400 mt-2 text-sm">Enter details to manage your enterprise projects</p>
        </div>

        {/* Server Error Alert */}
        {serverError && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{serverError}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Email Input */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">Email Address</label>
            <input
              type="email"
              placeholder="e.g. admin@projecthub.com"
              className={`glass-input ${errors.email ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
              {...register('email', { 
                required: 'Email address is required',
                pattern: {
                  value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                  message: 'Invalid email address'
                }
              })}
            />
            {errors.email && <p className="text-red-400 text-xxs mt-1.5 ml-1">{errors.email.message}</p>}
          </div>

          {/* Password Input */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">Password</label>
            </div>
            <input
              type="password"
              placeholder="••••••••"
              className={`glass-input ${errors.password ? 'border-red-500 focus:ring-red-500 focus:border-red-500' : ''}`}
              {...register('password', { 
                required: 'Password is required'
              })}
            />
            {errors.password && <p className="text-red-400 text-xxs mt-1.5 ml-1">{errors.password.message}</p>}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full btn-primary py-3.5 mt-2 flex items-center justify-center space-x-2"
          >
            {submitting ? (
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span>Sign In to System</span>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-700/30 text-center text-xs text-slate-400">
          <span>Need an account? </span>
          <Link to="/register" className="text-brand-400 hover:text-brand-300 font-semibold transition-colors">
            Register Here
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Login;
