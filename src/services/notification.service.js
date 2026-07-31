// notification.service.js: Notifications API wrapper
import API from './api';

const NotificationService = {
  list: async () => {
    return API.get('/notifications');
  },
  
  markAsRead: async (id) => {
    return API.put(`/notifications/read/${id}`);
  }
};

export default NotificationService;
