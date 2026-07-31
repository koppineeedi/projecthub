// report.service.js: Reports API wrapper
import API from './api';

const ReportService = {
  getDashboardMetrics: async () => {
    return API.get('/reports/dashboard');
  },
  
  getProjectsReport: async () => {
    return API.get('/reports/projects');
  },
  
  getTasksReport: async () => {
    return API.get('/reports/tasks');
  },

  getProductivityReport: async () => {
    return API.get('/reports/productivity');
  },

  getMonthlyReport: async () => {
    return API.get('/reports/monthly');
  }
};

export default ReportService;
