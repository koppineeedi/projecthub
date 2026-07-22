// user.routes.js: Routes for user profile and administrative management
const express = require('express');
const router = express.Router();
const UserController = require('../controllers/user.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  createUserValidator,
  updateUserValidator,
  listUsersValidator
} = require('../validators/user.validator');

// All user management routes require authorization
router.use(protect);

// GET /users and GET /users/:id are accessible by all roles (Admin, Manager, Developer)
router.get('/', listUsersValidator, UserController.list);
router.get('/:id', UserController.getById);

// POST /users (Admin Only)
router.post('/', authorize('Admin'), createUserValidator, UserController.create);

// PUT /users/:id (Admin, Manager, or Self-owned profile. Logic handled within controller)
router.put('/:id', updateUserValidator, UserController.update);

// DELETE /users/:id (Admin Only)
router.delete('/:id', authorize('Admin'), UserController.delete);

module.exports = router;
