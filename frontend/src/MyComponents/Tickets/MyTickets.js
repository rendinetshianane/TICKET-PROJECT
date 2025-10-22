// src/components/Tickets/MyTickets.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const MyTickets = () => {
  const { api } = useAuth(); // Use api methods from AuthContext
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      setError('');
      
      console.log('🔍 Fetching tickets...');
      
      // Use the api method from AuthContext
      const response = await api.getTickets();
      
      console.log('📡 Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Error response:', errorText);
        throw new Error(`Failed to fetch tickets: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Tickets data received:', data);
      
      if (data.success) {
        setTickets(data.tickets || []);
        console.log(`✅ Loaded ${data.tickets?.length || 0} tickets`);
      } else {
        throw new Error(data.error || 'Failed to fetch tickets');
      }
    } catch (error) {
      console.error('💥 Error fetching tickets:', error);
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

  // Get airline name from the joined data
  const getAirlineName = (ticket) => {
    return ticket.airlines?.name || ticket.airline || 'Unknown Airline';
  };

  // Filter tickets based on search and filter
  const filteredTickets = tickets.filter(ticket => {
    const matchesFilter = filter === 'all' || ticket.status === filter;
    const destination = ticket.destination_city || ticket.destination || '';
    const airline = getAirlineName(ticket);
    
    const matchesSearch = 
      destination.toLowerCase().includes(searchTerm.toLowerCase()) ||
      airline.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (ticket.flight_number && ticket.flight_number.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="my-tickets">
        <div className="loading-spinner">Loading tickets...</div>
      </div>
    );
  }

  return (
    <div className="my-tickets">
      <div className="page-header">
        <h1>My Tickets 🎫</h1>
        <p>Manage and view your travel bookings</p>
      </div>

      {error && (
        <div className="error-message">
          ❌ {error}
          <button 
            onClick={fetchTickets} 
            style={{ marginLeft: '10px', padding: '5px 10px' }}
          >
            Retry
          </button>
        </div>
      )}

      <div className="tickets-controls">
        <div className="search-box">
          <input
            type="text"
            placeholder="Search destinations, airlines, or flight numbers..."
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

        <button className="refresh-btn" onClick={fetchTickets}>
          Refresh
        </button>
      </div>

      <div className="tickets-container">
        {filteredTickets.length === 0 ? (
          <div className="no-tickets">
            <div className="no-tickets-icon">🎫</div>
            <h3>No tickets found</h3>
            <p>
              {tickets.length === 0 
                ? "You haven't booked any tickets yet." 
                : "Try adjusting your search or filter criteria."
              }
            </p>
            {tickets.length === 0 && (
              <button 
                className="book-first-btn"
                onClick={() => window.location.href = '/book-ticket'}
              >
                Book Your First Ticket
              </button>
            )}
          </div>
        ) : (
          filteredTickets.map(ticket => (
            <div key={ticket.id} className="ticket-card detailed">
              <div className="ticket-header">
                <div className="ticket-airline">
                  <span className="airline-logo">✈️</span>
                  {getAirlineName(ticket)} - {ticket.flight_number}
                  {ticket.ticket_number && ` (${ticket.ticket_number})`}
                </div>
                <div className={`ticket-status-badge ${ticket.status}`}>
                  {ticket.status}
                </div>
              </div>

              <div className="ticket-destination">
                <h3>
                  {ticket.departure_city || 'Unknown'} → {ticket.destination_city || 'Unknown'}
                </h3>
                <div className="travel-dates">
                  <span>Depart: {formatDate(ticket.departure_date)}</span>
                  {ticket.arrival_date && (
                    <span>Arrive: {formatDate(ticket.arrival_date)}</span>
                  )}
                </div>
              </div>

              <div className="ticket-details">
                <div className="detail-item">
                  <label>Class:</label>
                  <span>{ticket.ticket_class || 'Economy'}</span>
                </div>
                <div className="detail-item">
                  <label>Seat:</label>
                  <span>{ticket.seat_number || 'Not assigned'}</span>
                </div>
                <div className="detail-item">
                  <label>Price:</label>
                  <span className="ticket-price">${ticket.price || '0.00'}</span>
                </div>
                {ticket.booking_reference && (
                  <div className="detail-item">
                    <label>Booking Ref:</label>
                    <span>{ticket.booking_reference}</span>
                  </div>
                )}
              </div>

              {ticket.notes && (
                <div className="ticket-notes">
                  <label>Notes:</label>
                  <p>{ticket.notes}</p>
                </div>
              )}

              <div className="ticket-actions">
                <select 
                  value={ticket.status || 'confirmed'}
                  onChange={(e) => handleStatusUpdate(ticket.id, e.target.value)}
                  className="status-select"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                
                <button 
                  className="view-details-btn"
                  onClick={() => alert(`Ticket details for ${ticket.flight_number}`)}
                >
                  View Details
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MyTickets;