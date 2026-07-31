// project.service.js: Projects API wrapper
import API from './api';

const ProjectService = {
  list: async (params = {}) => {
    return API.get('/projects', { params });
  },
  
  getById: async (id) => {
    return API.get(`/projects/${id}`);
  },
  
  create: async (projectData) => {
    return API.post('/projects', projectData);
  },
  
  update: async (id, projectData) => {
    return API.put(`/projects/${id}`, projectData);
  },
  
  delete: async (id) => {
    return API.delete(`/projects/${id}`);
  },
  
  assignMember: async (projectId, userId) => {
    return API.post(`/projects/${projectId}/members`, { userId });
  },
  
  removeMember: async (projectId, userId) => {
    return API.delete(`/projects/${projectId}/members/${userId}`);
  },
  
  archive: async (id) => {
    return API.put(`/projects/${id}/archive`);
  }
};

export default ProjectService;
