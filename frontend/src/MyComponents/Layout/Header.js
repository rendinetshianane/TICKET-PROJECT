// src/MyComponents/Layout/Header.jsx
import React from 'react';
import { useAuth } from '../../context/AuthContext';

const Header = ({ onMenuClick }) => {
  const { user } = useAuth();

  return (
    <header className="header">
      <div className="header-left">
        <button className="menu-btn" onClick={onMenuClick}>
          ☰
        </button>
        <div className="header-title">
          <h1>Travel With Rendi</h1>
        </div>
      </div>
      
      <div className="header-actions">
        <span className="user-greeting">
          Welcome, {user?.firstName} {user?.lastName}
        </span>
        <div className="user-avatar-small">
          {user?.firstName?.[0]}{user?.lastName?.[0]}
        </div>
      </div>
    </header>
  );
};

export default Header;