const express = require('express');
const { body } = require('express-validator');
const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  uploadAttachment,
  deleteAttachment,
} = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadDocument } = require('../middleware/upload');
const { TASK_STATUS, TASK_PRIORITY } = require('../models/Task');
const { ROLES } = require('../models/User');

const router = express.Router();

// Every task endpoint requires an authenticated user.
router.use(protect);

const createValidation = [
  body('title')
    .trim()
    .isLength({ min: 1, max: 140 })
    .withMessage('Title is required and must be at most 140 characters'),
  body('description')
    .optional({ nullable: true })
    .isLength({ max: 4000 })
    .withMessage('Description cannot exceed 4000 characters'),
  body('status').optional().isIn(TASK_STATUS).withMessage('Invalid task status'),
  body('priority').optional().isIn(TASK_PRIORITY).withMessage('Invalid task priority'),
  body('assignedTo').optional({ nullable: true }).isMongoId().withMessage('Invalid assignee id'),
  body('startDate').optional({ nullable: true }).isISO8601().withMessage('Invalid start date'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Invalid due date'),
];

const updateValidation = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 140 })
    .withMessage('Title must be at most 140 characters'),
  body('description')
    .optional({ nullable: true })
    .isLength({ max: 4000 })
    .withMessage('Description cannot exceed 4000 characters'),
  body('status').optional().isIn(TASK_STATUS).withMessage('Invalid task status'),
  body('priority').optional().isIn(TASK_PRIORITY).withMessage('Invalid task priority'),
  body('assignedTo').optional({ nullable: true }).isMongoId().withMessage('Invalid assignee id'),
  body('startDate').optional({ nullable: true }).isISO8601().withMessage('Invalid start date'),
  body('dueDate').optional({ nullable: true }).isISO8601().withMessage('Invalid due date'),
];

router
  .route('/')
  .get(getTasks)
  .post(authorize(ROLES.ADMIN), createValidation, validate, createTask);

router
  .route('/:id')
  .get(getTaskById)
  .put(updateValidation, validate, updateTask)
  .delete(authorize(ROLES.ADMIN), deleteTask);

// Task attachments (permissions enforced in the controller).
router
  .route('/:id/attachments')
  .post(uploadDocument, uploadAttachment);

router.delete('/:id/attachments/:attachmentId', deleteAttachment);

module.exports = router;
