// user.model.js: Database Access Layer for Users (MySQL Version)
const db = require('../config/db');

class UserModel {
  // Find user by email
  static async findByEmail(email) {
    const query = `
      SELECT u.*, r.role_name 
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.email = ?
    `;
    const result = await db.query(query, [email.toLowerCase().trim()]);
    return result.rows[0];
  }

  // Find user by ID (excludes password for security)
  static async findById(id) {
    const query = `
      SELECT u.id, u.full_name, u.email, u.role_id, r.role_name, u.profile_image, u.created_at, u.updated_at
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find user by ID including password (used for password verification/change)
  static async findByIdWithPassword(id) {
    const query = `
      SELECT u.*, r.role_name 
      FROM users u
      JOIN roles r ON u.role_id = r.id
      WHERE u.id = ?
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Create a new user
  static async create({ fullName, email, hashedPassword, roleId = 3, profileImage = null }) {
    const insertQuery = `
      INSERT INTO users (full_name, email, password, role_id, profile_image)
      VALUES (?, ?, ?, ?, ?)
    `;
    const result = await db.query(insertQuery, [
      fullName,
      email.toLowerCase().trim(),
      hashedPassword,
      roleId,
      profileImage
    ]);

    const insertId = result.rows.insertId;
    const fetchQuery = `
      SELECT id, full_name, email, role_id, profile_image, created_at, updated_at
      FROM users
      WHERE id = ?
    `;
    const userResult = await db.query(fetchQuery, [insertId]);
    return userResult.rows[0];
  }

  // Update password
  static async updatePassword(id, hashedPassword) {
    const query = `
      UPDATE users 
      SET password = ?, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;
    await db.query(query, [hashedPassword, id]);
    return true;
  }

  // Find filtered users with pagination
  static async findFiltered({ search = '', limit = 10, offset = 0 }) {
    let query = `
      SELECT u.id, u.full_name, u.email, u.role_id, r.role_name, u.profile_image, u.created_at, u.updated_at
      FROM users u
      JOIN roles r ON u.role_id = r.id
    `;
    const params = [];

    if (search) {
      query += ` WHERE u.full_name LIKE ? OR u.email LIKE ?`;
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    query += ` ORDER BY u.id DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const result = await db.query(query, params);

    return result.rows;
  }

  // Count total filtered users (for pagination metadata)
  static async countFiltered({ search = '' }) {
    let query = `SELECT COUNT(*) as count FROM users u`;
    const params = [];

    if (search) {
      query += ` WHERE u.full_name LIKE ? OR u.email LIKE ?`;
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }

    const result = await db.query(query, params);
    return parseInt(result.rows[0].count);
  }

  // Update generic user fields
  static async update(id, updates) {
    const fields = [];
    const params = [];

    Object.keys(updates).forEach((key) => {
      // Map JS camelCase variables to database columns
      let colName = key;
      if (key === 'fullName') colName = 'full_name';
      if (key === 'roleId') colName = 'role_id';
      if (key === 'profileImage') colName = 'profile_image';

      fields.push(`${colName} = ?`);
      params.push(updates[key]);
    });

    if (fields.length === 0) return false;

    params.push(id);
    const query = `
      UPDATE users 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `;

    await db.query(query, params);
    return true;
  }

  // Delete user
  static async delete(id) {
    const query = `DELETE FROM users WHERE id = ?`;
    const result = await db.query(query, [id]);
    return result.rows.affectedRows > 0;
  }
}

module.exports = UserModel;
