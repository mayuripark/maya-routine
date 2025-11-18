const express = require('express');
const router = express.Router();
const {
  getWeeklyTasks,
  createWeeklyTask,
  updateWeeklyTask,
  deleteWeeklyTask,
} = require('../controllers/weeklyController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getWeeklyTasks).post(protect, createWeeklyTask);
router.route('/:id').put(protect, updateWeeklyTask).delete(protect, deleteWeeklyTask);

module.exports = router;
