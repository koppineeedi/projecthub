// activityLog.routes.js: Routes for retrieving activity logs
const express = require('express');
const router = express.Router();
const activityLogController = require('../controllers/activityLog.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// GET /api/activity-logs (Admin and Manager access)
router.get(
  '/', 
  protect, 
  authorize('Admin', 'Manager'), 
  activityLogController.listActivityLogs
);

module.exports = router;
