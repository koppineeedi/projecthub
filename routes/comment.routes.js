// comment.routes.js: Routes for Comments API
const express = require('express');
const router = express.Router();
const CommentController = require('../controllers/comment.controller');
const { protect } = require('../middleware/auth.middleware');
const { createCommentValidator, updateCommentValidator } = require('../validators/comment.validator');

// Secure all comment routes
router.use(protect);

// POST /comments
router.post('/', createCommentValidator, CommentController.create);

// GET /comments/:taskId
router.get('/:taskId', CommentController.getByTaskId);

// PUT /comments/:id
router.put('/:id', updateCommentValidator, CommentController.update);

// DELETE /comments/:id
router.delete('/:id', CommentController.delete);

module.exports = router;
