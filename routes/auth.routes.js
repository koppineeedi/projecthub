// auth.routes.js: Route definitions for Authentication
const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const {
  registerValidator,
  loginValidator,
  changePasswordValidator,
  forgotPasswordValidator,
  resetPasswordValidator
} = require('../validators/auth.validator');

// Public routes
router.post('/register', registerValidator, AuthController.register);
router.post('/login', loginValidator, AuthController.login);
router.post('/logout', AuthController.logout);
router.post('/forgot-password', forgotPasswordValidator, AuthController.forgotPassword);
router.post('/reset-password', resetPasswordValidator, AuthController.resetPassword);

// Protected routes
router.get('/profile', protect, AuthController.profile);
router.put('/change-password', protect, changePasswordValidator, AuthController.changePassword);

module.exports = router;
