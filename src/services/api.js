// api.js: Central Axios client with auth interceptors
import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach JWT Token from localStorage
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('projecthub_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Global Error Interception (e.g. 401 Logout)
API.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      // Automatic logout on expired/invalid token
      if (error.response.status === 401 && window.location.pathname !== '/login') {
        localStorage.removeItem('projecthub_token');
        localStorage.removeItem('projecthub_user');
        window.location.href = '/login?expired=true';
      }
      return Promise.reject(error.response.data || { message: 'An API error occurred' });
    }
    return Promise.reject({ message: 'Network error or server is unreachable.' });
  }
);

export default API;
