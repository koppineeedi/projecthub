// project.model.js: Database Access Layer for Projects
const db = require('../config/db');

class ProjectModel {
  // Create project
  static async create({ title, description, status = 'Planning', startDate = null, endDate = null, createdBy }) {
    const query = `
      INSERT INTO projects (title, description, status, start_date, end_date, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    const result = await db.query(query, [title, description, status, startDate, endDate, createdBy]);
    
    const insertId = result.rows.insertId;
    return this.findById(insertId);
  }

  // Find project by ID
  static async findById(id) {
    const query = `
      SELECT p.*, u.full_name as creator_name
      FROM projects p
      LEFT JOIN users u ON p.created_by = u.id
      WHERE p.id = ?
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find paginated projects with optional filters
  static async findFiltered({ search = '', status = '', limit = 10, offset = 0, userId = null }) {
    let query = `
      SELECT DISTINCT p.*, u.full_name as creator_name
      FROM projects p
      LEFT JOIN users u ON p.created_by = u.id
      LEFT JOIN project_members pm ON p.id = pm.project_id
    `;
    const params = [];
    const conditions = [];

    if (search) {
      conditions.push(`(p.title LIKE ? OR p.description LIKE ?)`);
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    if (status) {
      conditions.push(`p.status = ?`);
      params.push(status);
    }

    // Role filtering (e.g. Developer sees only assigned projects)
    if (userId) {
      conditions.push(`(p.created_by = ? OR pm.user_id = ?)`);
      params.push(userId, userId);
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }

    query += ` ORDER BY p.created_at DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const result = await db.query(query, params);

    return result.rows;
  }

  // Count total matching projects (for pagination calculation)
  static async countFiltered({ search = '', status = '', userId = null }) {
    let query = `
      SELECT COUNT(DISTINCT p.id) as count
      FROM projects p
      LEFT JOIN project_members pm ON p.id = pm.project_id
    `;
    const params = [];
    const conditions = [];

    if (search) {
      conditions.push(`(p.title LIKE ? OR p.description LIKE ?)`);
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    if (status) {
      conditions.push(`p.status = ?`);
      params.push(status);
    }

    if (userId) {
      conditions.push(`(p.created_by = ? OR pm.user_id = ?)`);
      params.push(userId, userId);
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }

    const result = await db.query(query, params);
    return parseInt(result.rows[0].count);
  }

  // Update generic fields
  static async update(id, updates) {
    const fields = [];
    const params = [];

    Object.keys(updates).forEach((key) => {
      let colName = key;
      if (key === 'startDate') colName = 'start_date';
      if (key === 'endDate') colName = 'end_date';
      
      fields.push(`${colName} = ?`);
      params.push(updates[key]);
    });

    if (fields.length === 0) return false;

    params.push(id);
    const query = `
      UPDATE projects 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await db.query(query, params);
    return true;
  }

  // Delete project
  static async delete(id) {
    const query = `DELETE FROM projects WHERE id = ?`;
    const result = await db.query(query, [id]);
    return result.rows.affectedRows > 0;
  }

  // Junction Table (Members) Accessors
  static async addMember(projectId, userId) {
    const query = `
      INSERT IGNORE INTO project_members (project_id, user_id)
      VALUES (?, ?)
    `;
    const result = await db.query(query, [projectId, userId]);
    return result.rows.affectedRows > 0;
  }

  static async removeMember(projectId, userId) {
    const query = `
      DELETE FROM project_members 
      WHERE project_id = ? AND user_id = ?
    `;
    const result = await db.query(query, [projectId, userId]);
    return result.rows.affectedRows > 0;
  }

  static async getMembers(projectId) {
    const query = `
      SELECT u.id, u.full_name, u.email, u.role_id, r.role_name, u.profile_image
      FROM users u
      JOIN roles r ON u.role_id = r.id
      JOIN project_members pm ON u.id = pm.user_id
      WHERE pm.project_id = ?
    `;
    const result = await db.query(query, [projectId]);
    return result.rows;
  }
}

module.exports = ProjectModel;
