// task.routes.js: Routes for Task Management API
const express = require('express');
const router = express.Router();
const TaskController = require('../controllers/task.controller');
const { protect } = require('../middleware/auth.middleware');
const {
  createTaskValidator,
  updateTaskValidator,
  listTasksValidator
} = require('../validators/task.validator');

// All task routes require authentication
router.use(protect);

// GET /tasks and GET /tasks/:id
router.get('/', listTasksValidator, TaskController.list);
router.get('/:id', TaskController.getById);

// POST /tasks (Creation)
router.post('/', createTaskValidator, TaskController.create);

// PUT /tasks/:id (Editing & Status Updates / Kanban Drag and Drop)
router.put('/:id', updateTaskValidator, TaskController.update);

// DELETE /tasks/:id
router.delete('/:id', TaskController.delete);

module.exports = router;
