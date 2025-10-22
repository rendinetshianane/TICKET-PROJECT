// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Welcome from './MyComponents/Welcome';
import Register from './MyComponents/Auth/Register';
import Login from './MyComponents/Auth/Login';
import ForgotPassword from './MyComponents/Auth/ForgotPassword';
import ResetPassword from './MyComponents/Auth/ResetPassword';
import DashboardLayout from './MyComponents/Layout/DashboardLayout';
import ClientDashboard from './MyComponents/Dashboard/ClientDashboard';
import AdminDashboard from './MyComponents/Dashboard/AdminDashboard';
import MyTickets from './MyComponents/Tickets/MyTickets';
import BookTicket from './MyComponents/Tickets/BookTicket';
import TravelSuggestions from './MyComponents/Suggestions/TravelSuggestions';
import AdminTickets from './MyComponents/Admin/AdminTickets';
import AdminUsers from './MyComponents/Admin/AdminUsers';
import AnalyticsDashboard from './MyComponents/Analytics/AnalyticsDashboard';
import ThemeToggle from './MyComponents/UI/ThemeToggle';
import './App.css';

function App() {
  return (                                                                  
    <ThemeProvider>                    
      <AuthProvider>
        <Router>
          <div className="App">
            {/* Background Decorations */}
            <div className="pink-decoration decoration-1"></div>
            <div className="pink-decoration decoration-2"></div>
            
            {/* Theme Toggle for public routes only */}
            <PublicThemeToggle />
            
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Welcome />} />
              <Route path="/register" element={<Register />} />
              <Route path="/login" element={<Login />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              
              {/* Protected Routes - All dashboard routes */}
              <Route path="/*" element={<ProtectedRoutes />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ThemeProvider>
  );
}

// Theme toggle only for public pages
const PublicThemeToggle = () => {
  const { user } = useAuth();
  return !user ? <ThemeToggle /> : null;
};

// Protected routes wrapper
const ProtectedRoutes = () => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div className="loading">Loading...</div>;
  }
  
  if (!user) {
    return <Navigate to="/login" />;
  }
  
  return (
    <DashboardLayout>
      <Routes>
        {/* Client Routes */}
        <Route path="/dashboard" element={<ClientDashboard />} />
        <Route path="/my-tickets" element={<MyTickets />} />
        <Route path="/book-ticket" element={<BookTicket />} />
        <Route path="/suggestions" element={<TravelSuggestions />} />
        
        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={
          user.role === 'admin' ? <AdminDashboard /> : <Navigate to="/dashboard" />
        } />
        <Route path="/admin/tickets" element={
          user.role === 'admin' ? <AdminTickets /> : <Navigate to="/dashboard" />
        } />
        <Route path="/admin/users" element={
          user.role === 'admin' ? <AdminUsers /> : <Navigate to="/dashboard" />
        } />
        <Route path="/admin/analytics" element={
          user.role === 'admin' ? <AnalyticsDashboard /> : <Navigate to="/dashboard" />
        } />
        
        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </DashboardLayout>
  );
};

export default App;