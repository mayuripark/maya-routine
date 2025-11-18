import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sun,
  Moon,
  Droplet,
  Heart,
  User,
  Bell,
  Trash2,
  Save,
  AlertTriangle
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Settings = () => {
  const { theme, changeTheme, getThemeColors } = useTheme();
  const { user } = useAuth();
  const colors = getThemeColors();

  const [categories, setCategories] = useState(() => {
    const saved = localStorage.getItem('categories');
    return saved ? JSON.parse(saved) : ['Personal', 'Work', 'Health', 'Learning'];
  });
  const [newCategory, setNewCategory] = useState('');
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const [notificationSettings, setNotificationSettings] = useState(() => {
    const saved = localStorage.getItem('notificationSettings');
    return saved ? JSON.parse(saved) : {
      enabled: false,
      sound: true,
      taskReminders: true,
      habitReminders: true,
    };
  });

  const themes = [
    { name: 'light', icon: Sun, label: 'Light', color: 'bg-white' },
    { name: 'dark', icon: Moon, label: 'Dark', color: 'bg-gray-800' },
    { name: 'blue', icon: Droplet, label: 'Blue', color: 'bg-blue-400' },
    { name: 'pink', icon: Heart, label: 'Pink', color: 'bg-pink-400' },
  ];

  const addCategory = () => {
    if (!newCategory.trim()) {
      toast.error('Please enter a category name');
      return;
    }

    if (categories.includes(newCategory)) {
      toast.error('Category already exists');
      return;
    }

    const updated = [...categories, newCategory];
    setCategories(updated);
    localStorage.setItem('categories', JSON.stringify(updated));
    setNewCategory('');
    toast.success('Category added!');
  };

  const deleteCategory = (category) => {
    const updated = categories.filter(c => c !== category);
    setCategories(updated);
    localStorage.setItem('categories', JSON.stringify(updated));
    toast.success('Category deleted');
  };

  const requestNotificationPermission = async () => {
    if (!('Notification' in window)) {
      toast.error('Notifications not supported in this browser');
      return;
    }

    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      const updated = { ...notificationSettings, enabled: true };
      setNotificationSettings(updated);
      localStorage.setItem('notificationSettings', JSON.stringify(updated));
      toast.success('Notifications enabled!');

      new Notification('Maya Routine', {
        body: 'Notifications are now enabled!',
        icon: '/vite.svg',
      });
    } else {
      toast.error('Notification permission denied');
    }
  };

  const updateNotificationSetting = (key, value) => {
    const updated = { ...notificationSettings, [key]: value };
    setNotificationSettings(updated);
    localStorage.setItem('notificationSettings', JSON.stringify(updated));
  };

  const resetAllData = () => {
    localStorage.clear();
    toast.success('All data cleared!');
    setTimeout(() => {
      window.location.reload();
    }, 1000);
  };

  return (
    <div className={`min-h-screen ${colors.bg} py-8 px-4 sm:px-6 lg:px-8`}>
      <div className="max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2">Settings</h1>
          <p className="text-gray-500">Customize your experience</p>
        </motion.div>

        {/* Profile Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${colors.card} rounded-3xl shadow-xl p-6 mb-6`}
        >
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
            <User size={24} />
            <span>Profile</span>
          </h2>

          <div className="flex items-center space-x-4">
            <div className={`w-16 h-16 ${colors.accentBg} rounded-2xl flex items-center justify-center text-white text-2xl font-bold`}>
              {user?.name?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <p className="text-xl font-semibold">{user?.name || 'User'}</p>
              <p className="text-gray-500">{user?.email || 'user@example.com'}</p>
            </div>
          </div>
        </motion.div>

        {/* Theme Selection */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`${colors.card} rounded-3xl shadow-xl p-6 mb-6`}
        >
          <h2 className="text-2xl font-bold mb-6">Theme</h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {themes.map((t) => {
              const Icon = t.icon;
              const isActive = theme === t.name;

              return (
                <motion.button
                  key={t.name}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    changeTheme(t.name);
                    toast.success(`${t.label} theme activated!`);
                  }}
                  className={`p-6 rounded-2xl border-2 transition-all ${
                    isActive
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                  }`}
                >
                  <div className={`w-12 h-12 ${t.color} rounded-xl mx-auto mb-3 flex items-center justify-center text-white`}>
                    <Icon size={24} />
                  </div>
                  <p className="font-medium">{t.label}</p>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className={`${colors.card} rounded-3xl shadow-xl p-6 mb-6`}
        >
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2">
            <Bell size={24} />
            <span>Notifications</span>
          </h2>

          {!notificationSettings.enabled ? (
            <div className="text-center py-6">
              <Bell size={48} className="mx-auto text-gray-300 dark:text-gray-700 mb-4" />
              <p className="text-gray-500 mb-4">Enable notifications to get reminders</p>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={requestNotificationPermission}
                className={`${colors.accentBg} text-white px-6 py-3 rounded-2xl font-medium hover:opacity-90 transition-opacity`}
              >
                Enable Notifications
              </motion.button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-2xl">
                <span className="font-medium">Sound</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notificationSettings.sound}
                    onChange={(e) => updateNotificationSetting('sound', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-2xl">
                <span className="font-medium">Task Reminders</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notificationSettings.taskReminders}
                    onChange={(e) => updateNotificationSetting('taskReminders', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>

              <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-2xl">
                <span className="font-medium">Habit Reminders</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={notificationSettings.habitReminders}
                    onChange={(e) => updateNotificationSetting('habitReminders', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          )}
        </motion.div>

        {/* Categories */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className={`${colors.card} rounded-3xl shadow-xl p-6 mb-6`}
        >
          <h2 className="text-2xl font-bold mb-6">Task Categories</h2>

          <div className="flex space-x-2 mb-4">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addCategory();
              }}
              placeholder="New category..."
              className={`flex-1 px-4 py-3 ${colors.card} border border-gray-300 dark:border-gray-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500`}
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={addCategory}
              className={`${colors.accentBg} text-white px-6 py-3 rounded-xl font-medium hover:opacity-90 transition-opacity`}
            >
              Add
            </motion.button>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category, index) => (
              <motion.div
                key={category}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center space-x-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 rounded-xl"
              >
                <span>{category}</span>
                <button
                  onClick={() => deleteCategory(category)}
                  className="text-red-500 hover:text-red-700 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 rounded-3xl p-6"
        >
          <h2 className="text-2xl font-bold mb-6 flex items-center space-x-2 text-red-600 dark:text-red-400">
            <AlertTriangle size={24} />
            <span>Danger Zone</span>
          </h2>

          <p className="text-gray-600 dark:text-gray-400 mb-4">
            This will permanently delete all your tasks, habits, journal entries, and settings. This action cannot be undone.
          </p>

          {!showResetConfirm ? (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowResetConfirm(true)}
              className="bg-red-500 text-white px-6 py-3 rounded-2xl font-medium hover:bg-red-600 transition-colors"
            >
              Reset All Data
            </motion.button>
          ) : (
            <div className="space-y-3">
              <p className="font-semibold text-red-600 dark:text-red-400">
                Are you absolutely sure?
              </p>
              <div className="flex space-x-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={resetAllData}
                  className="flex-1 bg-red-500 text-white py-3 rounded-xl font-medium hover:bg-red-600 transition-colors"
                >
                  Yes, Reset Everything
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowResetConfirm(false)}
                  className="flex-1 bg-gray-200 dark:bg-gray-700 py-3 rounded-xl font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                >
                  Cancel
                </motion.button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default Settings;
