// task.service.js: Business Logic Layer for Tasks
const TaskModel = require('../models/task.model');
const ProjectModel = require('../models/project.model');
const UserModel = require('../models/user.model');
const NotificationModel = require('../models/notification.model');
const ActivityLogModel = require('../models/activityLog.model');

class TaskService {
  // Check if a user is authorized to interact with the project (creator, member, admin or manager)
  static async checkProjectAccess(projectId, userId, userRole) {
    if (userRole === 'Admin' || userRole === 'Manager') return true;

    const members = await ProjectModel.getMembers(projectId);
    const isMember = members.some(m => parseInt(m.id) === parseInt(userId));
    const project = await ProjectModel.findById(projectId);
    const isCreator = project && parseInt(project.created_by) === parseInt(userId);

    if (!isMember && !isCreator) {
      const error = new Error('Forbidden: You do not have access to this project\'s tasks.');
      error.statusCode = 403;
      throw error;
    }
    return true;
  }

  // Create Task
  static async createTask({ projectId, title, description, priority, status, assignedTo, dueDate }, creatorId, creatorRole) {
    // 1. Authorize project access
    await this.checkProjectAccess(projectId, creatorId, creatorRole);

    // Managers/Admins can create tasks. If Developer, check if they are project members
    if (creatorRole === 'Developer') {
      const error = new Error('Forbidden: Developers cannot create tasks. Contact your Project Manager.');
      error.statusCode = 403;
      throw error;
    }

    const newTask = await TaskModel.create({
      projectId,
      title,
      description,
      priority,
      status,
      assignedTo,
      dueDate,
      createdBy: creatorId
    });

    // 2. Log activity
    await ActivityLogModel.log({
      userId: creatorId,
      action: `Created Task: "${title}" in Project ID: ${projectId}`,
      module: 'Task Management',
      referenceId: newTask.id
    });

    // 3. Notify assigned user
    if (assignedTo) {
      await NotificationModel.create({
        userId: assignedTo,
        title: 'Task Assigned',
        message: `You have been assigned to task: "${title}"`
      });
    }

    return newTask;
  }

  // List tasks
  static async listTasks(filters, userId, userRole) {
    if (filters.projectId) {
      await this.checkProjectAccess(filters.projectId, userId, userRole);
    }

    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    const [tasks, totalCount] = await Promise.all([
      TaskModel.findFiltered({ ...filters, limit, offset }),
      TaskModel.countFiltered(filters)
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      tasks,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages
      }
    };
  }

  // Update Task (includes drag-and-drop status moves)
  static async updateTask(id, updateData, actorId, actorRole) {
    const task = await TaskModel.findById(id);
    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    // Check project membership access
    await this.checkProjectAccess(task.project_id, actorId, actorRole);

    // Role validation: Developers can only update assigned tasks and can only edit their status/priority
    if (actorRole === 'Developer') {
      const isAssigned = parseInt(task.assigned_to) === parseInt(actorId);
      if (!isAssigned) {
        const error = new Error('Forbidden: Developers can only update their own assigned tasks.');
        error.statusCode = 403;
        throw error;
      }

      // Restrict fields for Developer role
      const updates = {};
      if (updateData.status !== undefined) updates.status = updateData.status;
      if (Object.keys(updates).length === 0) {
        const error = new Error('Forbidden: Developers can only edit the status field of their tasks.');
        error.statusCode = 403;
        throw error;
      }

      await TaskModel.update(id, updates);
    } else {
      // Admins/Managers have full update permissions
      const updates = {};
      if (updateData.title !== undefined) updates.title = updateData.title;
      if (updateData.description !== undefined) updates.description = updateData.description;
      if (updateData.status !== undefined) updates.status = updateData.status;
      if (updateData.priority !== undefined) updates.priority = updateData.priority;
      if (updateData.assignedTo !== undefined) updates.assignedTo = updateData.assignedTo;
      if (updateData.dueDate !== undefined) updates.dueDate = updateData.dueDate;

      const oldAssignee = task.assigned_to;

      await TaskModel.update(id, updates);

      // Trigger notification if assignee changes
      if (updateData.assignedTo && parseInt(updateData.assignedTo) !== parseInt(oldAssignee)) {
        await NotificationModel.create({
          userId: updateData.assignedTo,
          title: 'Task Assigned',
          message: `You have been assigned to task: "${updateData.title || task.title}"`
        });
      }
    }

    // Log update
    await ActivityLogModel.log({
      userId: actorId,
      action: `Updated Task ID: ${id} (${updateData.title || task.title})`,
      module: 'Task Management',
      referenceId: id
    });

    return TaskModel.findById(id);
  }

  // Delete Task
  static async deleteTask(id, actorId, actorRole) {
    const task = await TaskModel.findById(id);
    if (!task) {
      const error = new Error('Task not found');
      error.statusCode = 404;
      throw error;
    }

    // Authorization: Developers cannot delete tasks
    if (actorRole === 'Developer') {
      const error = new Error('Forbidden: Developers cannot delete tasks.');
      error.statusCode = 403;
      throw error;
    }

    await TaskModel.delete(id);

    await ActivityLogModel.log({
      userId: actorId,
      action: `Deleted Task: "${task.title}" (ID: ${id})`,
      module: 'Task Management',
      referenceId: id
    });

    return true;
  }
}

module.exports = TaskService;
