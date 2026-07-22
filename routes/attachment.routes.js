// attachment.routes.js: Routes for Task Attachments API
const express = require('express');
const router = express.Router();
const AttachmentController = require('../controllers/attachment.controller');
const { protect } = require('../middleware/auth.middleware');
const upload = require('../middleware/file.middleware');

// Protect all attachment endpoints
router.use(protect);

// POST /attachments/upload (Uses multer single file upload middleware)
router.post('/upload', upload.single('file'), AttachmentController.upload);

// GET /attachments/:taskId
router.get('/:taskId', AttachmentController.getByTaskId);

// DELETE /attachments/:id
router.delete('/:id', AttachmentController.delete);

module.exports = router;
