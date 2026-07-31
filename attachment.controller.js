// attachment.controller.js: Controller for Task Attachments API
const AttachmentModel = require('../models/attachment.model');
const TaskModel = require('../models/task.model');
const ProjectModel = require('../models/project.model');
const ActivityLogModel = require('../models/activityLog.model');
const fs = require('fs');
const path = require('path');

class AttachmentController {
  // POST /attachments/upload (Authenticated)
  static async upload(req, res, next) {
    try {
      const { taskId } = req.body;
      const userId = req.user.id;

      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No file uploaded or file type not allowed.'
        });
      }

      // Check task existence
      const task = await TaskModel.findById(taskId);
      if (!task) {
        // Clean up uploaded file if task is not found
        fs.unlinkSync(req.file.path);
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
        // Clean up uploaded file
        fs.unlinkSync(req.file.path);
        return res.status(403).json({
          success: false,
          message: 'Forbidden: You do not have access to this project\'s tasks.'
        });
      }

      // Safe URL path for local file storage serving (we'll expose the uploads folder statically)
      const fileUrl = `/uploads/${req.file.filename}`;
      const newAttachment = await AttachmentModel.create({
        taskId: parseInt(taskId),
        fileName: req.file.originalname,
        fileUrl,
        uploadedBy: userId
      });

      // Log activity
      await ActivityLogModel.log({
        userId,
        action: `Uploaded attachment "${req.file.originalname}" to Task ID: ${taskId}`,
        module: 'Attachments',
        referenceId: newAttachment.id
      });

      res.status(201).json({
        success: true,
        message: 'File uploaded and attached successfully',
        data: newAttachment
      });
    } catch (error) {
      // Clean up uploaded file in case of crash
      if (req.file && fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      next(error);
    }
  }

  // GET /attachments/:taskId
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

      const attachments = await AttachmentModel.findByTaskId(taskId);
      res.status(200).json({
        success: true,
        data: attachments
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /attachments/:id
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.id;
      const role = req.user.role;

      const existingAttachment = await AttachmentModel.findById(id);
      if (!existingAttachment) {
        return res.status(404).json({
          success: false,
          message: 'Attachment not found'
        });
      }

      // Check permissions: only Uploader, Admin, or Manager can delete
      if (parseInt(existingAttachment.uploaded_by) !== parseInt(userId) && role !== 'Admin' && role !== 'Manager') {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: You do not have permission to delete this file.'
        });
      }

      // Remove the file from the filesystem if it exists locally
      const filename = path.basename(existingAttachment.file_url);
      const filePath = path.join(__dirname, '../uploads', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      await AttachmentModel.delete(id);

      // Log activity
      await ActivityLogModel.log({
        userId,
        action: `Deleted attachment ID: ${id} (${existingAttachment.file_name})`,
        module: 'Attachments',
        referenceId: id
      });

      res.status(200).json({
        success: true,
        message: 'Attachment deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = AttachmentController;
