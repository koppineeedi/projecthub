// auth.service.js: Auth API actions wrapper
import API from './api';

const AuthService = {
  login: async (credentials) => {
    return API.post('/login', credentials);
  },
  
  register: async (userData) => {
    return API.post('/register', userData);
  },
  
  logout: async () => {
    return API.post('/logout');
  },
  
  getProfile: async () => {
    return API.get('/profile');
  },
  
  forgotPassword: async (email) => {
    return API.post('/forgot-password', { email });
  },
  
  resetPassword: async (data) => {
    return API.post('/reset-password', data);
  },
  
  changePassword: async (passwords) => {
    return API.put('/change-password', passwords);
  }
};

export default AuthService;
