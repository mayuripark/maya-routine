import React, { createContext, useState, useContext, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    // Remove all theme classes
    root.classList.remove('light', 'dark', 'blue', 'pink');

    // Add current theme class
    root.classList.add(theme);

    // Add dark class if theme is dark
    if (theme === 'dark') {
      root.classList.add('dark');
    }

    localStorage.setItem('theme', theme);
  }, [theme]);

  const changeTheme = (newTheme) => {
    setTheme(newTheme);
  };

  const getThemeColors = () => {
    switch (theme) {
      case 'dark':
        return {
          bg: 'bg-dark-bg',
          card: 'bg-dark-card',
          text: 'text-dark-text',
          accent: 'text-dark-accent',
          accentBg: 'bg-dark-accent',
        };
      case 'blue':
        return {
          bg: 'bg-blue-bg',
          card: 'bg-blue-card',
          text: 'text-blue-text',
          accent: 'text-blue-accent',
          accentBg: 'bg-blue-accent',
        };
      case 'pink':
        return {
          bg: 'bg-pink-bg',
          card: 'bg-pink-card',
          text: 'text-pink-text',
          accent: 'text-pink-accent',
          accentBg: 'bg-pink-accent',
        };
      default: // light
        return {
          bg: 'bg-light-bg',
          card: 'bg-light-card',
          text: 'text-light-text',
          accent: 'text-light-accent',
          accentBg: 'bg-light-accent',
        };
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, changeTheme, getThemeColors }}>
      {children}
    </ThemeContext.Provider>
  );
};
