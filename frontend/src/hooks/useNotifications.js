import { useEffect } from 'react';

export const useNotifications = () => {
  useEffect(() => {
    const settings = JSON.parse(localStorage.getItem('notificationSettings') || '{}');

    if (!settings.enabled) return;

    // Check for task reminders every minute
    const interval = setInterval(() => {
      checkReminders(settings);
    }, 60000); // Check every minute

    // Check immediately on mount
    checkReminders(settings);

    return () => clearInterval(interval);
  }, []);

  const checkReminders = (settings) => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();

    // Morning reminder (9 AM)
    if (currentHour === 9 && currentMinute === 0 && settings.taskReminders) {
      sendNotification(
        'Good Morning!',
        'Time to check your morning tasks',
        '/vite.svg'
      );
    }

    // Afternoon reminder (2 PM)
    if (currentHour === 14 && currentMinute === 0 && settings.taskReminders) {
      sendNotification(
        'Afternoon Check-in',
        "How's your day going? Review your tasks",
        '/vite.svg'
      );
    }

    // Evening reminder (6 PM)
    if (currentHour === 18 && currentMinute === 0 && settings.taskReminders) {
      sendNotification(
        'Evening Review',
        'Time to wrap up and plan for tomorrow',
        '/vite.svg'
      );
    }

    // Habit reminder (9 PM)
    if (currentHour === 21 && currentMinute === 0 && settings.habitReminders) {
      sendNotification(
        'Habit Tracker',
        "Don't forget to mark your habits for today!",
        '/vite.svg'
      );
    }
  };

  const sendNotification = (title, body, icon) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      const settings = JSON.parse(localStorage.getItem('notificationSettings') || '{}');

      const notification = new Notification(title, {
        body,
        icon,
        badge: icon,
        vibrate: [200, 100, 200],
        tag: 'maya-routine',
      });

      // Play sound if enabled
      if (settings.sound) {
        // You can add a sound file here
        // const audio = new Audio('/notification.mp3');
        // audio.play();
      }

      notification.onclick = () => {
        window.focus();
        notification.close();
      };
    }
  };

  return { sendNotification };
};

export default useNotifications;
