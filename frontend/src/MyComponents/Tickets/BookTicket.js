// src/components/Tickets/BookTicket.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const BookTicket = () => {
  const { user, api } = useAuth(); // Use the api methods from AuthContext
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    airline_id: '',
    flight_number: '',
    departure_city: 'New York',
    destination_city: '',
    departure_date: '',
    arrival_date: '',
    seat_number: '12A',
    ticket_class: 'economy',
    price: '',
    booking_reference: `BR${Date.now()}`,
    notes: ''
  });
  
  const [airlines, setAirlines] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAirlines();
  }, []);

  const fetchAirlines = async () => {
    try {
      const response = await api.getAirlines();
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      
      if (data.success) {
        setAirlines(data.airlines || []);
        if (data.airlines && data.airlines.length > 0) {
          setFormData(prev => ({ ...prev, airline_id: data.airlines[0].id }));
        }
      } else {
        throw new Error(data.error || 'Failed to fetch airlines');
      }
    } catch (error) {
      console.error('Error fetching airlines:', error);
      // Fallback to demo airlines
      setAirlines([
        { id: '1', name: 'Air France', code: 'AF' },
        { id: '2', name: 'Delta Airlines', code: 'DL' },
        { id: '3', name: 'Emirates', code: 'EK' },
        { id: '4', name: 'British Airways', code: 'BA' }
      ]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      // Validate required fields
      const requiredFields = ['airline_id', 'flight_number', 'destination_city', 'departure_date', 'price'];
      const missingFields = requiredFields.filter(field => !formData[field]);
      
      if (missingFields.length > 0) {
        throw new Error(`Missing required fields: ${missingFields.join(', ')}`);
      }

      // Prepare the data exactly as your backend expects
      const ticketData = {
        airline_id: formData.airline_id,
        flight_number: formData.flight_number,
        departure_city: formData.departure_city,
        destination_city: formData.destination_city,
        departure_date: formData.departure_date, // Just send the date string, backend will handle conversion
        arrival_date: formData.arrival_date || null,
        seat_number: formData.seat_number,
        ticket_class: formData.ticket_class,
        price: parseFloat(formData.price),
        booking_reference: formData.booking_reference,
        notes: formData.notes,
        // Don't send ticket_number - let backend generate it
        // Don't send status - backend sets default
      };

      console.log('📤 Submitting ticket data:', ticketData);

      // Use the api method from AuthContext which handles authentication
      const response = await api.createTicket(ticketData);
      
      console.log('📥 Response status:', response.status);

      if (!response.ok) {
        // Get the error message from the response
        const errorText = await response.text();
        console.error('Server error:', errorText);
        
        try {
          const errorData = JSON.parse(errorText);
          throw new Error(errorData.error || `Server returned ${response.status}`);
        } catch {
          throw new Error(`Server error: ${response.status}. ${errorText.substring(0, 200)}`);
        }
      }

      const data = await response.json();
      console.log('✅ Success data:', data);

      if (data.success) {
        alert('🎉 Ticket booked successfully!');
        navigate('/my-tickets');
      } else {
        throw new Error(data.error || 'Failed to book ticket');
      }

    } catch (error) {
      console.error('❌ Booking error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="book-ticket">
      <div className="page-header">
        <h1>Book a Ticket ✈️</h1>
        <p>Fill in the details to book your flight</p>
      </div>

      <div className="booking-form-container">
        <form onSubmit={handleSubmit} className="booking-form">
          {error && (
            <div className="error-message">
              ❌ Error: {error}
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label>Airline *</label>
              <select 
                name="airline_id" 
                value={formData.airline_id}
                onChange={handleInputChange}
                required
              >
                <option value="">Select Airline</option>
                {airlines.map(airline => (
                  <option key={airline.id} value={airline.id}>
                    {airline.name} {airline.code && `(${airline.code})`}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Flight Number *</label>
              <input
                type="text"
                name="flight_number"
                value={formData.flight_number}
                onChange={handleInputChange}
                required
                placeholder="e.g., AF123"
              />
            </div>

            <div className="form-group">
              <label>Departure City</label>
              <input
                type="text"
                name="departure_city"
                value={formData.departure_city}
                onChange={handleInputChange}
                placeholder="e.g., New York"
              />
            </div>

            <div className="form-group">
              <label>Destination City *</label>
              <input
                type="text"
                name="destination_city"
                value={formData.destination_city}
                onChange={handleInputChange}
                required
                placeholder="e.g., Paris, France"
              />
            </div>

            <div className="form-group">
              <label>Departure Date *</label>
              <input
                type="date"
                name="departure_date"
                value={formData.departure_date}
                onChange={handleInputChange}
                required
                min={new Date().toISOString().split('T')[0]}
              />
            </div>

            <div className="form-group">
              <label>Arrival Date</label>
              <input
                type="date"
                name="arrival_date"
                value={formData.arrival_date}
                onChange={handleInputChange}
                min={formData.departure_date}
              />
            </div>

            <div className="form-group">
              <label>Seat Number</label>
              <input
                type="text"
                name="seat_number"
                value={formData.seat_number}
                onChange={handleInputChange}
                placeholder="e.g., 12A"
              />
            </div>

            <div className="form-group">
              <label>Class</label>
              <select 
                name="ticket_class" 
                value={formData.ticket_class}
                onChange={handleInputChange}
              >
                <option value="economy">Economy</option>
                <option value="business">Business</option>
                <option value="first">First Class</option>
              </select>
            </div>

            <div className="form-group">
              <label>Price ($) *</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                required
                min="0"
                step="0.01"
                placeholder="0.00"
              />
            </div>

            <div className="form-group full-width">
              <label>Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                placeholder="Any additional notes..."
                rows="3"
              />
            </div>
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              className="cancel-btn"
              onClick={() => navigate('/dashboard')}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="submit-btn"
              disabled={loading}
            >
              {loading ? 'Booking...' : 'Book Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookTicket;