// user.controller.js: Controller for User management endpoints
const UserService = require('../services/user.service');
const UserModel = require('../models/user.model');

class UserController {
  // GET /users (Search & Paginated)
  static async list(req, res, next) {
    try {
      const { search = '', page = 1, limit = 10 } = req.query;
      const result = await UserService.listUsers({
        search,
        page: parseInt(page),
        limit: parseInt(limit)
      });
      res.status(200).json({
        success: true,
        data: result.users,
        pagination: result.pagination
      });
    } catch (error) {
      next(error);
    }
  }

  // GET /users/:id
  static async getById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await UserModel.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found'
        });
      }
      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  // POST /users (Admin Only)
  static async create(req, res, next) {
    try {
      const { fullName, email, password, roleId, profileImage } = req.body;
      const newUser = await UserService.createUser(
        { fullName, email, password, roleId, profileImage },
        req.user.id
      );
      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: newUser
      });
    } catch (error) {
      next(error);
    }
  }

  // PUT /users/:id
  static async update(req, res, next) {
    try {
      const { id } = req.params;
      const { fullName, email, password, roleId, profileImage } = req.body;

      // Access Control: Admins can update anyone. Managers can update Developer profiles. Users can update their own.
      const actorRole = req.user.role;
      const isSelf = parseInt(req.user.id) === parseInt(id);

      if (!isSelf && actorRole !== 'Admin' && actorRole !== 'Manager') {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Insufficient privileges to update this user.'
        });
      }

      // If user tries to change roleId, only Admin can approve role upgrades
      if (roleId && roleId !== req.user.role_id && actorRole !== 'Admin') {
        return res.status(403).json({
          success: false,
          message: 'Forbidden: Only Admins can modify account roles.'
        });
      }

      const updatedUser = await UserService.updateUser(
        id,
        { fullName, email, password, roleId, profileImage },
        req.user.id
      );

      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: updatedUser
      });
    } catch (error) {
      next(error);
    }
  }

  // DELETE /users/:id (Admin Only)
  static async delete(req, res, next) {
    try {
      const { id } = req.params;
      await UserService.deleteUser(id, req.user.id);
      res.status(200).json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;
