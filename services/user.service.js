// user.service.js: Business Logic Layer for User Management
const bcrypt = require('bcryptjs');
const UserModel = require('../models/user.model');
const ActivityLogModel = require('../models/activityLog.model');

class UserService {
  // Add a user manually (Admin feature)
  static async createUser({ fullName, email, password, roleId, profileImage = null }, adminUserId) {
    const existingUser = await UserModel.findByEmail(email);
    if (existingUser) {
      const error = new Error('Email already registered');
      error.statusCode = 400;
      throw error;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = await UserModel.create({
      fullName,
      email,
      hashedPassword,
      roleId,
      profileImage
    });

    // Log user creation activity
    await ActivityLogModel.log({
      userId: adminUserId,
      action: `Created User Profile: ${newUser.email}`,
      module: 'User Management',
      referenceId: newUser.id
    });

    return newUser;
  }

  // List paginated and searched users
  static async listUsers({ search = '', page = 1, limit = 10 }) {
    const offset = (page - 1) * limit;

    const [users, totalCount] = await Promise.all([
      UserModel.findFiltered({ search, limit, offset }),
      UserModel.countFiltered({ search })
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      users,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages
      }
    };
  }

  // Update user profile or role (Admin or Account Owner)
  static async updateUser(userId, updateData, actorUserId) {
    const user = await UserModel.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    // Check email uniqueness if changing email
    if (updateData.email && updateData.email.toLowerCase().trim() !== user.email.toLowerCase()) {
      const emailExists = await UserModel.findByEmail(updateData.email);
      if (emailExists) {
        const error = new Error('Email is already in use by another user');
        error.statusCode = 400;
        throw error;
      }
    }

    // If password is being updated, hash it
    if (updateData.password) {
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(updateData.password, salt);
    }

    // Filter out undefined fields to build updates
    const updates = {};
    if (updateData.fullName !== undefined) updates.fullName = updateData.fullName;
    if (updateData.email !== undefined) updates.email = updateData.email;
    if (updateData.password !== undefined) updates.password = updateData.password;
    if (updateData.roleId !== undefined) updates.roleId = updateData.roleId;
    if (updateData.profileImage !== undefined) updates.profileImage = updateData.profileImage;

    await UserModel.update(userId, updates);

    // Get fresh user record
    const updatedUser = await UserModel.findById(userId);

    // Log update activity
    await ActivityLogModel.log({
      userId: actorUserId,
      action: `Updated User Profile ID: ${userId}`,
      module: 'User Management',
      referenceId: userId
    });

    return updatedUser;
  }

  // Delete user profile (Admin feature)
  static async deleteUser(userId, adminUserId) {
    if (parseInt(userId) === parseInt(adminUserId)) {
      const error = new Error('Self-deletion is forbidden');
      error.statusCode = 400;
      throw error;
    }

    const user = await UserModel.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    await UserModel.delete(userId);

    // Log deletion
    await ActivityLogModel.log({
      userId: adminUserId,
      action: `Deleted User Profile: ${user.email} (ID: ${userId})`,
      module: 'User Management',
      referenceId: userId
    });

    return true;
  }
}

module.exports = UserService;
