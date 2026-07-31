// activityLog.service.js: Audit logging service for enterprise activity tracking (MySQL Version)
const db = require('../config/db');

class ActivityLogService {
  /**
   * Log an activity event
   */
  static async logActivity({ userId, action, module, referenceId }) {
    try {
      const text = `
        INSERT INTO activity_logs (user_id, action, module, reference_id)
        VALUES (?, ?, ?, ?)
      `;
      await db.query(text, [userId || null, action, module, referenceId || null]);
    } catch (err) {
      console.error('Failed to log activity event:', err.message);
    }
  }

  /**
   * Fetch paginated activity logs
   */
  static async listActivityLogs({ page = 1, limit = 20, userId = null, module = null }) {
    const pageNum = parseInt(page, 10) || 1;
    const limitNum = parseInt(limit, 10) || 20;
    const offset = (pageNum - 1) * limitNum;

    let queryText = `
      SELECT 
        a.id,
        a.action,
        a.module,
        a.reference_id,
        a.created_at,
        u.id as user_id,
        u.full_name as user_name,
        u.email as user_email
      FROM activity_logs a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (userId) {
      params.push(userId);
      queryText += ` AND a.user_id = ?`;
    }

    if (module) {
      params.push(module);
      queryText += ` AND a.module = ?`;
    }

    // Count query
    const countText = `SELECT COUNT(*) as count FROM (${queryText}) as count_table`;
    const countResult = await db.query(countText, params);
    const totalItems = parseInt(countResult.rows[0].count, 10) || 0;

    queryText += ` ORDER BY a.created_at DESC LIMIT ? OFFSET ?`;
    params.push(limitNum, offset);

    const result = await db.query(queryText, params);

    return {
      data: result.rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        totalItems,
        totalPages: Math.ceil(totalItems / limitNum) || 1
      }
    };
  }
}

module.exports = ActivityLogService;
