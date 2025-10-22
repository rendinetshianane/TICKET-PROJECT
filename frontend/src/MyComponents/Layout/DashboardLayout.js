// src/MyComponents/Layout/DashboardLayout.jsx
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import Header from './Header';
import ThemeToggle from '../UI/ThemeToggle';
import './DashboardLayout.css';


const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="dashboard-layout">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <Header onMenuClick={() => setSidebarOpen(true)} />
        <div className="content-area">
          <ThemeToggle />
          {children}
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;