// auth.controller.js: Controller for Auth Requests
const AuthService = require('../services/auth.service');
const UserModel = require('../models/user.model');

class AuthController {
  // POST /register
  static async register(req, res, next) {
    try {
      const { fullName, email, password, roleId } = req.body;
      const newUser = await AuthService.registerUser({
        fullName,
        email,
        password,
        roleId: roleId || 3 // Default is Developer (3)
      });
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: newUser
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /login
  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const { user, token } = await AuthService.loginUser({ email, password });
      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: {
          user,
          token
        }
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /logout
  static async logout(req, res, next) {
    try {
      // In a token-based JWT flow, logout is mostly handled by client clearing the token.
      // We can also suggest blacklisting or just send a success message.
      res.status(200).json({
        success: true,
        message: 'Logout successful. Token should be discarded.'
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /profile
  static async profile(req, res, next) {
    try {
      const user = await UserModel.findById(req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /forgot-password
  static async forgotPassword(req, res, next) {
    try {
      const { email } = req.body;
      const { token } = await AuthService.generateResetToken(email);
      // In a real production system, you would send this token via email (e.g. nodemailer/SendGrid).
      // Since this is for a demonstration / interview, we return the token in the API response so the user can easily proceed.
      res.status(200).json({
        success: true,
        message: 'Password reset link generated successfully.',
        resetToken: token // Exposed for ease of testing
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /reset-password
  static async resetPassword(req, res, next) {
    try {
      const { token, newPassword } = req.body;
      await AuthService.resetPassword(token, newPassword);
      res.status(200).json({
        success: true,
        message: 'Password reset successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  // PUT /change-password (Authenticated)
  static async changePassword(req, res, next) {
    try {
      const { oldPassword, newPassword } = req.body;
      await AuthService.changePassword(req.user.id, { oldPassword, newPassword });
      res.status(200).json({
        success: true,
        message: 'Password changed successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AuthController;
