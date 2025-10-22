// src/components/Admin/AdminUsers.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const AdminUsers = () => {
  const { api } = useAuth(); // Use api methods from AuthContext
  const [users, setUsers] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAllUsers();
  }, []);

  const fetchAllUsers = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('🔍 Fetching all users...');
      
      const response = await api.getAdminUsers();
      
      console.log('📡 Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch users: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Users data:', data);
      
      if (data.success) {
        setUsers(data.users || []);
        console.log(`✅ Loaded ${data.users?.length || 0} users`);
      } else {
        throw new Error(data.error || 'Failed to fetch users');
      }
    } catch (error) {
      console.error('❌ Error fetching users:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleUpdate = async (userId, newRole) => {
    try {
      // Use the update user endpoint (you'll need to add this to your backend)
      const response = await fetch(`http://localhost:5000/api/admin/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update user role');
      }

      const data = await response.json();

      if (data.success) {
        // Update local state
        setUsers(users.map(user => 
          user.id === userId ? { ...user, role: newRole } : user
        ));
        
        alert('User role updated successfully');
      } else {
        throw new Error(data.error || 'Failed to update user role');
      }
    } catch (error) {
      console.error('Error updating user role:', error);
      alert('Error updating user role: ' + error.message);
    }
  };

  // Get user's full name
  const getUserName = (user) => {
    return `${user.first_name || ''} ${user.last_name || ''}`.trim() || 'Unknown User';
  };

  // Get user's initials for avatar
  const getUserInitials = (user) => {
    const firstName = user.first_name || '';
    const lastName = user.last_name || '';
    return `${firstName.charAt(0)}${lastName.charAt(0)}` || 'U';
  };

  const filteredUsers = users.filter(user => {
    const userName = getUserName(user).toLowerCase();
    const userEmail = (user.email || '').toLowerCase();
    const search = searchTerm.toLowerCase();
    
    return userName.includes(search) || userEmail.includes(search);
  });

  if (loading) {
    return (
      <div className="admin-users">
        <div className="loading-spinner">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="admin-users">
      <div className="page-header">
        <h1>User Management 👥</h1>
        <p>Manage all users in the system</p>
      </div>

      {error && (
        <div className="error-message">
          ❌ Error: {error}
          <button 
            onClick={fetchAllUsers}
            style={{ marginLeft: '10px', padding: '5px 10px' }}
          >
            Retry
          </button>
        </div>
      )}

      <div className="admin-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <button className="refresh-btn" onClick={fetchAllUsers}>
          Refresh
        </button>
      </div>

      <div className="users-table-container">
        {filteredUsers.length === 0 ? (
          <div className="no-data">
            <div className="no-data-icon">👥</div>
            <h3>No users found</h3>
            <p>
              {users.length === 0 
                ? "No users registered yet." 
                : "No users match your search criteria."
              }
            </p>
          </div>
        ) : (
          <table className="users-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Tickets</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td className="user-info">
                    <div className="user-avatar-small">
                      {getUserInitials(user)}
                    </div>
                    <div>
                      <div className="user-name">{getUserName(user)}</div>
                      <div className="user-id">ID: {user.id.slice(-8)}</div>
                    </div>
                  </td>
                  <td>{user.email}</td>
                  <td>
                    <select 
                      value={user.role || 'client'}
                      onChange={(e) => handleRoleUpdate(user.id, e.target.value)}
                      className={`role-select ${user.role}`}
                    >
                      <option value="client">Client</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td>
                    <span className="ticket-count">
                      {/* You can add ticket count here if you have that data */}
                      -
                    </span>
                  </td>
                  <td>
                    {user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button 
                        className="action-btn view"
                        onClick={() => alert(`User Details:\nName: ${getUserName(user)}\nEmail: ${user.email}\nRole: ${user.role}\nJoined: ${user.created_at ? new Date(user.created_at).toLocaleDateString() : 'N/A'}`)}
                      >
                        View
                      </button>
                      <button 
                        className="action-btn message"
                        onClick={() => alert(`Message feature for ${getUserName(user)} would open here`)}
                      >
                        Message
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

     
        
    </div>
  );
};

export default AdminUsers;