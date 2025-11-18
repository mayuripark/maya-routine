import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit2, Check } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import toast from 'react-hot-toast';
import axios from 'axios';

const TIME_SLOTS = ['morning', 'afternoon', 'evening', 'night'];

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState({ title: '', timeSlot: 'morning', category: 'Personal' });
  const [isAddingTask, setIsAddingTask] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const { getThemeColors } = useTheme();
  const colors = getThemeColors();

  useEffect(() => {
    loadTasks();
  }, []);

  useEffect(() => {
    // Auto-save to localStorage
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  const loadTasks = async () => {
    try {
      // Try to load from backend first
      const response = await axios.get('/api/tasks');
      setTasks(response.data.tasks);
    } catch (error) {
      // Fallback to localStorage
      const savedTasks = localStorage.getItem('tasks');
      if (savedTasks) {
        setTasks(JSON.parse(savedTasks));
      }
    }
  };

  const addTask = async () => {
    if (!newTask.title.trim()) {
      toast.error('Please enter a task title');
      return;
    }

    const task = {
      id: Date.now(),
      ...newTask,
      completed: false,
      createdAt: new Date().toISOString(),
    };

    setTasks([...tasks, task]);
    setNewTask({ title: '', timeSlot: 'morning', category: 'Personal' });
    setIsAddingTask(false);
    toast.success('Task added!');

    // Save to backend
    try {
      await axios.post('/api/tasks', task);
    } catch (error) {
      console.error('Error saving to backend:', error);
    }
  };

  const deleteTask = async (id) => {
    setTasks(tasks.filter(task => task.id !== id));
    toast.success('Task deleted');

    try {
      await axios.delete(`/api/tasks/${id}`);
    } catch (error) {
      console.error('Error deleting from backend:', error);
    }
  };

  const toggleTask = async (id) => {
    const updatedTasks = tasks.map(task =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);

    try {
      const task = updatedTasks.find(t => t.id === id);
      await axios.put(`/api/tasks/${id}`, task);
    } catch (error) {
      console.error('Error updating backend:', error);
    }
  };

  const updateTask = async (id, updatedData) => {
    const updatedTasks = tasks.map(task =>
      task.id === id ? { ...task, ...updatedData } : task
    );
    setTasks(updatedTasks);
    setEditingTask(null);
    toast.success('Task updated!');

    try {
      await axios.put(`/api/tasks/${id}`, updatedTasks.find(t => t.id === id));
    } catch (error) {
      console.error('Error updating backend:', error);
    }
  };

  const getProgress = () => {
    if (tasks.length === 0) return 0;
    const completed = tasks.filter(task => task.completed).length;
    return Math.round((completed / tasks.length) * 100);
  };

  const getTasksByTimeSlot = (timeSlot) => {
    return tasks.filter(task => task.timeSlot === timeSlot);
  };

  return (
    <div className={`min-h-screen ${colors.bg} py-8 px-4 sm:px-6 lg:px-8`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Daily Routine</h1>
          <p className="text-gray-500">Plan your day, track your progress</p>
        </motion.div>

        {/* Progress Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`${colors.card} rounded-3xl shadow-xl p-6 mb-8`}
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xl font-semibold">Today's Progress</h3>
            <span className="text-2xl font-bold">{getProgress()}%</span>
          </div>
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${getProgress()}%` }}
              transition={{ duration: 0.5 }}
              className={`h-full ${colors.accentBg} rounded-full`}
            />
          </div>
          <div className="mt-4 flex justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>{tasks.filter(t => t.completed).length} completed</span>
            <span>{tasks.length} total tasks</span>
          </div>
        </motion.div>

        {/* Add Task Button */}
        {!isAddingTask && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setIsAddingTask(true)}
            className={`${colors.accentBg} text-white px-6 py-3 rounded-2xl flex items-center space-x-2 mb-6 hover:opacity-90 transition-opacity`}
          >
            <Plus size={20} />
            <span className="font-medium">Add New Task</span>
          </motion.button>
        )}

        {/* Add Task Form */}
        <AnimatePresence>
          {isAddingTask && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`${colors.card} rounded-3xl shadow-xl p-6 mb-6`}
            >
              <h3 className="text-lg font-semibold mb-4">New Task</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Task title..."
                  className={`w-full px-4 py-3 ${colors.card} border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  autoFocus
                />
                <div className="grid grid-cols-2 gap-4">
                  <select
                    value={newTask.timeSlot}
                    onChange={(e) => setNewTask({ ...newTask, timeSlot: e.target.value })}
                    className={`px-4 py-3 ${colors.card} border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  >
                    {TIME_SLOTS.map(slot => (
                      <option key={slot} value={slot}>
                        {slot.charAt(0).toUpperCase() + slot.slice(1)}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newTask.category}
                    onChange={(e) => setNewTask({ ...newTask, category: e.target.value })}
                    placeholder="Category"
                    className={`px-4 py-3 ${colors.card} border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
                  />
                </div>
                <div className="flex space-x-3">
                  <button
                    onClick={addTask}
                    className={`flex-1 ${colors.accentBg} text-white py-3 rounded-xl font-medium hover:opacity-90 transition-opacity`}
                  >
                    Add Task
                  </button>
                  <button
                    onClick={() => setIsAddingTask(false)}
                    className={`flex-1 ${colors.card} border border-gray-300 dark:border-gray-600 py-3 rounded-xl font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors`}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Time Slots */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {TIME_SLOTS.map((slot, index) => (
            <motion.div
              key={slot}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className={`${colors.card} rounded-3xl shadow-xl p-6`}
            >
              <h3 className="text-xl font-semibold mb-4 capitalize flex items-center">
                {slot}
                <span className="ml-2 text-sm text-gray-500">
                  ({getTasksByTimeSlot(slot).length})
                </span>
              </h3>

              <div className="space-y-3">
                <AnimatePresence>
                  {getTasksByTimeSlot(slot).map((task) => (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className={`p-4 rounded-2xl border-2 ${
                        task.completed
                          ? 'border-green-500 bg-green-50 dark:bg-green-900/20'
                          : 'border-gray-200 dark:border-gray-700'
                      }`}
                    >
                      {editingTask === task.id ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            defaultValue={task.title}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                updateTask(task.id, { title: e.target.value });
                              }
                            }}
                            className={`w-full px-3 py-2 ${colors.card} border border-gray-300 dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500`}
                          />
                          <button
                            onClick={() => setEditingTask(null)}
                            className="text-sm text-gray-500 hover:text-gray-700"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3 flex-1">
                            <button
                              onClick={() => toggleTask(task.id)}
                              className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-colors ${
                                task.completed
                                  ? 'bg-green-500 border-green-500'
                                  : 'border-gray-300 dark:border-gray-600'
                              }`}
                            >
                              {task.completed && <Check size={16} className="text-white" />}
                            </button>
                            <div className="flex-1">
                              <p className={`font-medium ${task.completed ? 'line-through text-gray-500' : ''}`}>
                                {task.title}
                              </p>
                              <span className="text-xs text-gray-500">{task.category}</span>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => setEditingTask(task.id)}
                              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              onClick={() => deleteTask(task.id)}
                              className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-lg transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </AnimatePresence>

                {getTasksByTimeSlot(slot).length === 0 && (
                  <p className="text-center text-gray-400 py-8">No tasks yet</p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
