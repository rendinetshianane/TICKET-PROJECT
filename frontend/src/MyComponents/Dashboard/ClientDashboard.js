// src/components/Dashboard/ClientDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ClientDashboard = () => {
  const { user, api } = useAuth(); // Use the api methods from AuthContext
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalTickets: 0,
    confirmedTickets: 0,
    pendingTickets: 0,
    totalSpent: 0
  });
  const [recentTickets, setRecentTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Use the api methods from AuthContext which handle authentication
      const [statsResponse, ticketsResponse] = await Promise.all([
        api.getUserStats(),
        api.getTickets()
      ]);

      const statsData = await statsResponse.json();
      const ticketsData = await ticketsResponse.json();

      if (!statsData.success) throw new Error(statsData.error || 'Failed to fetch stats');
      if (!ticketsData.success) throw new Error(ticketsData.error || 'Failed to fetch tickets');

      // Update stats with the actual data structure from your backend
      setStats(statsData.stats || {
        totalTickets: 0,
        confirmedTickets: 0,
        pendingTickets: 0,
        totalSpent: 0
      });

      // Set recent tickets (first 3 tickets)
      setRecentTickets(ticketsData.tickets?.slice(0, 3) || []);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      alert('Error loading dashboard data: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  // Calculate popular destination from recent tickets
  const getPopularDestination = () => {
    if (recentTickets.length === 0) return 'None';
    
    const destinations = recentTickets.map(ticket => ticket.destination_city);
    const counts = destinations.reduce((acc, dest) => {
      acc[dest] = (acc[dest] || 0) + 1;
      return acc;
    }, {});
    
    return Object.keys(counts).reduce((a, b) => counts[a] > counts[b] ? a : b);
  };

  const quickStats = [
    { 
      label: 'Total Tickets', 
      value: stats.totalTickets, 
      icon: '🎫' 
    },
    { 
      label: 'Confirmed', 
      value: stats.confirmedTickets, 
      icon: '✅' 
    },
    { 
      label: 'Pending', 
      value: stats.pendingTickets, 
      icon: '⏳' 
    },
    { 
      label: 'Total Spent', 
      value: `$${stats.totalSpent || 0}`, 
      icon: '💰' 
    },
  ];

  if (loading) {
    return (
      <div className="client-dashboard">
        <div className="loading-spinner">Loading dashboard...</div>
      </div>
    );
  }

  return (
    <div className="client-dashboard">
      <div className="dashboard-header">
        <h1>Welcome back, {user?.firstName}! 👋</h1>
        <p>Here's your travel overview</p>
      </div>

      {/* Quick Stats */}
      <div className="stats-grid">
        {quickStats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-icon">{stat.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-content">
        {/* Recent Tickets */}
        <div className="content-section">
          <div className="section-header">
            <h2>Recent Tickets</h2>
            <button 
              className="see-all-btn"
              onClick={() => navigate('/my-tickets')}
            >
              See All
            </button>
          </div>
          <div className="tickets-list">
            {recentTickets.length === 0 ? (
              <div className="no-tickets">
                <p>No tickets yet. Book your first trip!</p>
                <button 
                  className="book-first-btn"
                  onClick={() => navigate('/book-ticket')}
                >
                  Book Your First Ticket
                </button>
              </div>
            ) : (
              recentTickets.map(ticket => (
                <div key={ticket.id} className="ticket-card">
                  <div className="ticket-destination">
                    <span className="destination-icon">✈️</span>
                    <div className="destination-info">
                      <h3>{ticket.destination_city}</h3>
                      <p>
                        {new Date(ticket.departure_date).toLocaleDateString()} • 
                        Flight {ticket.flight_number}
                      </p>
                      <small>Seat: {ticket.seat_number} • Class: {ticket.ticket_class}</small>
                    </div>
                  </div>
                  <div className="ticket-status">
                    <span className={`status-badge ${ticket.status}`}>
                      {ticket.status}
                    </span>
                  </div>
                  <div className="ticket-price">
                    ${ticket.price}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="content-section">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <button 
              className="quick-action-btn"
              onClick={() => navigate('/book-ticket')}
            >
              <span className="action-icon">🎫</span>
              <span>Book New Ticket</span>
            </button>
            <button 
              className="quick-action-btn"
              onClick={() => navigate('/my-tickets')}
            >
              <span className="action-icon">📋</span>
              <span>My Tickets</span>
            </button>
            <button 
              className="quick-action-btn"
              onClick={() => navigate('/suggestions')}
            >
              <span className="action-icon">💡</span>
              <span>Get Suggestions</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ClientDashboard;