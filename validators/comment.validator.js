// comment.validator.js: Input validation for comments
const { body, param, validationResult } = require('express-validator');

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

const createCommentValidator = [
  body('taskId')
    .notEmpty().withMessage('Task ID is required')
    .isInt().withMessage('Task ID must be an integer')
    .toInt(),
  body('comment')
    .trim()
    .notEmpty().withMessage('Comment text is required')
    .isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters'),
  validate
];

const updateCommentValidator = [
  body('comment')
    .trim()
    .notEmpty().withMessage('Comment text is required')
    .isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters'),
  validate
];

module.exports = {
  createCommentValidator,
  updateCommentValidator
};
