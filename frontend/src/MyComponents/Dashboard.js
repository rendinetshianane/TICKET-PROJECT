import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [ticketForm, setTicketForm] = useState({
    flight_number: '',
    airline: '',
    destination: '',
    date: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('flight_number');
  const [tickets, setTickets] = useState([]);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalTickets: 0,
    recentTickets: 0,
    popularDestination: ''
  });

  const showMessage = (msg, type = 'success') => {
    setMessage(msg);
    setMessageType(type);
    setTimeout(() => setMessage(''), 5000);
  };

  const handleTicketChange = (e) => {
    setTicketForm({
      ...ticketForm,
      [e.target.name]: e.target.value
    });
  };

  const addTicket = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:5000/ticket', ticketForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      showMessage('🎉 Ticket added successfully!');
      setTicketForm({ flight_number: '', airline: '', destination: '', date: '' });
      // Refresh tickets and stats
      await viewAllTickets();
      await fetchStats();
    } catch (error) {
      showMessage('❌ Error adding ticket', 'error');
    } finally {
      setLoading(false);
    }
  };

  const searchTickets = async () => {
    if (!searchTerm.trim()) {
      showMessage('Please enter a search term', 'error');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const endpoint = searchType === 'flight_number' 
        ? `/ticket/${searchTerm}`
        : `/tickets/destination/${searchTerm}`;
      
      const response = await axios.get(`http://localhost:5000${endpoint}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setTickets(response.data.tickets || []);
      if (!response.data.tickets || response.data.tickets.length === 0) {
        showMessage('No tickets found matching your search', 'error');
      } else {
        showMessage(`Found ${response.data.tickets.length} ticket(s)`);
      }
    } catch (error) {
      showMessage('Error searching tickets', 'error');
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const viewAllTickets = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/tickets', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTickets(response.data.tickets || []);
      showMessage(`Showing all ${response.data.tickets?.length || 0} ticket(s)`);
    } catch (error) {
      showMessage('Error fetching tickets', 'error');
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:5000/tickets/stats', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setStats(response.data);
    } catch (error) {
      console.log('Could not fetch stats');
    }
  };

  const clearSearch = () => {
    setSearchTerm('');
    setTickets([]);
  };

  // Fetch initial data
  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="dashboard">
      {/* Decorative Elements */}
      <div className="pink-decoration decoration-1"></div>
      <div className="pink-decoration decoration-2"></div>

      <header className="dashboard-header">
        <div>
          <h1>🌸 Welcome back, {user?.name}!</h1>
          <p className="text-muted">Manage your flight tickets efficiently</p>
        </div>
        <button className="logout-btn" onClick={logout}>
          <i className="fas fa-sign-out-alt"></i> Logout
        </button>
      </header>

      <div className="dashboard-content">
        {/* Add Ticket Form */}
        <section className="form-section">
          <h2 className="section-title">
            <i className="fas fa-plus-circle"></i> Add New Flight Ticket
          </h2>
          <form className={`add-ticket-form ${loading ? 'loading' : ''}`} onSubmit={addTicket}>
            <div className="form-group">
              <div className="input-with-icon">
                <i className="fas fa-hashtag"></i>
                <input
                  type="text"
                  name="flight_number"
                  className="form-input"
                  placeholder="Flight Number (e.g., SA204)"
                  value={ticketForm.flight_number}
                  onChange={handleTicketChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>
            <div className="form-group">
              <div className="input-with-icon">
                <i className="fas fa-plane"></i>
                <input
                  type="text"
                  name="airline"
                  className="form-input"
                  placeholder="Airline (e.g., South African Airways)"
                  value={ticketForm.airline}
                  onChange={handleTicketChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>
            <div className="form-group">
              <div className="input-with-icon">
                <i className="fas fa-map-marker-alt"></i>
                <input
                  type="text"
                  name="destination"
                  className="form-input"
                  placeholder="Destination (e.g., Cape Town)"
                  value={ticketForm.destination}
                  onChange={handleTicketChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>
            <div className="form-group">
              <div className="input-with-icon">
                <i className="fas fa-calendar-alt"></i>
                <input
                  type="date"
                  name="date"
                  className="form-input"
                  value={ticketForm.date}
                  onChange={handleTicketChange}
                  required
                  disabled={loading}
                />
              </div>
            </div>
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? (
                <>
                  <div className="loading-spinner" style={{width: '20px', height: '20px', display: 'inline-block', marginRight: '10px'}}></div>
                  Adding...
                </>
              ) : (
                <>
                  <i className="fas fa-plus"></i> Add Ticket
                </>
              )}
            </button>
          </form>
        </section>

        {/* Search Tickets */}
        <section className="search-section">
          <h2 className="section-title">
            <i className="fas fa-search"></i> Search Tickets
          </h2>
          <div className="search-controls">
            <select 
              className="search-select"
              value={searchType} 
              onChange={(e) => setSearchType(e.target.value)}
              disabled={loading}
            >
              <option value="flight_number">Flight Number</option>
              <option value="destination">Destination</option>
              <option value="airline">Airline</option>
            </select>
            <input
              type="text"
              className="search-input"
              placeholder={`Search by ${searchType.replace('_', ' ')}...`}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && searchTickets()}
              disabled={loading}
            />
            <button className="search-btn" onClick={searchTickets} disabled={loading}>
              <i className="fas fa-search"></i> Search
            </button>
            <button className="secondary-btn" onClick={viewAllTickets} disabled={loading}>
              <i className="fas fa-list"></i> View All Tickets
            </button>
            <button className="secondary-btn" onClick={clearSearch} disabled={loading}>
              <i className="fas fa-times"></i> Clear
            </button>
          </div>
        </section>

        {/* Message */}
        {message && (
          <div className={`message ${messageType === 'error' ? 'error-message' : 'success-message'}`}>
            <i className={`fas ${messageType === 'error' ? 'fa-exclamation-triangle' : 'fa-check-circle'}`}></i>
            {message}
          </div>
        )}

        {/* Loading Spinner */}
        {loading && (
          <div className="loading-spinner"></div>
        )}

        {/* Tickets Table */}
        {tickets.length > 0 ? (
          <section className="tickets-section">
            <div className="flex-between">
              <h2 className="section-title">
                <i className="fas fa-ticket-alt"></i> Your Tickets ({tickets.length})
              </h2>
              <button className="secondary-btn" onClick={() => window.print()}>
                <i className="fas fa-print"></i> Print
              </button>
            </div>
            <div className="table-container">
              <table className="tickets-table">
                <thead>
                  <tr>
                    <th>Flight Number</th>
                    <th>Airline</th>
                    <th>Destination</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((ticket, index) => (
                    <tr key={ticket.id || index}>
                      <td>
                        <i className="fas fa-plane-departure" style={{color: 'var(--primary-pink)', marginRight: '8px'}}></i>
                        {ticket.flight_number}
                      </td>
                      <td>
                        <i className="fas fa-building" style={{color: 'var(--secondary-pink)', marginRight: '8px'}}></i>
                        {ticket.airline}
                      </td>
                      <td>
                        <i className="fas fa-map-marker-alt" style={{color: '#ff6b95', marginRight: '8px'}}></i>
                        {ticket.destination}
                      </td>
                      <td>
                        <i className="fas fa-calendar" style={{color: '#c2185b', marginRight: '8px'}}></i>
                        {new Date(ticket.date).toLocaleDateString('en-US', {
                          weekday: 'short',
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric'
                        })}
                      </td>
                      <td>
                        <span className="status-badge" style={{
                          background: 'var(--light-pink)',
                          color: 'var(--dark-pink)',
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '0.8rem',
                          fontWeight: '600'
                        }}>
                          <i className="fas fa-check-circle" style={{marginRight: '5px'}}></i>
                          Confirmed
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : !loading && (
          <section className="tickets-section">
            <div className="empty-state">
              <i className="fas fa-ticket-alt" style={{fontSize: '4rem', color: 'var(--secondary-pink)', marginBottom: '20px'}}></i>
              <h3 style={{color: 'var(--text-dark)', marginBottom: '10px'}}>No Tickets Found</h3>
              <p style={{color: 'var(--text-dark)', opacity: '0.7'}}>
                {searchTerm ? 'Try adjusting your search terms or' : 'Get started by adding your first flight ticket!'}
              </p>
              {!searchTerm && (
                <button className="login-btn" onClick={viewAllTickets} style={{marginTop: '20px', maxWidth: '200px'}}>
                  <i className="fas fa-sync-alt"></i> Refresh Tickets
                </button>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default Dashboard;