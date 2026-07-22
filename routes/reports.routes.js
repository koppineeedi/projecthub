// reports.routes.js: Routes for reports and dashboard metrics API
const express = require('express');
const router = express.Router();
const ReportsController = require('../controllers/reports.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// Protect all reporting routes
router.use(protect);

// GET /reports/dashboard - Shared dashboard metrics (Admin, Manager, Developer)
router.get('/dashboard', ReportsController.getDashboard);

// GET /reports/projects - Project details and metrics (Admin & Manager only)
router.get('/projects', authorize('Admin', 'Manager'), ReportsController.getProjectsReport);

// GET /reports/tasks - Task distributions and metrics (Admin & Manager only)
router.get('/tasks', authorize('Admin', 'Manager'), ReportsController.getTasksReport);

module.exports = router;
