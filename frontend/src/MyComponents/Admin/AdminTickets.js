// src/components/Admin/AdminTickets.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const AdminTickets = () => {
  const { api } = useAuth(); // Use api methods from AuthContext
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAllTickets();
  }, []);

  const fetchAllTickets = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('🔍 Fetching all tickets...');
      
      const response = await api.getAdminTickets();
      
      console.log('📡 Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Failed to fetch tickets: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      console.log('✅ Tickets data:', data);
      
      if (data.success) {
        setTickets(data.tickets || []);
        console.log(`✅ Loaded ${data.tickets?.length || 0} tickets`);
      } else {
        throw new Error(data.error || 'Failed to fetch tickets');
      }
    } catch (error) {
      console.error('❌ Error fetching tickets:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (ticketId, newStatus) => {
    try {
      const response = await api.updateTicket(ticketId, { status: newStatus });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update ticket');
      }

      const data = await response.json();

      if (data.success) {
        // Update local state
        setTickets(tickets.map(ticket => 
          ticket.id === ticketId ? { ...ticket, status: newStatus } : ticket
        ));
        
        alert('Ticket status updated successfully');
      } else {
        throw new Error(data.error || 'Failed to update ticket');
      }
    } catch (error) {
      console.error('Error updating ticket:', error);
      alert('Error updating ticket: ' + error.message);
    }
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  // Get user name from joined data
  const getUserName = (ticket) => {
    if (ticket.users) {
      return `${ticket.users.first_name || ''} ${ticket.users.last_name || ''}`.trim() || 'Unknown User';
    }
    return 'Unknown User';
  };

  // Get airline name from joined data
  const getAirlineName = (ticket) => {
    return ticket.airlines?.name || 'Unknown Airline';
  };

  // Get destination
  const getDestination = (ticket) => {
    return ticket.destination_city || 'Unknown';
  };

  // Filter tickets based on search and filter
  const filteredTickets = tickets.filter(ticket => {
    const matchesFilter = filter === 'all' || ticket.status === filter;
    const userName = getUserName(ticket).toLowerCase();
    const destination = getDestination(ticket).toLowerCase();
    const airline = getAirlineName(ticket).toLowerCase();
    const flightNumber = (ticket.flight_number || '').toLowerCase();
    
    const matchesSearch = 
      destination.includes(searchTerm.toLowerCase()) ||
      airline.includes(searchTerm.toLowerCase()) ||
      userName.includes(searchTerm.toLowerCase()) ||
      flightNumber.includes(searchTerm.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="admin-tickets">
        <div className="loading-spinner">Loading all tickets...</div>
      </div>
    );
  }

  return (
    <div className="admin-tickets">
      <div className="page-header">
        <h1>All Tickets 🎫</h1>
        <p>Manage all ticket bookings in the system</p>
      </div>

      {error && (
        <div className="error-message">
          ❌ Error: {error}
          <button 
            onClick={fetchAllTickets}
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
            placeholder="Search users, destinations, airlines, or flight numbers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        <div className="filter-buttons">
          {['all', 'confirmed', 'pending', 'cancelled'].map(status => (
            <button
              key={status}
              className={`filter-btn ${filter === status ? 'active' : ''}`}
              onClick={() => setFilter(status)}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        <button className="refresh-btn" onClick={fetchAllTickets}>
          Refresh
        </button>
      </div>

      <div className="tickets-table-container">
        {filteredTickets.length === 0 ? (
          <div className="no-data">
            <div className="no-data-icon">📊</div>
            <h3>No tickets found</h3>
            <p>
              {tickets.length === 0 
                ? "No tickets have been booked yet." 
                : "No tickets match your current filters."
              }
            </p>
          </div>
        ) : (
          <table className="tickets-table">
            <thead>
              <tr>
                <th>Ticket ID</th>
                <th>User</th>
                <th>From → To</th>
                <th>Airline</th>
                <th>Flight</th>
                <th>Departure</th>
                <th>Status</th>
                <th>Price</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTickets.map(ticket => (
                <tr key={ticket.id}>
                  <td className="ticket-id">#{ticket.ticket_number || ticket.id.slice(-8)}</td>
                  <td className="user-info">
                    <div className="user-avatar-small">
                      {getUserName(ticket).charAt(0) || 'U'}
                    </div>
                    <div>
                      <div className="user-name">{getUserName(ticket)}</div>
                      <div className="user-email">{ticket.users?.email || ''}</div>
                    </div>
                  </td>
                  <td>
                    {ticket.departure_city || 'Unknown'} → {getDestination(ticket)}
                  </td>
                  <td>{getAirlineName(ticket)}</td>
                  <td>{ticket.flight_number || 'N/A'}</td>
                  <td>{formatDate(ticket.departure_date)}</td>
                  <td>
                    <select 
                      value={ticket.status || 'confirmed'}
                      onChange={(e) => handleStatusUpdate(ticket.id, e.target.value)}
                      className={`status-select ${ticket.status}`}
                    >
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                  <td>${ticket.price || '0.00'}</td>
                  <td>
                    <button 
                      className="action-btn view"
                      onClick={() => alert(`Ticket Details:\nUser: ${getUserName(ticket)}\nFlight: ${ticket.flight_number}\nFrom: ${ticket.departure_city}\nTo: ${getDestination(ticket)}`)}
                    >
                      View
                    </button>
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

export default AdminTickets;