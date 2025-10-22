// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Get token from localStorage
  const getToken = () => {
    return localStorage.getItem('token');
  };

  // Get auth headers for API calls
  const getAuthHeaders = () => {
    const token = getToken();
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    return headers;
  };

  // API call helper with authentication
  const authFetch = async (url, options = {}) => {
    const token = getToken();
    
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, {
        ...options,
        headers,
      });

      // If unauthorized, logout user
      if (response.status === 401 || response.status === 403) {
        logout();
        throw new Error('Session expired. Please login again.');
      }

      return response;
    } catch (error) {
      console.error('API call failed:', error);
      throw error;
    }
  };

  // Check if user is logged in on app start
  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const token = localStorage.getItem('token');
      const userData = localStorage.getItem('user');
      
      if (token && userData) {
        // Set user from localStorage (skip verification for now)
        setUser(JSON.parse(userData));
        
        // Optional: Verify token with backend if you have the endpoint
        // const response = await authFetch('http://localhost:5000/api/auth/verify');
        // if (response.ok) {
        //   setUser(JSON.parse(userData));
        // } else {
        //   logout();
        // }
      }
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = (userData, token) => {
    setUser(userData);
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  // API methods that use authFetch
  const api = {
    // Tickets
    getTickets: () => authFetch('http://localhost:5000/api/tickets'),
    createTicket: (ticketData) => 
      authFetch('http://localhost:5000/api/tickets', {
        method: 'POST',
        body: JSON.stringify(ticketData),
      }),
    updateTicket: (id, updates) =>
      authFetch(`http://localhost:5000/api/tickets/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      }),
    deleteTicket: (id) =>
      authFetch(`http://localhost:5000/api/tickets/${id}`, {
        method: 'DELETE',
      }),

    // User stats
    getUserStats: () => authFetch('http://localhost:5000/api/user/stats'),

    // Admin routes
    getAdminTickets: () => authFetch('http://localhost:5000/api/admin/tickets'),
    getAdminUsers: () => authFetch('http://localhost:5000/api/admin/users'),

    // Public routes
    getAirlines: () => fetch('http://localhost:5000/api/airlines'),
    getSuggestions: (category) => 
      fetch(`http://localhost:5000/api/suggestions${category ? `?category=${category}` : ''}`),
    getAdminAnalytics: () => authFetch('http://localhost:5000/api/admin/analytics'),
    getAnalytics: (period = 'monthly') => 
    authFetch(`http://localhost:5000/api/analytics?period=${period}`),
  };

  const signUp = async (email, password, userData) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: userData.firstName,
          lastName: userData.lastName,
          email: email,
          password: password
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      if (data.success) {
        login(data.user, data.token);
        return { success: true, user: data.user };
      } else {
        throw new Error(data.error || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      return { success: false, error: error.message };
    }
  };

  const signIn = async (email, password) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email,
          password: password
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Login failed');
      }

      if (data.success) {
        login(data.user, data.token);
        return { success: true, user: data.user };
      } else {
        throw new Error(data.error || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, error: error.message };
    }
  };

  const signOut = () => {
    logout();
  };

  const resetPassword = async (email) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Password reset failed');
      }

      return { success: true, message: data.message };
    } catch (error) {
      console.error('Password reset error:', error);
      return { success: false, error: error.message };
    }
  };

  const updatePassword = async (token, newPassword, email) => {
    try {
      const response = await fetch('http://localhost:5000/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          newPassword,
          email
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Password update failed');
      }

      return { success: true, message: data.message };
    } catch (error) {
      console.error('Password update error:', error);
      return { success: false, error: error.message };
    }
  };

  const value = {
    user,
    loading,
    signUp,
    signIn,
    signOut,
    logout,
    resetPassword,
    updatePassword,
    api, // Expose the API methods
    getToken, // Expose getToken for manual use
    getAuthHeaders, // Expose getAuthHeaders for manual use
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};