// attachment.model.js: Database Access Layer for Task Attachments
const db = require('../config/db');

class AttachmentModel {
  // Create attachment entry
  static async create({ taskId, fileName, fileUrl, uploadedBy }) {
    const query = `
      INSERT INTO attachments (task_id, file_name, file_url, uploaded_by)
      VALUES (?, ?, ?, ?)
    `;
    const result = await db.query(query, [taskId, fileName, fileUrl, uploadedBy]);
    
    const insertId = result.rows.insertId;
    return this.findById(insertId);
  }

  // Find attachment by ID
  static async findById(id) {
    const query = `
      SELECT a.*, u.full_name as uploader_name
      FROM attachments a
      JOIN users u ON a.uploaded_by = u.id
      WHERE a.id = ?
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find attachments of a specific task
  static async findByTaskId(taskId) {
    const query = `
      SELECT a.*, u.full_name as uploader_name
      FROM attachments a
      JOIN users u ON a.uploaded_by = u.id
      WHERE a.task_id = ?
      ORDER BY a.created_at DESC
    `;
    const result = await db.query(query, [taskId]);
    return result.rows;
  }

  // Delete attachment entry
  static async delete(id) {
    const query = `DELETE FROM attachments WHERE id = ?`;
    const result = await db.query(query, [id]);
    return result.rows.affectedRows > 0;
  }
}

module.exports = AttachmentModel;
