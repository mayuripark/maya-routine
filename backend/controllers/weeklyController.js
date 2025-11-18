const WeeklyTask = require('../models/WeeklyTask');

// @desc    Get all weekly tasks
// @route   GET /api/weekly
// @access  Private
const getWeeklyTasks = async (req, res) => {
  try {
    const tasks = await WeeklyTask.find({ user: req.user.id }).sort({ day: 1, order: 1 });

    // Organize by day
    const organized = {
      Monday: [],
      Tuesday: [],
      Wednesday: [],
      Thursday: [],
      Friday: [],
      Saturday: [],
      Sunday: [],
    };

    tasks.forEach(task => {
      organized[task.day].push({
        id: task._id,
        title: task.title,
        completed: task.completed,
        order: task.order,
      });
    });

    res.json({ tasks: organized });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new weekly task
// @route   POST /api/weekly
// @access  Private
const createWeeklyTask = async (req, res) => {
  try {
    const { day, title, completed, order } = req.body.task || req.body;

    const task = await WeeklyTask.create({
      user: req.user.id,
      day,
      title,
      completed: completed || false,
      order: order || 0,
    });

    res.status(201).json({ task });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update weekly task
// @route   PUT /api/weekly/:id
// @access  Private
const updateWeeklyTask = async (req, res) => {
  try {
    const task = await WeeklyTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check user ownership
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const updatedTask = await WeeklyTask.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({ task: updatedTask });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete weekly task
// @route   DELETE /api/weekly/:id
// @access  Private
const deleteWeeklyTask = async (req, res) => {
  try {
    const task = await WeeklyTask.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Check user ownership
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await task.deleteOne();

    res.json({ message: 'Task removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getWeeklyTasks,
  createWeeklyTask,
  updateWeeklyTask,
  deleteWeeklyTask,
};
