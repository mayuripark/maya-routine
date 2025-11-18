import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, Save, Book } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import axios from 'axios';

const Motivation = () => {
  const [quote, setQuote] = useState(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [journal, setJournal] = useState('');
  const [journalEntries, setJournalEntries] = useState([]);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const { getThemeColors } = useTheme();
  const colors = getThemeColors();

  useEffect(() => {
    fetchDailyQuote();
    loadJournalEntries();
  }, []);

  useEffect(() => {
    loadJournalForDate(selectedDate);
  }, [selectedDate]);

  const fetchDailyQuote = async () => {
    setLoadingQuote(true);
    try {
      // Try ZenQuotes API (free, no key required)
      const response = await axios.get('https://zenquotes.io/api/today');
      if (response.data && response.data[0]) {
        setQuote({
          text: response.data[0].q,
          author: response.data[0].a,
        });
      }
    } catch (error) {
      // Fallback to local quotes if API fails
      const fallbackQuotes = [
        { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
        { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill" },
        { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
        { text: "The future belongs to those who believe in the beauty of their dreams.", author: "Eleanor Roosevelt" },
        { text: "It does not matter how slowly you go as long as you do not stop.", author: "Confucius" },
      ];
      const randomQuote = fallbackQuotes[Math.floor(Math.random() * fallbackQuotes.length)];
      setQuote(randomQuote);
    } finally {
      setLoadingQuote(false);
    }
  };

  const loadJournalEntries = async () => {
    try {
      const response = await axios.get('/api/journal');
      setJournalEntries(response.data.entries);
    } catch (error) {
      const saved = localStorage.getItem('journalEntries');
      if (saved) {
        setJournalEntries(JSON.parse(saved));
      }
    }
  };

  const loadJournalForDate = (date) => {
    const entry = journalEntries.find(e => e.date === date);
    setJournal(entry ? entry.content : '');
  };

  const saveJournal = async () => {
    const entry = {
      date: selectedDate,
      content: journal,
      updatedAt: new Date().toISOString(),
    };

    const updatedEntries = journalEntries.filter(e => e.date !== selectedDate);
    if (journal.trim()) {
      updatedEntries.push(entry);
    }

    setJournalEntries(updatedEntries);
    localStorage.setItem('journalEntries', JSON.stringify(updatedEntries));
    toast.success('Journal saved!');

    try {
      await axios.post('/api/journal', entry);
    } catch (error) {
      console.error('Error saving to backend:', error);
    }
  };

  const getRecentEntries = () => {
    return journalEntries
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);
  };

  return (
    <div className={`min-h-screen ${colors.bg} py-8 px-4 sm:px-6 lg:px-8`}>
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Motivation</h1>
          <p className="text-gray-500">Daily inspiration and reflection</p>
        </motion.div>

        {/* Daily Quote */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`${colors.card} rounded-3xl shadow-xl p-8 mb-8 relative overflow-hidden`}
        >
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-purple-500 via-pink-500 to-red-500"></div>

          {loadingQuote ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          ) : quote ? (
            <div className="text-center">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <p className="text-2xl md:text-3xl font-medium mb-6 leading-relaxed">
                  "{quote.text}"
                </p>
                <p className="text-lg text-gray-500">— {quote.author}</p>
              </motion.div>
            </div>
          ) : null}

          <motion.button
            whileHover={{ scale: 1.05, rotate: 180 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchDailyQuote}
            className={`absolute top-6 right-6 p-3 ${colors.accentBg} text-white rounded-full hover:opacity-90 transition-opacity`}
          >
            <RefreshCw size={20} />
          </motion.button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Journal Editor */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`${colors.card} rounded-3xl shadow-xl p-6`}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold flex items-center space-x-2">
                  <Book size={24} />
                  <span>Daily Journal</span>
                </h2>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className={`px-4 py-2 ${colors.card} border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
                />
              </div>

              <textarea
                value={journal}
                onChange={(e) => setJournal(e.target.value)}
                placeholder="How was your day? What are you grateful for? What did you learn?"
                className={`w-full h-96 px-4 py-3 ${colors.card} border border-gray-300 dark:border-gray-600 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none`}
              />

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={saveJournal}
                className={`mt-4 w-full ${colors.accentBg} text-white py-3 rounded-2xl font-medium flex items-center justify-center space-x-2 hover:opacity-90 transition-opacity`}
              >
                <Save size={20} />
                <span>Save Journal Entry</span>
              </motion.button>

              <p className="text-xs text-gray-500 mt-3 text-center">
                Auto-saves to localStorage and syncs with backend
              </p>
            </motion.div>
          </div>

          {/* Recent Entries */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`${colors.card} rounded-3xl shadow-xl p-6`}
            >
              <h2 className="text-xl font-bold mb-4">Recent Entries</h2>

              <div className="space-y-3">
                {getRecentEntries().map((entry, index) => (
                  <motion.button
                    key={entry.date}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => setSelectedDate(entry.date)}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all ${
                      selectedDate === entry.date
                        ? `${colors.accentBg} text-white border-transparent`
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                    }`}
                  >
                    <p className="font-medium mb-1">
                      {format(new Date(entry.date), 'MMMM d, yyyy')}
                    </p>
                    <p className={`text-sm line-clamp-2 ${
                      selectedDate === entry.date
                        ? 'text-white/90'
                        : 'text-gray-500'
                    }`}>
                      {entry.content}
                    </p>
                  </motion.button>
                ))}

                {getRecentEntries().length === 0 && (
                  <div className="text-center py-8">
                    <Book size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-3" />
                    <p className="text-gray-500">No entries yet</p>
                    <p className="text-sm text-gray-400 mt-1">Start writing to see your history</p>
                  </div>
                )}
              </div>

              {/* Stats */}
              {journalEntries.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold">{journalEntries.length}</p>
                      <p className="text-xs text-gray-500">Total Entries</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">
                        {Math.round(journalEntries.reduce((acc, e) => acc + e.content.length, 0) / journalEntries.length)}
                      </p>
                      <p className="text-xs text-gray-500">Avg. Length</p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Motivation;
