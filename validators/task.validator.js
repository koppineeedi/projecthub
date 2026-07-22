// task.validator.js: Input validation for Task Management API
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

const createTaskValidator = [
  body('projectId')
    .notEmpty().withMessage('Project ID is required')
    .isInt().withMessage('Project ID must be an integer'),
  body('title')
    .trim()
    .notEmpty().withMessage('Task title is required')
    .isLength({ max: 150 }).withMessage('Title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim(),
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High', 'Critical']).withMessage('Invalid priority value'),
  body('status')
    .optional()
    .isIn(['Todo', 'In Progress', 'Testing', 'Done']).withMessage('Invalid status value'),
  body('assignedTo')
    .optional({ checkFalsy: true })
    .isInt().withMessage('Assigned user ID must be an integer'),
  body('dueDate')
    .optional({ checkFalsy: true })
    .isISO8601().withMessage('Due date must be a valid ISO8601 date'),
  validate
];

const updateTaskValidator = [
  body('title')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('Title cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim(),
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High', 'Critical']).withMessage('Invalid priority value'),
  body('status')
    .optional()
    .isIn(['Todo', 'In Progress', 'Testing', 'Done']).withMessage('Invalid status value'),
  body('assignedTo')
    .optional({ nullable: true })
    .custom((value) => {
      if (value === null || Number.isInteger(value)) return true;
      throw new Error('Assigned user ID must be an integer or null');
    }),
  body('dueDate')
    .optional({ nullable: true })
    .custom((value) => {
      if (value === null || /^\d{4}-\d{2}-\d{2}$/.test(value)) return true;
      throw new Error('Due date must be YYYY-MM-DD or null');
    }),
  validate
];

const listTasksValidator = [
  query('projectId')
    .optional()
    .isInt().withMessage('Project ID must be an integer')
    .toInt(),
  query('status')
    .optional()
    .isIn(['Todo', 'In Progress', 'Testing', 'Done', '']).withMessage('Invalid status value'),
  query('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High', 'Critical', '']).withMessage('Invalid priority value'),
  query('assignedTo')
    .optional()
    .isInt().withMessage('Assigned to must be an integer')
    .toInt(),
  query('search')
    .optional()
    .trim(),
  query('page')
    .optional()
    .isInt({ min: 1 }).toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).toInt(),
  query('sortBy')
    .optional()
    .isIn(['created_at', 'due_date', 'priority', 'status']),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc', 'ASC', 'DESC']),
  validate
];

module.exports = {
  createTaskValidator,
  updateTaskValidator,
  listTasksValidator
};
