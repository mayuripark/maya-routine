const Journal = require('../models/Journal');

// @desc    Get all journal entries
// @route   GET /api/journal
// @access  Private
const getJournalEntries = async (req, res) => {
  try {
    const entries = await Journal.find({ user: req.user.id }).sort({ date: -1 });
    res.json({ entries });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get journal entry by date
// @route   GET /api/journal/:date
// @access  Private
const getJournalByDate = async (req, res) => {
  try {
    const entry = await Journal.findOne({
      user: req.user.id,
      date: req.params.date,
    });

    if (!entry) {
      return res.status(404).json({ message: 'No entry for this date' });
    }

    res.json({ entry });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create or update journal entry
// @route   POST /api/journal
// @access  Private
const createOrUpdateJournal = async (req, res) => {
  try {
    const { date, content } = req.body;

    // Check if entry exists for this date
    let entry = await Journal.findOne({
      user: req.user.id,
      date,
    });

    if (entry) {
      // Update existing entry
      entry.content = content;
      await entry.save();
    } else {
      // Create new entry
      entry = await Journal.create({
        user: req.user.id,
        date,
        content,
      });
    }

    res.json({ entry });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete journal entry
// @route   DELETE /api/journal/:id
// @access  Private
const deleteJournal = async (req, res) => {
  try {
    const entry = await Journal.findById(req.params.id);

    if (!entry) {
      return res.status(404).json({ message: 'Entry not found' });
    }

    // Check user ownership
    if (entry.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await entry.deleteOne();

    res.json({ message: 'Entry removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getJournalEntries,
  getJournalByDate,
  createOrUpdateJournal,
  deleteJournal,
};
