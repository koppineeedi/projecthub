// auth.service.js: Authentication Business Logic Layer
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const UserModel = require('../models/user.model');
const ActivityLogModel = require('../models/activityLog.model');
require('dotenv').config();

class AuthService {
  // Register a new user
  static async registerUser({ fullName, email, password, roleId }) {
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
      roleId
    });

    // Resolve role name for response
    const roleMap = { 1: 'Admin', 2: 'Manager', 3: 'Developer' };
    newUser.role_name = roleMap[newUser.role_id] || 'Developer';

    // Log registration
    await ActivityLogModel.log({
      userId: newUser.id,
      action: 'User Registered',
      module: 'Authentication',
      referenceId: newUser.id
    });

    return newUser;
  }

  // Login user and return JWT
  static async loginUser({ email, password }) {
    const user = await UserModel.findByEmail(email);
    if (!user) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role_name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '24h' }
    );

    // Log login
    await ActivityLogModel.log({
      userId: user.id,
      action: 'User Logged In',
      module: 'Authentication',
      referenceId: user.id
    });

    // Remove password from returned user object
    delete user.password;

    return { user, token };
  }

  // Change password
  static async changePassword(userId, { oldPassword, newPassword }) {
    const user = await UserModel.findByIdWithPassword(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      const error = new Error('Incorrect old password');
      error.statusCode = 400;
      throw error;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await UserModel.updatePassword(userId, hashedPassword);

    // Log password change
    await ActivityLogModel.log({
      userId: userId,
      action: 'Password Changed',
      module: 'Authentication',
      referenceId: userId
    });

    return true;
  }

  // Generate Reset Password Token (Short-lived JWT containing user email)
  static async generateResetToken(email) {
    const user = await UserModel.findByEmail(email);
    if (!user) {
      const error = new Error('No user found with this email');
      error.statusCode = 404;
      throw error;
    }

    // Create a token valid for 15 minutes
    const token = jwt.sign(
      { id: user.id, email: user.email, purpose: 'password_reset' },
      process.env.JWT_SECRET,
      { expiresIn: '15m' }
    );

    // Log request
    await ActivityLogModel.log({
      userId: user.id,
      action: 'Password Reset Requested',
      module: 'Authentication',
      referenceId: user.id
    });

    return { token, user };
  }

  // Reset Password using the Reset Token
  static async resetPassword(token, newPassword) {
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (decoded.purpose !== 'password_reset') {
        throw new Error('Invalid token scope');
      }
    } catch (err) {
      const error = new Error('Invalid or expired reset token');
      error.statusCode = 400;
      throw error;
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    await UserModel.updatePassword(decoded.id, hashedPassword);

    // Log password reset
    await ActivityLogModel.log({
      userId: decoded.id,
      action: 'Password Reset Completed',
      module: 'Authentication',
      referenceId: decoded.id
    });

    return true;
  }
}

module.exports = AuthService;
