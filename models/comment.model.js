// comment.model.js: Database Access Layer for Task Comments
const db = require('../config/db');

class CommentModel {
  // Create comment
  static async create({ taskId, userId, comment }) {
    const query = `
      INSERT INTO comments (task_id, user_id, comment)
      VALUES (?, ?, ?)
    `;
    const result = await db.query(query, [taskId, userId, comment]);
    
    const insertId = result.rows.insertId;
    return this.findById(insertId);
  }

  // Find comment by ID
  static async findById(id) {
    const query = `
      SELECT c.*, u.full_name as user_name, u.profile_image
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.id = ?
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find comments of a specific task
  static async findByTaskId(taskId) {
    const query = `
      SELECT c.*, u.full_name as user_name, u.profile_image
      FROM comments c
      JOIN users u ON c.user_id = u.id
      WHERE c.task_id = ?
      ORDER BY c.created_at ASC
    `;
    const result = await db.query(query, [taskId]);
    return result.rows;
  }

  // Update comment
  static async update(id, comment) {
    const query = `
      UPDATE comments 
      SET comment = ?
      WHERE id = ?
    `;
    const result = await db.query(query, [comment, id]);
    return result.rows.affectedRows > 0;
  }

  // Delete comment
  static async delete(id) {
    const query = `DELETE FROM comments WHERE id = ?`;
    const result = await db.query(query, [id]);
    return result.rows.affectedRows > 0;
  }
}

module.exports = CommentModel;
