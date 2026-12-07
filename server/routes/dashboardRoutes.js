const express = require('express');
const {
  getStats,
  getTaskStatus,
  getTaskPriority,
  getRecentTasks,
  getCompletionTrend,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/stats', getStats);
router.get('/task-status', getTaskStatus);
router.get('/task-priority', getTaskPriority);
router.get('/recent-tasks', getRecentTasks);
router.get('/completion-trend', getCompletionTrend);

module.exports = router;
