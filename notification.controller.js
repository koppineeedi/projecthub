// notification.controller.js: Controller for User Notifications
const NotificationModel = require('../models/notification.model');

class NotificationController {
  // GET /notifications
  static async getMyNotifications(req, res, next) {
    try {
      const userId = req.user.id;
      const notifications = await NotificationModel.findByUser(userId);
      res.status(200).json({
        success: true,
        data: notifications
      });
    } catch (error) {
      next(error);
    }
  }

  // PUT /notifications/read/:id
  static async markAsRead(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;

      const updated = await NotificationModel.markAsRead(id, userId);
      if (!updated) {
        return res.status(404).json({
          success: false,
          message: 'Notification not found or access denied.'
        });
      }

      res.status(200).json({
        success: true,
        message: 'Notification marked as read successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = NotificationController;
