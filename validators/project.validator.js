// project.validator.js: Input validation for Project Management API
const { body, query, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(err => ({ field: err.path, message: err.msg }))
    });
  }
  next();
};

const createProjectValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Project title is required')
    .isLength({ max: 150 }).withMessage('Title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim(),
  body('status')
    .optional()
    .isIn(['Planning', 'Active', 'On Hold', 'Completed', 'Archived'])
    .withMessage('Invalid project status'),
  body('startDate')
    .optional({ checkFalsy: true })
    .isISO8601().withMessage('Start date must be a valid ISO8601 date'),
  body('endDate')
    .optional({ checkFalsy: true })
    .isISO8601().withMessage('End date must be a valid ISO8601 date'),
  validate
];

const updateProjectValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('Title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim(),
  body('status')
    .optional()
    .isIn(['Planning', 'Active', 'On Hold', 'Completed', 'Archived'])
    .withMessage('Invalid project status'),
  body('startDate')
    .optional({ checkFalsy: true })
    .isISO8601().withMessage('Start date must be a valid ISO8601 date'),
  body('endDate')
    .optional({ checkFalsy: true })
    .isISO8601().withMessage('End date must be a valid ISO8601 date'),
  validate
];

const assignMemberValidator = [
  body('userId')
    .notEmpty().withMessage('User ID is required')
    .isInt().withMessage('User ID must be an integer'),
  validate
];

const listProjectsValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer')
    .toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100')
    .toInt(),
  query('search')
    .optional()
    .trim(),
  query('status')
    .optional()
    .isIn(['Planning', 'Active', 'On Hold', 'Completed', 'Archived', ''])
    .withMessage('Invalid status filter'),
  validate
];

module.exports = {
  createProjectValidator,
  updateProjectValidator,
  assignMemberValidator,
  listProjectsValidator
};
