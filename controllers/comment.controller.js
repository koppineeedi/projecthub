// comment.controller.js: Controller for Comments API
const CommentModel = require('../models/comment.model');
const TaskModel = require('../models/task.model');
const ProjectModel = require('../models/project.model');
const NotificationModel = require('../models/notification.model');
const ActivityLogModel = require('../models/activityLog.model');

class CommentController {
  // POST /comments
  static async create(req, res, next) {
    try {
      const { taskId, comment } = req.body;
      const userId = req.user.id;

      // Check task existence
      const task = await TaskModel.findById(taskId);
      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found'
        });
      }

      // Check project member authorization
      const members = await ProjectModel.getMembers(task.project_id);
      const isMember = members.some(m => parseInt(m.id) === parseInt(userId));
      const project = await ProjectModel.findById(task.project_id);
      const isCreator = project && parseInt(project.created_by) === parseInt(userId);

      if (req.user.role !== 'Admin' && req.user.role !== 'Manager' && !isMember && !isCreator) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: You do not have access to this project\'s tasks.'
        });
      }

      const newComment = await CommentModel.create({ taskId, userId, comment });

      // Create notification for assignee if comment is added by someone else
      if (task.assigned_to && parseInt(task.assigned_to) !== parseInt(userId)) {
        await NotificationModel.create({
          userId: task.assigned_to,
          title: 'New Comment Added',
          message: `${req.user.email} commented on task "${task.title}": "${comment.substring(0, 50)}..."`
        });
      }

      // Log activity
      await ActivityLogModel.log({
        userId,
        action: `Added comment to Task ID: ${taskId}`,
        module: 'Comments',
        referenceId: newComment.id
      });

      res.status(201).json({
        success: true,
        message: 'Comment added successfully',
        data: newComment
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /comments/:taskId
  static async getByTaskId(req, res, next) {
    try {
      const { taskId } = req.params;
      const userId = req.user.id;

      const task = await TaskModel.findById(taskId);
      if (!task) {
        return res.status(404).json({
          success: false,
          message: 'Task not found'
        });
      }

      // Check project access
      const members = await ProjectModel.getMembers(task.project_id);
      const isMember = members.some(m => parseInt(m.id) === parseInt(userId));
      const project = await ProjectModel.findById(task.project_id);
      const isCreator = project && parseInt(project.created_by) === parseInt(userId);

      if (req.user.role !== 'Admin' && req.user.role !== 'Manager' && !isMember && !isCreator) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: You do not have access to this project\'s tasks.'
        });
      }

      const comments = await CommentModel.findByTaskId(taskId);
      res.status(200).json({
        success: true,
        data: comments
      });
    } catch (error) {
      next(error);
    }
  }

  // PUT /comments/:id
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const { comment } = req.body;
      const userId = req.user.id;

      const existingComment = await CommentModel.findById(id);
      if (!existingComment) {
        return res.status(404).json({
          success: false,
          message: 'Comment not found'
        });
      }

      // Only the author can update their comment
      if (parseInt(existingComment.user_id) !== parseInt(userId)) {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: You can only edit your own comments.'
        });
      }

      await CommentModel.update(id, comment);
      const updatedComment = await CommentModel.findById(id);

      // Log activity
      await ActivityLogModel.log({
        userId,
        action: `Updated comment ID: ${id}`,
        module: 'Comments',
        referenceId: id
      });

      res.status(200).json({
        success: true,
        message: 'Comment updated successfully',
        data: updatedComment
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /comments/:id
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const role = req.user.role;

      const existingComment = await CommentModel.findById(id);
      if (!existingComment) {
        return res.status(404).json({
          success: false,
          message: 'Comment not found'
        });
      }

      // Author can delete, or Admin/Manager can delete
      if (parseInt(existingComment.user_id) !== parseInt(userId) && role !== 'Admin' && role !== 'Manager') {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: You do not have permission to delete this comment.'
        });
      }

      await CommentModel.delete(id);

      // Log activity
      await ActivityLogModel.log({
        userId,
        action: `Deleted comment ID: ${id}`,
        module: 'Comments',
        referenceId: id
      });

      res.status(200).json({
        success: true,
        message: 'Comment deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = CommentController;
