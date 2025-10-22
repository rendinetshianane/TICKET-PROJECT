// src/contexts/ThemeContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState('pink');
  const [isDarkMode, setIsDarkMode] = useState(false);

  const themes = {
    pink: {
      name: 'Rose Quartz',
      light: {
        '--primary': '#f4d4d4',
        '--accent': '#e8b4b4',
        '--dark': '#d9a1a1',
        '--glass-bg': 'rgba(255, 255, 255, 0.15)',
        '--glass-border': 'rgba(255, 255, 255, 0.2)',
        '--text-dark': '#333333',
        '--text-light': '#666666',
        '--bg-light': 'linear-gradient(135deg, #f9ecec 0%, #f5d6d6 100%)',
        '--white': '#ffffff',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.1)'
      },
      dark: {
        '--primary': 'rgba(180, 140, 140, 0.7)',
        '--accent': 'rgba(200, 150, 150, 0.9)',
        '--dark': 'rgba(160, 120, 120, 0.9)',
        '--glass-bg': 'rgba(30, 30, 30, 0.4)',
        '--glass-border': 'rgba(255, 255, 255, 0.15)',
        '--text-dark': '#f8f8f8',
        '--text-light': '#cccccc',
        '--bg-light': 'linear-gradient(135deg, #1a1a1a 0%, #2d1f1f 100%)',
        '--white': '#f5f5f5',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.4)'
      }
    },
    blue: {
      name: 'Ocean Breeze',
      light: {
        '--primary': '#a8d8ea',
        '--accent': '#78c4d4',
        '--dark': '#56abbb',
        '--glass-bg': 'rgba(255, 255, 255, 0.15)',
        '--glass-border': 'rgba(255, 255, 255, 0.2)',
        '--text-dark': '#2c3e50',
        '--text-light': '#7f8c8d',
        '--bg-light': 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)',
        '--white': '#ffffff',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.1)'
      },
      dark: {
        '--primary': 'rgba(120, 196, 212, 0.7)',
        '--accent': 'rgba(86, 171, 187, 0.9)',
        '--dark': 'rgba(65, 150, 165, 0.9)',
        '--glass-bg': 'rgba(30, 40, 50, 0.4)',
        '--glass-border': 'rgba(255, 255, 255, 0.15)',
        '--text-dark': '#ecf0f1',
        '--text-light': '#bdc3c7',
        '--bg-light': 'linear-gradient(135deg, #1a237e 0%, #283593 100%)',
        '--white': '#f5f5f5',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.4)'
      }
    },
    green: {
      name: 'Emerald Forest',
      light: {
        '--primary': '#a8e6cf',
        '--accent': '#88d3a3',
        '--dark': '#68bb7e',
        '--glass-bg': 'rgba(255, 255, 255, 0.15)',
        '--glass-border': 'rgba(255, 255, 255, 0.2)',
        '--text-dark': '#1b5e20',
        '--text-light': '#4caf50',
        '--bg-light': 'linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%)',
        '--white': '#ffffff',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.1)'
      },
      dark: {
        '--primary': 'rgba(136, 211, 163, 0.7)',
        '--accent': 'rgba(104, 187, 126, 0.9)',
        '--dark': 'rgba(82, 165, 106, 0.9)',
        '--glass-bg': 'rgba(20, 40, 20, 0.4)',
        '--glass-border': 'rgba(255, 255, 255, 0.15)',
        '--text-dark': '#e8f5e9',
        '--text-light': '#a5d6a7',
        '--bg-light': 'linear-gradient(135deg, #1b5e20 0%, #2e7d32 100%)',
        '--white': '#f5f5f5',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.4)'
      }
    },
    purple: {
      name: 'Royal Amethyst',
      light: {
        '--primary': '#d4c2fc',
        '--accent': '#b39ddb',
        '--dark': '#9575cd',
        '--glass-bg': 'rgba(255, 255, 255, 0.15)',
        '--glass-border': 'rgba(255, 255, 255, 0.2)',
        '--text-dark': '#4a148c',
        '--text-light': '#7e57c2',
        '--bg-light': 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)',
        '--white': '#ffffff',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.1)'
      },
      dark: {
        '--primary': 'rgba(179, 157, 219, 0.7)',
        '--accent': 'rgba(149, 117, 205, 0.9)',
        '--dark': 'rgba(126, 87, 194, 0.9)',
        '--glass-bg': 'rgba(40, 20, 60, 0.4)',
        '--glass-border': 'rgba(255, 255, 255, 0.15)',
        '--text-dark': '#ede7f6',
        '--text-light': '#b39ddb',
        '--bg-light': 'linear-gradient(135deg, #4a148c 0%, #6a1b9a 100%)',
        '--white': '#f5f5f5',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.4)'
      }
    },
    orange: {
      name: 'Sunset Glow',
      light: {
        '--primary': '#ffccbc',
        '--accent': '#ffab91',
        '--dark': '#ff8a65',
        '--glass-bg': 'rgba(255, 255, 255, 0.15)',
        '--glass-border': 'rgba(255, 255, 255, 0.2)',
        '--text-dark': '#bf360c',
        '--text-light': '#ff7043',
        '--bg-light': 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)',
        '--white': '#ffffff',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.1)'
      },
      dark: {
        '--primary': 'rgba(255, 171, 145, 0.7)',
        '--accent': 'rgba(255, 138, 101, 0.9)',
        '--dark': 'rgba(255, 112, 67, 0.9)',
        '--glass-bg': 'rgba(60, 30, 10, 0.4)',
        '--glass-border': 'rgba(255, 255, 255, 0.15)',
        '--text-dark': '#fff3e0',
        '--text-light': '#ffccbc',
        '--bg-light': 'linear-gradient(135deg, #bf360c 0%, #e65100 100%)',
        '--white': '#f5f5f5',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.4)'
      }
    },
    gold: {
      name: 'Golden Hour',
      light: {
        '--primary': '#ffd700',
        '--accent': '#ffb347',
        '--dark': '#ff9800',
        '--glass-bg': 'rgba(255, 255, 255, 0.15)',
        '--glass-border': 'rgba(255, 255, 255, 0.2)',
        '--text-dark': '#5d4037',
        '--text-light': '#8d6e63',
        '--bg-light': 'linear-gradient(135deg, #fff9c4 0%, #ffecb3 100%)',
        '--white': '#ffffff',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.1)'
      },
      dark: {
        '--primary': 'rgba(255, 215, 0, 0.7)',
        '--accent': 'rgba(255, 179, 71, 0.9)',
        '--dark': 'rgba(255, 152, 0, 0.9)',
        '--glass-bg': 'rgba(50, 40, 10, 0.4)',
        '--glass-border': 'rgba(255, 255, 255, 0.15)',
        '--text-dark': '#ffecb3',
        '--text-light': '#ffd54f',
        '--bg-light': 'linear-gradient(135deg, #5d4037 0%, #7b5e57 100%)',
        '--white': '#f5f5f5',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.4)'
      }
    },
    teal: {
      name: 'Aqua Marine',
      light: {
        '--primary': '#80cbc4',
        '--accent': '#4db6ac',
        '--dark': '#26a69a',
        '--glass-bg': 'rgba(255, 255, 255, 0.15)',
        '--glass-border': 'rgba(255, 255, 255, 0.2)',
        '--text-dark': '#004d40',
        '--text-light': '#00796b',
        '--bg-light': 'linear-gradient(135deg, #e0f2f1 0%, #b2dfdb 100%)',
        '--white': '#ffffff',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.1)'
      },
      dark: {
        '--primary': 'rgba(77, 182, 172, 0.7)',
        '--accent': 'rgba(38, 166, 154, 0.9)',
        '--dark': 'rgba(0, 150, 136, 0.9)',
        '--glass-bg': 'rgba(0, 40, 40, 0.4)',
        '--glass-border': 'rgba(255, 255, 255, 0.15)',
        '--text-dark': '#e0f2f1',
        '--text-light': '#80cbc4',
        '--bg-light': 'linear-gradient(135deg, #004d40 0%, #00695c 100%)',
        '--white': '#f5f5f5',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.4)'
      }
    },
    crimson: {
      name: 'Ruby Red',
      light: {
        '--primary': '#ff6b6b',
        '--accent': '#ee5a52',
        '--dark': '#cf4a43',
        '--glass-bg': 'rgba(255, 255, 255, 0.15)',
        '--glass-border': 'rgba(255, 255, 255, 0.2)',
        '--text-dark': '#c62828',
        '--text-light': '#e53935',
        '--bg-light': 'linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%)',
        '--white': '#ffffff',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.1)'
      },
      dark: {
        '--primary': 'rgba(238, 90, 82, 0.7)',
        '--accent': 'rgba(207, 74, 67, 0.9)',
        '--dark': 'rgba(183, 58, 52, 0.9)',
        '--glass-bg': 'rgba(50, 10, 10, 0.4)',
        '--glass-border': 'rgba(255, 255, 255, 0.15)',
        '--text-dark': '#ffebee',
        '--text-light': '#ff8a80',
        '--bg-light': 'linear-gradient(135deg, #b71c1c 0%, #c62828 100%)',
        '--white': '#f5f5f5',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.4)'
      }
    },
    midnight: {
      name: 'Midnight Sky',
      light: {
        '--primary': '#546e7a',
        '--accent': '#455a64',
        '--dark': '#37474f',
        '--glass-bg': 'rgba(255, 255, 255, 0.15)',
        '--glass-border': 'rgba(255, 255, 255, 0.2)',
        '--text-dark': '#263238',
        '--text-light': '#546e7a',
        '--bg-light': 'linear-gradient(135deg, #eceff1 0%, #cfd8dc 100%)',
        '--white': '#ffffff',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.1)'
      },
      dark: {
        '--primary': 'rgba(84, 110, 122, 0.7)',
        '--accent': 'rgba(55, 71, 79, 0.9)',
        '--dark': 'rgba(38, 50, 56, 0.9)',
        '--glass-bg': 'rgba(10, 15, 20, 0.4)',
        '--glass-border': 'rgba(255, 255, 255, 0.15)',
        '--text-dark': '#eceff1',
        '--text-light': '#b0bec5',
        '--bg-light': 'linear-gradient(135deg, #263238 0%, #37474f 100%)',
        '--white': '#f5f5f5',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.4)'
      }
    },
    lavender: {
      name: 'Lavender Dream',
      light: {
        '--primary': '#e6e6fa',
        '--accent': '#d8bfd8',
        '--dark': '#baa5d8',
        '--glass-bg': 'rgba(255, 255, 255, 0.15)',
        '--glass-border': 'rgba(255, 255, 255, 0.2)',
        '--text-dark': '#4b0082',
        '--text-light': '#9370db',
        '--bg-light': 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)',
        '--white': '#ffffff',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.1)'
      },
      dark: {
        '--primary': 'rgba(216, 191, 216, 0.7)',
        '--accent': 'rgba(186, 165, 216, 0.9)',
        '--dark': 'rgba(147, 112, 219, 0.9)',
        '--glass-bg': 'rgba(40, 20, 50, 0.4)',
        '--glass-border': 'rgba(255, 255, 255, 0.15)',
        '--text-dark': '#f3e5f5',
        '--text-light': '#d1c4e9',
        '--bg-light': 'linear-gradient(135deg, #4a148c 0%, #6a1b9a 100%)',
        '--white': '#f5f5f5',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.4)'
      }
    },
    sunrise: {
      name: 'Morning Sunrise',
      light: {
        '--primary': '#ffd3b6',
        '--accent': '#ffaaa5',
        '--dark': '#ff8b94',
        '--glass-bg': 'rgba(255, 255, 255, 0.15)',
        '--glass-border': 'rgba(255, 255, 255, 0.2)',
        '--text-dark': '#d84315',
        '--text-light': '#ff7043',
        '--bg-light': 'linear-gradient(135deg, #fff8e1 0%, #ffecb3 100%)',
        '--white': '#ffffff',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.1)'
      },
      dark: {
        '--primary': 'rgba(255, 170, 165, 0.7)',
        '--accent': 'rgba(255, 139, 148, 0.9)',
        '--dark': 'rgba(255, 112, 67, 0.9)',
        '--glass-bg': 'rgba(60, 30, 20, 0.4)',
        '--glass-border': 'rgba(255, 255, 255, 0.15)',
        '--text-dark': '#fff8e1',
        '--text-light': '#ffccbc',
        '--bg-light': 'linear-gradient(135deg, #bf360c 0%, #e65100 100%)',
        '--white': '#f5f5f5',
        '--shadow': '0 8px 32px rgba(0, 0, 0, 0.4)'
      }
    }
  };

  useEffect(() => {
    const savedTheme = localStorage.getItem('portfolio-theme');
    const savedDarkMode = localStorage.getItem('portfolio-dark-mode');
    
    if (savedTheme) setCurrentTheme(savedTheme);
    if (savedDarkMode) setIsDarkMode(JSON.parse(savedDarkMode));
  }, []);

  useEffect(() => {
    localStorage.setItem('portfolio-theme', currentTheme);
    localStorage.setItem('portfolio-dark-mode', JSON.stringify(isDarkMode));
    
    // Update CSS variables
    const theme = themes[currentTheme];
    const mode = isDarkMode ? theme.dark : theme.light;
    
    const root = document.documentElement;
    
    // Apply all theme variables
    Object.entries(mode).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  }, [currentTheme, isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
  };

  const changeTheme = (themeName) => {
    setCurrentTheme(themeName);
  };

  const value = {
    currentTheme,
    isDarkMode,
    themes: Object.keys(themes),
    themeData: themes[currentTheme],
    toggleDarkMode,
    changeTheme,
    getThemeName: () => themes[currentTheme].name
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};