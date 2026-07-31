// task.service.js: Tasks API wrapper
import API from './api';

const TaskService = {
  list: async (params = {}) => {
    return API.get('/tasks', { params });
  },
  
  getById: async (id) => {
    return API.get(`/tasks/${id}`);
  },
  
  create: async (taskData) => {
    return API.post('/tasks', taskData);
  },
  
  update: async (id, taskData) => {
    return API.put(`/tasks/${id}`, taskData);
  },
  
  delete: async (id) => {
    return API.delete(`/tasks/${id}`);
  }
};

export default TaskService;
