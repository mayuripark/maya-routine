const mongoose = require('mongoose');

const journalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String, // YYYY-MM-DD format
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Please add content'],
    },
  },
  {
    timestamps: true,
  }
);

// Ensure one entry per user per date
journalSchema.index({ user: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Journal', journalSchema);
