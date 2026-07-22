// AuthContext.jsx: Global user session and permission management
import React, { createContext, useState, useEffect, useContext } from 'react';
import AuthService from '../services/auth.service';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize: Load session from localStorage and verify profile
  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('projecthub_token');
      if (token) {
        try {
          const res = await AuthService.getProfile();
          if (res.success) {
            setUser(res.data);
            localStorage.setItem('projecthub_user', JSON.stringify(res.data));
          } else {
            handleLogout();
          }
        } catch (err) {
          console.error('Failed to restore auth session:', err);
          // Don't log out if it's just a network error, but clean if invalid token
          if (err.message && err.message.includes('authorized')) {
            handleLogout();
          }
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Handle Login Action
  const handleLogin = async (email, password) => {
    setLoading(true);
    try {
      const res = await AuthService.login({ email, password });
      if (res.success) {
        const { token, user } = res.data;
        localStorage.setItem('projecthub_token', token);
        localStorage.setItem('projecthub_user', JSON.stringify(user));
        setUser(user);
        return { success: true };
      }
      return { success: false, message: res.message || 'Login failed' };
    } catch (err) {
      return { success: false, message: err.message || 'Invalid email or password' };
    } finally {
      setLoading(false);
    }
  };

  // Handle Logout Action
  const handleLogout = () => {
    localStorage.removeItem('projecthub_token');
    localStorage.removeItem('projecthub_user');
    setUser(null);
  };

  // Profile update reload helper
  const refreshProfile = async () => {
    try {
      const res = await AuthService.getProfile();
      if (res.success) {
        setUser(res.data);
        localStorage.setItem('projecthub_user', JSON.stringify(res.data));
      }
    } catch (err) {
      console.error('Failed to refresh profile:', err);
    }
  };

  // RBAC Permission Helpers
  const isAdmin = user?.role_name === 'Admin';
  const isManager = user?.role_name === 'Manager';
  const isDeveloper = user?.role_name === 'Developer';
  const hasRole = (roles) => roles.includes(user?.role_name);

  const value = {
    user,
    loading,
    login: handleLogin,
    logout: handleLogout,
    refreshProfile,
    isAdmin,
    isManager,
    isDeveloper,
    hasRole
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
