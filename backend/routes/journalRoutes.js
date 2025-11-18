const express = require('express');
const router = express.Router();
const {
  getJournalEntries,
  getJournalByDate,
  createOrUpdateJournal,
  deleteJournal,
} = require('../controllers/journalController');
const { protect } = require('../middleware/auth');

router.route('/').get(protect, getJournalEntries).post(protect, createOrUpdateJournal);
router.route('/:date').get(protect, getJournalByDate);
router.route('/:id').delete(protect, deleteJournal);

module.exports = router;
