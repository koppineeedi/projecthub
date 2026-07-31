// user.service.js: User management API wrapper
import API from './api';

const UserService = {
  list: async (params = {}) => {
    return API.get('/users', { params });
  },
  
  getById: async (id) => {
    return API.get(`/users/${id}`);
  },
  
  create: async (userData) => {
    return API.post('/users', userData);
  },
  
  update: async (id, userData) => {
    return API.put(`/users/${id}`, userData);
  },
  
  delete: async (id) => {
    return API.delete(`/users/${id}`);
  }
};

export default UserService;
