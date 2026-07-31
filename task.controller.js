// task.controller.js: Controller for Task endpoints
const TaskService = require('../services/task.service');
const TaskModel = require('../models/task.model');

class TaskController {
  // GET /tasks (Filterable, Paginated)
  static async list(req, res, next) {
    try {
      const { projectId, status, priority, assignedTo, search, page = 1, limit = 10, sortBy, sortOrder } = req.query;
      const result = await TaskService.listTasks({
        projectId,
        status,
        priority,
        assignedTo,
        search,
        page: parseInt(page),
        limit: parseInt(limit),
        sortBy,
        sortOrder
      }, req.user.id, req.user.role);

      res.status(200).json({
        success: true,
        data: result.tasks,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /tasks/:id
  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const task = await TaskModel.findById(id);
      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found'
        });
      }

      // Check authorization access to the project
      await TaskService.checkProjectAccess(task.project_id, req.user.id, req.user.role);

      res.status(200).json({
        success: true,
        data: task
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /tasks
  static async create(req, res, next) {
    try {
      const { projectId, title, description, priority, status, assignedTo, dueDate } = req.body;
      const newTask = await TaskService.createTask({
        projectId,
        title,
        description,
        priority,
        status,
        assignedTo,
        dueDate
      }, req.user.id, req.user.role);

      res.status(201).json({
        success: true,
        message: 'Task created successfully',
        data: newTask
      });
    } catch (error) {
      next(error);
    }
  }

  // PUT /tasks/:id (also updates status/priority)
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const { title, description, priority, status, assignedTo, dueDate } = req.body;

      const updatedTask = await TaskService.updateTask(
        id,
        { title, description, priority, status, assignedTo, dueDate },
        req.user.id,
        req.user.role
      );

      res.status(200).json({
        success: true,
        message: 'Task updated successfully',
        data: updatedTask
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /tasks/:id
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      await TaskService.deleteTask(id, req.user.id, req.user.role);
      res.status(200).json({
        success: true,
        message: 'Task deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TaskController;
