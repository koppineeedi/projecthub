// task.model.js: Database Access Layer for Tasks
const db = require('../config/db');

class TaskModel {
  // Create task
  static async create({ projectId, title, description, priority = 'Medium', status = 'Todo', assignedTo = null, dueDate = null, createdBy }) {
    const query = `
      INSERT INTO tasks (project_id, title, description, priority, status, assigned_to, due_date, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const result = await db.query(query, [
      projectId,
      title,
      description,
      priority,
      status,
      assignedTo,
      dueDate,
      createdBy
    ]);
    const insertId = result.rows.insertId;
    return this.findById(insertId);
  }

  // Find task by ID
  static async findById(id) {
    const query = `
      SELECT t.*, 
             u1.full_name as assignee_name, u1.email as assignee_email,
             u2.full_name as creator_name,
             p.title as project_title
      FROM tasks t
      LEFT JOIN users u1 ON t.assigned_to = u1.id
      LEFT JOIN users u2 ON t.created_by = u2.id
      JOIN projects p ON t.project_id = p.id
      WHERE t.id = ?
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find tasks with flexible filtering, sorting, and pagination
  static async findFiltered({ 
    projectId = null, 
    status = null, 
    priority = null, 
    assignedTo = null, 
    search = '', 
    limit = 10, 
    offset = 0,
    sortBy = 'created_at',
    sortOrder = 'DESC'
  }) {
    let query = `
      SELECT t.*, 
             u1.full_name as assignee_name, u1.profile_image as assignee_image,
             p.title as project_title
      FROM tasks t
      LEFT JOIN users u1 ON t.assigned_to = u1.id
      JOIN projects p ON t.project_id = p.id
    `;
    const params = [];
    const conditions = [];

    if (projectId) {
      conditions.push(`t.project_id = ?`);
      params.push(projectId);
    }
    if (status) {
      conditions.push(`t.status = ?`);
      params.push(status);
    }
    if (priority) {
      conditions.push(`t.priority = ?`);
      params.push(priority);
    }
    if (assignedTo) {
      conditions.push(`t.assigned_to = ?`);
      params.push(assignedTo);
    }
    if (search) {
      conditions.push(`(t.title LIKE ? OR t.description LIKE ?)`);
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    if (conditions.length > 0) {
      query += ` WHERE ` + conditions.join(' AND ');
    }

    // Validate sorting parameters to prevent SQL injection
    const allowedSortFields = ['created_at', 'due_date', 'priority', 'status'];
    const finalSortBy = allowedSortFields.includes(sortBy) ? `t.${sortBy}` : 't.created_at';
    const finalSortOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    query += ` ORDER BY ${finalSortBy} ${finalSortOrder} LIMIT ? OFFSET ?`;
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const result = await db.query(query, params);

    return result.rows;
  }

  // Count total tasks matching query (for pagination)
  static async countFiltered({ projectId = null, status = null, priority = null, assignedTo = null, search = '' }) {
    let query = `SELECT COUNT(*) as count FROM tasks t`;
    const params = [];
    const conditions = [];

    if (projectId) {
      conditions.push(`t.project_id = ?`);
      params.push(projectId);
    }
    if (status) {
      conditions.push(`t.status = ?`);
      params.push(status);
    }
    if (priority) {
      conditions.push(`t.priority = ?`);
      params.push(priority);
    }
    if (assignedTo) {
      conditions.push(`t.assigned_to = ?`);
      params.push(assignedTo);
    }
    if (search) {
      conditions.push(`(t.title LIKE ? OR t.description LIKE ?)`);
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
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
      if (key === 'projectId') colName = 'project_id';
      if (key === 'assignedTo') colName = 'assigned_to';
      if (key === 'dueDate') colName = 'due_date';

      fields.push(`${colName} = ?`);
      params.push(updates[key]);
    });

    if (fields.length === 0) return false;

    params.push(id);
    const query = `
      UPDATE tasks 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await db.query(query, params);
    return true;
  }

  // Delete task
  static async delete(id) {
    const query = `DELETE FROM tasks WHERE id = ?`;
    const result = await db.query(query, [id]);
    return result.rows.affectedRows > 0;
  }
}

module.exports = TaskModel;
