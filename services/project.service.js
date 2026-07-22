// project.service.js: Business Logic for Project Management
const ProjectModel = require('../models/project.model');
const UserModel = require('../models/user.model');
const NotificationModel = require('../models/notification.model');
const ActivityLogModel = require('../models/activityLog.model');

class ProjectService {
  // Create Project (Admin or Manager feature)
  static async createProject({ title, description, status, startDate, endDate }, creatorId) {
    const newProject = await ProjectModel.create({
      title,
      description,
      status,
      startDate,
      endDate,
      createdBy: creatorId
    });

    await ActivityLogModel.log({
      userId: creatorId,
      action: `Created Project: ${title}`,
      module: 'Project Management',
      referenceId: newProject.id
    });

    return newProject;
  }

  // Get project details including members list
  static async getProjectDetails(id, userId, userRole) {
    const project = await ProjectModel.findById(id);
    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    // Role-based visibility constraint: developers must be a member of the project
    if (userRole === 'Developer') {
      const members = await ProjectModel.getMembers(id);
      const isMember = members.some(m => parseInt(m.id) === parseInt(userId));
      const isCreator = parseInt(project.created_by) === parseInt(userId);
      
      if (!isMember && !isCreator) {
        const error = new Error('Forbidden: You are not assigned to this project.');
        error.statusCode = 403;
        throw error;
      }
    }

    const members = await ProjectModel.getMembers(id);
    return {
      ...project,
      members
    };
  }

  // List projects based on role visibility, search, and status filters
  static async listProjects({ search = '', status = '', page = 1, limit = 10 }, userId, userRole) {
    const offset = (page - 1) * limit;

    // Developers only see projects they are assigned to
    const visibilityUserId = userRole === 'Developer' ? userId : null;

    const [projects, totalCount] = await Promise.all([
      ProjectModel.findFiltered({ search, status, limit, offset, userId: visibilityUserId }),
      ProjectModel.countFiltered({ search, status, userId: visibilityUserId })
    ]);

    const totalPages = Math.ceil(totalCount / limit);

    return {
      projects,
      pagination: {
        page,
        limit,
        totalCount,
        totalPages
      }
    };
  }

  // Update Project
  static async updateProject(id, updateData, actorId) {
    const project = await ProjectModel.findById(id);
    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    const updates = {};
    if (updateData.title !== undefined) updates.title = updateData.title;
    if (updateData.description !== undefined) updates.description = updateData.description;
    if (updateData.status !== undefined) updates.status = updateData.status;
    if (updateData.startDate !== undefined) updates.startDate = updateData.startDate;
    if (updateData.endDate !== undefined) updates.endDate = updateData.endDate;

    await ProjectModel.update(id, updates);

    await ActivityLogModel.log({
      userId: actorId,
      action: `Updated Project ID: ${id} (${updateData.title || project.title})`,
      module: 'Project Management',
      referenceId: id
    });

    return this.getProjectDetails(id, actorId, 'Admin');
  }

  // Assign a user as a member to a project
  static async assignMember(projectId, userId, actorId) {
    const [project, user] = await Promise.all([
      ProjectModel.findById(projectId),
      UserModel.findById(userId)
    ]);

    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const assigned = await ProjectModel.addMember(projectId, userId);
    if (assigned) {
      // Create notification for assigned developer
      await NotificationModel.create({
        userId: userId,
        title: 'Project Assigned',
        message: `You have been added as a member to the project: "${project.title}"`
      });

      // Log activity
      await ActivityLogModel.log({
        userId: actorId,
        action: `Assigned user ${user.email} to Project: ${project.title}`,
        module: 'Project Management',
        referenceId: projectId
      });
    }

    return true;
  }

  // Remove a member from a project
  static async removeMember(projectId, userId, actorId) {
    const [project, user] = await Promise.all([
      ProjectModel.findById(projectId),
      UserModel.findById(userId)
    ]);

    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    await ProjectModel.removeMember(projectId, userId);

    await ActivityLogModel.log({
      userId: actorId,
      action: `Removed user ${user ? user.email : userId} from Project: ${project.title}`,
      module: 'Project Management',
      referenceId: projectId
    });

    return true;
  }

  // Archive Project (Change status to Archived)
  static async archiveProject(id, actorId) {
    return this.updateProject(id, { status: 'Archived' }, actorId);
  }

  // Delete Project
  static async deleteProject(id, actorId) {
    const project = await ProjectModel.findById(id);
    if (!project) {
      const error = new Error('Project not found');
      error.statusCode = 404;
      throw error;
    }

    await ProjectModel.delete(id);

    await ActivityLogModel.log({
      userId: actorId,
      action: `Deleted Project: ${project.title} (ID: ${id})`,
      module: 'Project Management',
      referenceId: id
    });

    return true;
  }
}

module.exports = ProjectService;
