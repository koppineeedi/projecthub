// comment.service.js: Comments API wrapper
import API from './api';

const CommentService = {
  getByTaskId: async (taskId) => {
    return API.get(`/comments/${taskId}`);
  },
  
  create: async (commentData) => {
    return API.post('/comments', commentData);
  },
  
  update: async (id, comment) => {
    return API.put(`/comments/${id}`, { comment });
  },
  
  delete: async (id) => {
    return API.delete(`/comments/${id}`);
  }
};

export default CommentService;
