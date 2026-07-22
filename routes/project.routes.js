// project.routes.js: Routes for Project Management API
const express = require('express');
const router = express.Router();
const ProjectController = require('../controllers/project.controller');
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  createProjectValidator,
  updateProjectValidator,
  assignMemberValidator,
  listProjectsValidator
} = require('../validators/project.validator');

// All project routes require authentication
router.use(protect);

// GET /projects and GET /projects/:id (Accessible by Admin, Manager, and Developer)
router.get('/', listProjectsValidator, ProjectController.list);
router.get('/:id', ProjectController.getById);

// Write operations: Restricted to Admin and Manager roles
router.post('/', authorize('Admin', 'Manager'), createProjectValidator, ProjectController.create);
router.put('/:id', authorize('Admin', 'Manager'), updateProjectValidator, ProjectController.update);
router.delete('/:id', authorize('Admin', 'Manager'), ProjectController.delete);

// Project member management: Restricted to Admin and Manager roles
router.post('/:id/members', authorize('Admin', 'Manager'), assignMemberValidator, ProjectController.assignMember);
router.delete('/:id/members/:userId', authorize('Admin', 'Manager'), ProjectController.removeMember);

// Archive route: Restricted to Admin and Manager roles
router.put('/:id/archive', authorize('Admin', 'Manager'), ProjectController.archive);

module.exports = router;
