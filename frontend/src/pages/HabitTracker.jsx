import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit2, TrendingUp, Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { format, subDays, startOfYear, eachDayOfInterval, isSameDay } from 'date-fns';
import toast from 'react-hot-toast';
import axios from 'axios';

const HabitTracker = () => {
  const [habits, setHabits] = useState([]);
  const [newHabit, setNewHabit] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingHabit, setEditingHabit] = useState(null);

  const { getThemeColors } = useTheme();
  const colors = getThemeColors();

  useEffect(() => {
    loadHabits();
  }, []);

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits));
  }, [habits]);

  const loadHabits = async () => {
    try {
      const response = await axios.get('/api/habits');
      setHabits(response.data.habits);
    } catch (error) {
      const saved = localStorage.getItem('habits');
      if (saved) {
        setHabits(JSON.parse(saved));
      }
    }
  };

  const addHabit = async () => {
    if (!newHabit.trim()) {
      toast.error('Please enter a habit name');
      return;
    }

    const habit = {
      id: Date.now(),
      name: newHabit,
      completedDates: [],
      createdAt: new Date().toISOString(),
    };

    setHabits([...habits, habit]);
    setNewHabit('');
    setIsAdding(false);
    toast.success('Habit added!');

    try {
      await axios.post('/api/habits', habit);
    } catch (error) {
      console.error('Error saving to backend:', error);
    }
  };

  const deleteHabit = async (id) => {
    setHabits(habits.filter(habit => habit.id !== id));
    toast.success('Habit deleted');

    try {
      await axios.delete(`/api/habits/${id}`);
    } catch (error) {
      console.error('Error deleting from backend:', error);
    }
  };

  const toggleHabitForDate = (habitId, date) => {
    const updatedHabits = habits.map(habit => {
      if (habit.id !== habitId) return habit;

      const dateStr = format(date, 'yyyy-MM-dd');
      const completedDates = habit.completedDates || [];
      const isCompleted = completedDates.includes(dateStr);

      return {
        ...habit,
        completedDates: isCompleted
          ? completedDates.filter(d => d !== dateStr)
          : [...completedDates, dateStr],
      };
    });

    setHabits(updatedHabits);

    try {
      const habit = updatedHabits.find(h => h.id === habitId);
      axios.put(`/api/habits/${habitId}`, habit);
    } catch (error) {
      console.error('Error updating backend:', error);
    }
  };

  const getCurrentStreak = (habit) => {
    if (!habit.completedDates || habit.completedDates.length === 0) return 0;

    const sortedDates = habit.completedDates
      .map(d => new Date(d))
      .sort((a, b) => b - a);

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < sortedDates.length; i++) {
      const checkDate = subDays(today, streak);
      const completedDate = sortedDates[i];
      completedDate.setHours(0, 0, 0, 0);

      if (isSameDay(completedDate, checkDate)) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  };

  const getLast90Days = () => {
    const end = new Date();
    const start = subDays(end, 89);
    return eachDayOfInterval({ start, end });
  };

  const isDateCompleted = (habit, date) => {
    if (!habit.completedDates) return false;
    const dateStr = format(date, 'yyyy-MM-dd');
    return habit.completedDates.includes(dateStr);
  };

  const getIntensityColor = (count) => {
    if (count === 0) return 'bg-gray-100 dark:bg-gray-800';
    if (count === 1) return 'bg-green-200 dark:bg-green-900';
    if (count === 2) return 'bg-green-400 dark:bg-green-700';
    return 'bg-green-600 dark:bg-green-500';
  };

  const updateHabitName = async (id, newName) => {
    const updatedHabits = habits.map(habit =>
      habit.id === id ? { ...habit, name: newName } : habit
    );
    setHabits(updatedHabits);
    setEditingHabit(null);
    toast.success('Habit updated!');

    try {
      await axios.put(`/api/habits/${id}`, updatedHabits.find(h => h.id === id));
    } catch (error) {
      console.error('Error updating backend:', error);
    }
  };

  return (
    <div className={`min-h-screen ${colors.bg} py-8 px-4 sm:px-6 lg:px-8`}>
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Habit Tracker</h1>
          <p className="text-gray-500">Build lasting habits with streak tracking</p>
        </motion.div>

        {!isAdding && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsAdding(true)}
            className={`${colors.accentBg} text-white px-6 py-3 rounded-2xl flex items-center space-x-2 mb-6 hover:opacity-90 transition-opacity`}
          >
            <Plus size={20} />
            <span className="font-medium">Add New Habit</span>
          </motion.button>
        )}

        <AnimatePresence>
          {isAdding && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`${colors.card} rounded-3xl shadow-xl p-6 mb-6`}
            >
              <h3 className="text-lg font-semibold mb-4">New Habit</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  value={newHabit}
                  onChange={(e) => setNewHabit(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') addHabit();
                    if (e.key === 'Escape') setIsAdding(false);
                  }}
                  placeholder="Habit name (e.g., Exercise, Read, Meditate)..."
                  className={`w-full px-4 py-3 ${colors.card} border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  autoFocus
                />
                <div className="flex space-x-3">
                  <button
                    onClick={addHabit}
                    className={`flex-1 ${colors.accentBg} text-white py-3 rounded-xl font-medium hover:opacity-90 transition-opacity`}
                  >
                    Add Habit
                  </button>
                  <button
                    onClick={() => setIsAdding(false)}
                    className={`flex-1 ${colors.card} border border-gray-300 dark:border-gray-600 py-3 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors`}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="space-y-6">
          {habits.map((habit, index) => {
            const streak = getCurrentStreak(habit);
            const last90Days = getLast90Days();

            return (
              <motion.div
                key={habit.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`${colors.card} rounded-3xl shadow-xl p-6`}
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex-1">
                    {editingHabit === habit.id ? (
                      <input
                        type="text"
                        defaultValue={habit.name}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            updateHabitName(habit.id, e.target.value);
                          }
                          if (e.key === 'Escape') setEditingHabit(null);
                        }}
                        className={`text-2xl font-bold px-3 py-2 ${colors.card} border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                        autoFocus
                      />
                    ) : (
                      <h3 className="text-2xl font-bold">{habit.name}</h3>
                    )}
                  </div>

                  <div className="flex items-center space-x-4">
                    <div className="text-center">
                      <div className={`flex items-center space-x-2 ${colors.accentBg} text-white px-4 py-2 rounded-xl`}>
                        <TrendingUp size={20} />
                        <span className="text-2xl font-bold">{streak}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">day streak</p>
                    </div>

                    <button
                      onClick={() => setEditingHabit(habit.id)}
                      className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>

                    <button
                      onClick={() => deleteHabit(habit.id)}
                      className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>

                {/* Today's Check-in */}
                <div className="mb-6">
                  <button
                    onClick={() => toggleHabitForDate(habit.id, new Date())}
                    className={`w-full py-4 rounded-2xl font-medium flex items-center justify-center space-x-2 transition-all ${
                      isDateCompleted(habit, new Date())
                        ? 'bg-green-500 text-white'
                        : `border-2 border-dashed border-gray-300 dark:border-gray-600 ${colors.text} hover:border-green-500`
                    }`}
                  >
                    <Check size={20} />
                    <span>
                      {isDateCompleted(habit, new Date())
                        ? 'Completed Today!'
                        : 'Mark Today as Complete'}
                    </span>
                  </button>
                </div>

                {/* Calendar Heatmap */}
                <div>
                  <h4 className="text-sm font-medium text-gray-500 mb-3">Last 90 Days</h4>
                  <div className="grid grid-cols-10 sm:grid-cols-15 md:grid-cols-18 lg:grid-cols-30 gap-1">
                    {last90Days.map((date, idx) => {
                      const isCompleted = isDateCompleted(habit, date);
                      const dateStr = format(date, 'MMM d');

                      return (
                        <motion.button
                          key={idx}
                          whileHover={{ scale: 1.2 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => toggleHabitForDate(habit.id, date)}
                          className={`aspect-square rounded-lg ${
                            isCompleted
                              ? 'bg-green-500'
                              : 'bg-gray-100 dark:bg-gray-800'
                          } transition-colors relative group`}
                          title={dateStr}
                        >
                          <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-10">
                            <div className={`${colors.card} shadow-lg rounded-lg px-3 py-2 text-xs whitespace-nowrap border border-gray-200 dark:border-gray-700`}>
                              {dateStr}
                              {isCompleted && <div className="text-green-500">✓ Completed</div>}
                            </div>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-end space-x-2 mt-3 text-xs text-gray-500">
                    <span>Less</span>
                    <div className="w-3 h-3 rounded bg-gray-100 dark:bg-gray-800"></div>
                    <div className="w-3 h-3 rounded bg-green-200 dark:bg-green-900"></div>
                    <div className="w-3 h-3 rounded bg-green-400 dark:bg-green-700"></div>
                    <div className="w-3 h-3 rounded bg-green-600 dark:bg-green-500"></div>
                    <span>More</span>
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                  <div className="text-center">
                    <p className="text-2xl font-bold">{habit.completedDates?.length || 0}</p>
                    <p className="text-xs text-gray-500">Total</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">{streak}</p>
                    <p className="text-xs text-gray-500">Current Streak</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold">
                      {habit.completedDates?.length
                        ? Math.round((habit.completedDates.length / 90) * 100)
                        : 0}%
                    </p>
                    <p className="text-xs text-gray-500">90-Day Rate</p>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {habits.length === 0 && !isAdding && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-16"
            >
              <TrendingUp size={64} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
              <p className="text-xl text-gray-500">No habits yet</p>
              <p className="text-gray-400 mt-2">Start tracking your habits to build consistency</p>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HabitTracker;
