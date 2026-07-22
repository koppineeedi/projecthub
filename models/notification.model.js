// notification.model.js: Database Access Layer for Notifications
const db = require('../config/db');

class NotificationModel {
  // Create notification
  static async create({ userId, title, message }) {
    try {
      const query = `
        INSERT INTO notifications (user_id, title, message, is_read)
        VALUES (?, ?, ?, FALSE)
      `;
      const result = await db.query(query, [userId, title, message]);
      return result.rows.insertId;
    } catch (error) {
      console.error('Failed to create notification:', error);
      return null;
    }
  }

  // Get notifications for a user
  static async findByUser(userId) {
    const query = `
      SELECT * FROM notifications 
      WHERE user_id = ? 
      ORDER BY created_at DESC
    `;
    const result = await db.query(query, [userId]);
    return result.rows;
  }

  // Mark a notification as read
  static async markAsRead(id, userId) {
    const query = `
      UPDATE notifications 
      SET is_read = TRUE 
      WHERE id = ? AND user_id = ?
    `;
    const result = await db.query(query, [id, userId]);
    return result.rows.affectedRows > 0;
  }
}

module.exports = NotificationModel;
