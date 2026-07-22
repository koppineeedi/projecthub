// project.controller.js: Controller to handle Project endpoints
const ProjectService = require('../services/project.service');

class ProjectController {
  // GET /projects (Paginated, Searchable, Filterable)
  static async list(req, res, next) {
    try {
      const { search = '', status = '', page = 1, limit = 10 } = req.query;
      const result = await ProjectService.listProjects(
        { search, status, page: parseInt(page), limit: parseInt(limit) },
        req.user.id,
        req.user.role
      );
      res.status(200).json({
        success: true,
        data: result.projects,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /projects/:id
  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const projectDetails = await ProjectService.getProjectDetails(
        id,
        req.user.id,
        req.user.role
      );
      res.status(200).json({
        success: true,
        data: projectDetails
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /projects (Admin and Manager only)
  static async create(req, res, next) {
    try {
      const { title, description, status, startDate, endDate } = req.body;
      const newProject = await ProjectService.createProject(
        { title, description, status, startDate, endDate },
        req.user.id
      );
      res.status(201).json({
        success: true,
        message: 'Project created successfully',
        data: newProject
      });
    } catch (error) {
      next(error);
    }
  }

  // PUT /projects/:id (Admin and Manager only)
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const { title, description, status, startDate, endDate } = req.body;
      const updatedProject = await ProjectService.updateProject(
        id,
        { title, description, status, startDate, endDate },
        req.user.id
      );
      res.status(200).json({
        success: true,
        message: 'Project updated successfully',
        data: updatedProject
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /projects/:id (Admin and Manager only)
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      await ProjectService.deleteProject(id, req.user.id);
      res.status(200).json({
        success: true,
        message: 'Project deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /projects/:id/members (Admin and Manager only)
  static async assignMember(req, res, next) {
    try {
      const { id } = req.params;
      const { userId } = req.body;
      await ProjectService.assignMember(id, userId, req.user.id);
      res.status(200).json({
        success: true,
        message: 'Member assigned to project successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /projects/:id/members/:userId (Admin and Manager only)
  static async removeMember(req, res, next) {
    try {
      const { id, userId } = req.params;
      await ProjectService.removeMember(id, userId, req.user.id);
      res.status(200).json({
        success: true,
        message: 'Member removed from project successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  // PUT /projects/:id/archive (Admin and Manager only)
  static async archive(req, res, next) {
    try {
      const { id } = req.params;
      const archivedProject = await ProjectService.archiveProject(id, req.user.id);
      res.status(200).json({
        success: true,
        message: 'Project archived successfully',
        data: archivedProject
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = ProjectController;
