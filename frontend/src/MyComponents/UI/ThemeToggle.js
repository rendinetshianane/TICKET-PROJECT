// src/components/UI/ThemeToggle.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useTheme } from '../../context/ThemeContext';

const ThemeToggle = () => {
  const { isDarkMode, toggleDarkMode, changeTheme, themes, currentTheme } = useTheme();
  const [showThemePicker, setShowThemePicker] = useState(false);
  const popupRef = useRef(null);

  const themeColors = {
    pink: '#e8b4b4',
    blue: '#78c4d4',
    green: '#88d3a3',
    purple: '#b39ddb',
    orange: '#ffab91',
    gold: '#ffb347',
    teal: '#4db6ac',
    crimson: '#ee5a52',
    midnight: '#455a64',
    lavender: '#d8bfd8',
    sunrise: '#ffaaa5'
};

const themeNames = {
    pink: 'Rose Quartz',
    blue: 'Ocean Breeze',
    green: 'Emerald Forest',
    purple: 'Royal Amethyst',
    orange: 'Sunset Glow',
    gold: 'Golden Hour',
    teal: 'Aqua Marine',
    crimson: 'Ruby Red',
    midnight: 'Midnight Sky',
    lavender: 'Lavender Dream',
    sunrise: 'Morning Sunrise'
};

  // Close popup when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (popupRef.current && !popupRef.current.contains(event.target)) {
        const toggleBtn = document.querySelector('.theme-picker-toggle');
        if (toggleBtn && !toggleBtn.contains(event.target)) {
          setShowThemePicker(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="theme-controls">
      <button 
        className="theme-picker-toggle"
        onClick={() => setShowThemePicker(!showThemePicker)}
        aria-label="Change theme"
        aria-expanded={showThemePicker}
      >
        <i className="fas fa-palette"></i>
      </button>

      {showThemePicker && (
        <div className="theme-picker-popup glass" ref={popupRef}>
          <div className="theme-picker-header">
            <h4>Choose Theme</h4>
            <button 
              onClick={() => setShowThemePicker(false)}
              className="close-picker"
              aria-label="Close theme picker"
            >
              ×
            </button>
          </div>
          
          <div className="theme-options">
            {themes.map(theme => (
              <button
                key={theme}
                className={`theme-option ${currentTheme === theme ? 'active' : ''}`}
                onClick={() => {
                  changeTheme(theme);
                  setShowThemePicker(false);
                }}
                aria-label={`Switch to ${themeNames[theme]} theme`}
                aria-pressed={currentTheme === theme}
              >
                <div 
                  className="theme-color-preview"
                  style={{ backgroundColor: themeColors[theme] }}
                ></div>
                <span>{themeNames[theme]}</span>
              </button>
            ))}
          </div>

          <div className="dark-mode-toggle">
            <button
              onClick={toggleDarkMode}
              className={`dark-mode-btn ${isDarkMode ? 'active' : ''}`}
              aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
            >
              <i className={`fas ${isDarkMode ? 'fa-sun' : 'fa-moon'}`}></i>
              {isDarkMode ? ' Light Mode' : ' Dark Mode'}
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .theme-controls {
          position: fixed;
          bottom: 30px;
          right: 30px;
          z-index: 1000;
        }

        .theme-picker-toggle {
          width: 50px;
          height: 50px;
          background: var(--accent, #e8b4b4);
          border: none;
          border-radius: 50%;
          color: var(--white, #ffffff);
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: var(--shadow, 0 8px 32px rgba(0, 0, 0, 0.1));
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.2rem;
        }

        .theme-picker-toggle:hover {
          transform: rotate(15deg) scale(1.1);
        }

        .theme-picker-popup {
          position: absolute;
          bottom: 70px;
          right: 0;
          width: 220px;
          padding: 20px;
          border-radius: 15px;
          animation: slideUp 0.2s ease-out;
          z-index: 1001;
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(10px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        .theme-picker-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }

        .theme-picker-header h4 {
          margin: 0;
          color: var(--text-dark, #333333);
          font-size: 1rem;
          font-weight: 600;
        }

        .close-picker {
          background: none;
          border: none;
          font-size: 1.5rem;
          cursor: pointer;
          color: var(--text-light, #666666);
          width: 30px;
          height: 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          transition: background-color 0.2s ease;
        }

        .close-picker:hover {
          background: var(--primary, #f4d4d4);
        }

        .theme-options {
          display: flex;
          flex-direction: column;
          gap: 8px;
          margin-bottom: 15px;
        }

        .theme-option {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 12px;
          background: transparent;
          border: 1px solid var(--glass-border, rgba(255, 255, 255, 0.2));
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          color: var(--text-dark, #333333);
          text-align: left;
          width: 100%;
        }

        .theme-option:hover {
          background: var(--primary, #f4d4d4);
          transform: translateX(3px);
        }

        .theme-option.active {
          background: var(--accent, #e8b4b4);
          color: var(--white, #ffffff);
          border-color: var(--accent, #e8b4b4);
        }

        .theme-color-preview {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 2px solid var(--glass-border, rgba(255, 255, 255, 0.2));
          flex-shrink: 0;
        }

        .theme-option.active .theme-color-preview {
          border-color: var(--white, #ffffff);
        }

        .dark-mode-toggle {
          border-top: 1px solid var(--glass-border, rgba(255, 255, 255, 0.2));
          padding-top: 15px;
        }

        .dark-mode-btn {
          width: 100%;
          padding: 10px;
          background: var(--glass-bg, rgba(255, 255, 255, 0.15));
          border: 1px solid var(--glass-border, rgba(255, 255, 255, 0.2));
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          color: var(--text-dark, #333333);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          font-weight: 500;
        }

        .dark-mode-btn:hover {
          background: var(--primary, #f4d4d4);
        }

        .dark-mode-btn.active {
          background: var(--accent, #e8b4b4);
          color: var(--white, #ffffff);
          border-color: var(--accent, #e8b4b4);
        }

        @media (max-width: 768px) {
          .theme-controls {
            bottom: 20px;
            right: 20px;
          }

          .theme-picker-popup {
            right: -20px;
            width: 200px;
          }
        }
      `}</style>
    </div>
  );
};

export default ThemeToggle;                                                                                                                                                   