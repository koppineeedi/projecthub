// notification.routes.js: Routes for User Notifications
const express = require('express');
const router = express.Router();
const NotificationController = require('../controllers/notification.controller');
const { protect } = require('../middleware/auth.middleware');

// Protect all notification routes
router.use(protect);

// GET /notifications
router.get('/', NotificationController.getMyNotifications);

// PUT /notifications/read/:id
router.put('/read/:id', NotificationController.markAsRead);

module.exports = router;
