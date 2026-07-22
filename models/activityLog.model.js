// activityLog.model.js: Database Access for Activity Logging (MySQL Version)
const db = require('../config/db');

class ActivityLogModel {
  static async log({ userId, action, module, referenceId = null }) {
    try {
      const query = `
        INSERT INTO activity_logs (user_id, action, module, reference_id)
        VALUES (?, ?, ?, ?)
      `;
      const result = await db.query(query, [userId, action, module, referenceId]);
      
      const insertId = result.rows.insertId;
      const fetchQuery = `SELECT * FROM activity_logs WHERE id = ?`;
      const logResult = await db.query(fetchQuery, [insertId]);
      return logResult.rows[0];
    } catch (error) {
      console.error('Failed to write activity log:', error);
      // Do not throw error here to avoid interrupting the main business transaction
      return null;
    }
  }
}

module.exports = ActivityLogModel;
