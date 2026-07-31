// activityLog.service.js: Client service for fetching activity audit logs
import API from './api';

const ActivityLogService = {
  list: async (params = {}) => {
    const response = await API.get('/activity-logs', { params });
    return response.data;
  }
};

export default ActivityLogService;
