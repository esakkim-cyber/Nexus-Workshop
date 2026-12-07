const express = require('express');
const { body } = require('express-validator');
const { assistant, taskSuggestions } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

// Every AI endpoint requires an authenticated user.
router.use(protect);

const assistantValidation = [
  body('message').trim().isLength({ min: 1, max: 2000 }).withMessage('A message is required'),
  body('history').optional({ nullable: true }).isArray().withMessage('History must be an array'),
];

const suggestionValidation = [
  body('title').trim().isLength({ min: 1, max: 140 }).withMessage('A task title is required'),
  body('description').optional({ nullable: true }).isLength({ max: 4000 }),
];

router.post('/assistant', assistantValidation, validate, assistant);
router.post('/task-suggestions', suggestionValidation, validate, taskSuggestions);

module.exports = router;
