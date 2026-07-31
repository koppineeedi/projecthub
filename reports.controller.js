// reports.controller.js: Controller for reports and dashboard metrics API
const ReportsService = require('../services/reports.service');

class ReportsController {
  // GET /reports/dashboard
  static async getDashboard(req, res, next) {
    try {
      const data = await ReportsService.getDashboardMetrics();
      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /reports/projects (Admin & Manager only)
  static async getProjectsReport(req, res, next) {
    try {
      const data = await ReportsService.getProjectsReport();
      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /reports/tasks (Admin & Manager only)
  static async getTasksReport(req, res, next) {
    try {
      const data = await ReportsService.getTasksReport();
      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /reports/productivity (Admin & Manager only)
  static async getProductivityReport(req, res, next) {
    try {
      const data = await ReportsService.getProductivityReport();
      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /reports/monthly (Admin & Manager only)
  static async getMonthlyReport(req, res, next) {
    try {
      const data = await ReportsService.getMonthlyReport();
      res.status(200).json({
        success: true,
        data
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ReportsController;
