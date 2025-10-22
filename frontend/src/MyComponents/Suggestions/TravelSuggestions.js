// src/components/Suggestions/TravelSuggestions.jsx
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';

const TravelSuggestions = () => {
  const { api } = useAuth(); // Use api methods instead of direct fetch
  const [suggestions, setSuggestions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const categories = [
    { id: 'all', name: 'All Destinations' },
    { id: 'beach', name: '🏖️ Beach' },
    { id: 'mountain', name: '🏔️ Mountain' },
    { id: 'city', name: '🏙️ City' },
    { id: 'historical', name: '🏛️ Historical' },
    { id: 'adventure', name: '🧗 Adventure' },
    { id: 'romantic', name: '💖 Romantic' }
  ];

  useEffect(() => {
    fetchSuggestions();
  }, [selectedCategory]);

  const fetchSuggestions = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Use the api method from AuthContext which handles the endpoint correctly
      const response = await api.getSuggestions(selectedCategory === 'all' ? null : selectedCategory);
      
      // Check if response is OK before parsing JSON
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Server response (raw):', errorText.substring(0, 200));
        
        // If it's HTML, the endpoint might not exist - use demo data
        if (errorText.includes('<!DOCTYPE')) {
          throw new Error('Suggestions endpoint not available. Using demo data.');
        }
        
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        // Your backend returns data.suggestions, not data.destinations
        setSuggestions(data.suggestions || []);
      } else {
        throw new Error(data.error || 'Failed to fetch suggestions');
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setError(error.message);
      
      // Fallback to demo data if API fails
      if (error.message.includes('demo data')) {
        setSuggestions(getDemoSuggestions());
      }
    } finally {
      setLoading(false);
    }
  };

  // Demo data fallback in case the API endpoint doesn't exist
  const getDemoSuggestions = () => [
    {
      id: 1,
      name: 'Bali Paradise',
      description: 'Beautiful beaches and vibrant culture in Indonesia',
      category: 'beach',
      city: 'Denpasar',
      country: 'Indonesia',
      airport_code: 'DPS',
      average_price: 1200,
      best_season: 'April-October',
      image_url: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=400'
    },
    {
      id: 2,
      name: 'Swiss Alps Adventure',
      description: 'Breathtaking mountain views and outdoor activities',
      category: 'mountain',
      city: 'Interlaken',
      country: 'Switzerland',
      airport_code: 'ZRH',
      average_price: 1800,
      best_season: 'June-September',
      image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400'
    },
    {
      id: 3,
      name: 'Tokyo City Lights',
      description: 'Experience the futuristic city and rich traditions',
      category: 'city',
      city: 'Tokyo',
      country: 'Japan',
      airport_code: 'NRT',
      average_price: 1600,
      best_season: 'March-May, September-November',
      image_url: 'https://images.unsplash.com/photo-1540959733332-45d6d9c93d2a?w=400'
    },
    {
      id: 4,
      name: 'Rome Historical Tour',
      description: 'Walk through ancient history and enjoy Italian cuisine',
      category: 'historical',
      city: 'Rome',
      country: 'Italy',
      airport_code: 'FCO',
      average_price: 1100,
      best_season: 'April-June, September-October',
      image_url: 'https://images.unsplash.com/photo-1552832230-c0197dd311b5?w=400'
    },
    {
      id: 5,
      name: 'Costa Rica Rainforest',
      description: 'Wildlife encounters and eco-adventures',
      category: 'adventure',
      city: 'San José',
      country: 'Costa Rica',
      airport_code: 'SJO',
      average_price: 1400,
      best_season: 'December-April',
      image_url: 'https://images.unsplash.com/photo-1501594907352-04cda38ebc29?w=400'
    },
    {
      id: 6,
      name: 'Santorini Sunset',
      description: 'Stunning views and romantic getaways in Greece',
      category: 'romantic',
      city: 'Santorini',
      country: 'Greece',
      airport_code: 'JTR',
      average_price: 2000,
      best_season: 'April-October',
      image_url: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400'
    }
  ];

  const handleBookDestination = (destination) => {
    // This would typically navigate to booking page with pre-filled data
    alert(`Booking feature for ${destination.name} would open here!`);
  };

  // Filter suggestions by category for the demo data fallback
  const filteredSuggestions = selectedCategory === 'all' 
    ? suggestions 
    : suggestions.filter(suggestion => suggestion.category === selectedCategory);

  if (loading) {
    return (
      <div className="suggestions-page">
        <div className="loading-spinner">Loading destinations...</div>
      </div>
    );
  }

  return (
    <div className="suggestions-page">
      <div className="page-header">
        <h1>Travel Suggestions 💡</h1>
        <p>Discover amazing destinations tailored for you</p>
      </div>

      {error && !error.includes('demo data') && (
        <div className="error-message">
          Error: {error}
        </div>
      )}

      {error && error.includes('demo data') && (
        <div className="info-message">
          💡 Using demo data - Suggestions API is not available
        </div>
      )}

      <div className="category-filters">
        {categories.map(category => (
          <button
            key={category.id}
            className={`category-btn ${selectedCategory === category.id ? 'active' : ''}`}
            onClick={() => setSelectedCategory(category.id)}
          >
            {category.name}
          </button>
        ))}
      </div>

      <div className="suggestions-grid">
        {filteredSuggestions.length === 0 ? (
          <div className="no-suggestions">
            <div className="no-suggestions-icon">🌍</div>
            <h3>No destinations found</h3>
            <p>Try selecting a different category</p>
          </div>
        ) : (
          filteredSuggestions.map(destination => (
            <div key={destination.id} className="suggestion-card">
              <div className="suggestion-image">
                {destination.image_url ? (
                  <img src={destination.image_url} alt={destination.name} />
                ) : (
                  <div className="destination-placeholder">
                    {getDestinationEmoji(destination.category)}
                  </div>
                )}
              </div>
              <div className="suggestion-content">
                <h3>{destination.name}</h3>
                <p className="destination-location">
                  {destination.city}, {destination.country}
                  {destination.airport_code && ` (${destination.airport_code})`}
                </p>
                <p className="destination-description">
                  {destination.description}
                </p>
                <div className="destination-meta">
                  <div className="destination-category">
                    {getCategoryName(destination.category)}
                  </div>
                  {destination.best_season && (
                    <div className="best-season">
                      🌤️ Best: {destination.best_season}
                    </div>
                  )}
                </div>
                <div className="suggestion-footer">
                  <div className="destination-price">
                    From ${destination.average_price || destination.price}
                  </div>
                  <button 
                    className="book-destination-btn"
                    onClick={() => handleBookDestination(destination)}
                  >
                    Book Now
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

// Helper functions
const getDestinationEmoji = (category) => {
  const emojis = {
    beach: '🏖️',
    mountain: '🏔️',
    city: '🏙️',
    historical: '🏛️',
    adventure: '🧗',
    romantic: '💖'
  };
  return emojis[category] || '✈️';
};

const getCategoryName = (category) => {
  const names = {
    beach: 'Beach',
    mountain: 'Mountain',
    city: 'City',
    historical: 'Historical',
    adventure: 'Adventure',
    romantic: 'Romantic'
  };
  return names[category] || 'Destination';
};

export default TravelSuggestions;