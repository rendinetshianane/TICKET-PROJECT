// src/components/Dashboard/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const { user, api } = useAuth(); // Use api methods instead of direct fetch
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalTickets: 0,
    totalRevenue: 0,
    activeUsers: 0,
    pendingTickets: 0
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('🔍 Fetching admin data...');

      // Use the api methods from AuthContext
      const [usersResponse, ticketsResponse] = await Promise.all([
        api.getAdminUsers(),
        api.getAdminTickets()
      ]);

      console.log('📡 Users response status:', usersResponse.status);
      console.log('📡 Tickets response status:', ticketsResponse.status);

      // Check if responses are valid
      if (!usersResponse.ok) {
        const errorText = await usersResponse.text();
        throw new Error(`Users endpoint: ${usersResponse.status} - ${errorText}`);
      }

      if (!ticketsResponse.ok) {
        const errorText = await ticketsResponse.text();
        throw new Error(`Tickets endpoint: ${ticketsResponse.status} - ${errorText}`);
      }

      const usersData = await usersResponse.json();
      const ticketsData = await ticketsResponse.json();

      console.log('✅ Users data:', usersData);
      console.log('✅ Tickets data:', ticketsData);

      if (!usersData.success) throw new Error(usersData.error || 'Failed to fetch users');
      if (!ticketsData.success) throw new Error(ticketsData.error || 'Failed to fetch tickets');

      // Calculate stats
      const totalTickets = ticketsData.tickets?.length || 0;
      const totalRevenue = ticketsData.tickets
        ?.filter(ticket => ticket.status === 'completed' && ticket.price)
        .reduce((sum, ticket) => sum + (parseFloat(ticket.price) || 0), 0) || 0;
      
      const activeUsers = usersData.users?.length || 0; // All users are considered active
      const pendingTickets = ticketsData.tickets?.filter(ticket => ticket.status === 'pending').length || 0;

      setStats({
        totalTickets,
        totalRevenue: `$${totalRevenue.toLocaleString()}`,
        activeUsers,
        pendingTickets
      });

      // Get recent activities (last 5 tickets)
      const recentTickets = ticketsData.tickets?.slice(0, 5).map(ticket => ({
        id: ticket.id,
        user: ticket.users ? `${ticket.users.first_name} ${ticket.users.last_name}` : 'Unknown User',
        action: `Booked ticket to ${ticket.destination_city || 'Unknown'}`,
        time: new Date(ticket.created_at).toLocaleDateString()
      })) || [];

      setRecentActivities(recentTickets);

    } catch (error) {
      console.error('❌ Error fetching admin data:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="loading-spinner">Loading admin data...</div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard 🛠️</h1>
        <p>Manage your travel platform efficiently</p>
      </div>

      {error && (
        <div className="error-message">
          ❌ Error loading admin data: {error}
          <div style={{ marginTop: '10px', fontSize: '14px' }}>
            💡 Make sure you're logged in as an admin and the admin endpoints exist in your backend.
          </div>
          <button 
            onClick={fetchAdminData}
            style={{ marginTop: '10px', padding: '5px 10px' }}
          >
            Retry
          </button>
        </div>
      )}

      {!error && (
        <>
          <div className="admin-stats-grid">
            <div className="admin-stat-card">
              <div className="stat-main">
                <h3>Total Tickets</h3>
                <div className="stat-number">{stats.totalTickets}</div>
              </div>
              <div className="stat-trend positive">All time bookings</div>
            </div>

            <div className="admin-stat-card">
              <div className="stat-main">
                <h3>Total Revenue</h3>
                <div className="stat-number">{stats.totalRevenue}</div>
              </div>
              <div className="stat-trend positive">Completed trips</div>
            </div>

            <div className="admin-stat-card">
              <div className="stat-main">
                <h3>Active Users</h3>
                <div className="stat-number">{stats.activeUsers}</div>
              </div>
              <div className="stat-trend positive">Platform users</div>
            </div>

            <div className="admin-stat-card">
              <div className="stat-main">
                <h3>Pending Tickets</h3>
                <div className="stat-number">{stats.pendingTickets}</div>
              </div>
              <div className="stat-trend warning">Needs attention</div>
            </div>
          </div>

          <div className="admin-content">
            {/* Recent Activities */}
            <div className="content-section">
              <h2>Recent Activities</h2>
              <div className="activities-list">
                {recentActivities.length === 0 ? (
                  <div className="no-activities">
                    <p>No recent activities</p>
                  </div>
                ) : (
                  recentActivities.map(activity => (
                    <div key={activity.id} className="activity-item">
                      <div className="activity-avatar">
                        {activity.user.charAt(0)}
                      </div>
                      <div className="activity-details">
                        <div className="activity-text">
                          <strong>{activity.user}</strong> {activity.action}
                        </div>
                        <div className="activity-time">{activity.time}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Admin Quick Actions */}
            <div className="content-section">
              <h2>Quick Management</h2>
              <div className="admin-actions">
                <button 
                  className="admin-action-btn primary"
                  onClick={() => navigate('/admin/users')}
                >
                  <span className="action-icon">👥</span>
                  <span>Manage Users</span>
                </button>
                <button 
                  className="admin-action-btn secondary"
                  onClick={() => navigate('/admin/tickets')}
                >
                  <span className="action-icon">🎫</span>
                  <span>View All Tickets</span>
                </button>
                <button 
                  className="admin-action-btn secondary"
                  onClick={() => navigate('/admin/analytics')}
                >
                  <span className="action-icon">📊</span>
                  <span>Analytics</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;