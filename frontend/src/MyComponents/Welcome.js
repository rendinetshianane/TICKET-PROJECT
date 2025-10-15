import React from 'react';
import { Link } from 'react-router-dom';
import './Welcome.css';

const Welcome = () => {
  return (
    <div className="welcome-container">
      {/* Background Animations */}
      <div className="floating-plane">✈️</div>
      <div className="floating-heart">💖</div>
      <div className="floating-star">⭐</div>
      
      <div className="welcome-content">
        {/* Header */}
        <header className="welcome-header">
          <h1 className="welcome-title">
            <span className="title-icon">🎫</span>
            SkyTickets
            <span className="title-icon">✈️</span>
          </h1>
          <p className="welcome-subtitle">Your Personal Flight Ticket Manager</p>
        </header>

        {/* Features Section */}
        <section className="features-section">
          <h2 className="features-title">Why Choose SkyTickets?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🔐</div>
              <h3>Secure Login</h3>
              <p>Your data is protected with industry-standard security</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">✈️</div>
              <h3>Easy Management</h3>
              <p>Add and organize all your flight tickets in one place</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🔍</div>
              <h3>Quick Search</h3>
              <p>Find tickets instantly by flight number or destination</p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Mobile Friendly</h3>
              <p>Access your tickets anywhere, on any device</p>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="how-it-works">
          <h2 className="works-title">How It Works</h2>
          <div className="steps-container">
            <div className="step">
              <div className="step-number">1</div>
              <div className="step-content">
                <h3>Create Account</h3>
                <p>Sign up with your email and personal details</p>
              </div>
            </div>
            
            <div className="step">
              <div className="step-number">2</div>
              <div className="step-content">
                <h3>Add Tickets</h3>
                <p>Enter your flight details quickly and easily</p>
              </div>
            </div>
            
            <div className="step">
              <div className="step-number">3</div>
              <div className="step-content">
                <h3>Search & View</h3>
                <p>Find and manage your tickets effortlessly</p>
              </div>
            </div>
          </div>
        </section>

        {/* Call to Action */}
        <section className="cta-section">
          <h2 className="cta-title">Ready to Organize Your Flights?</h2>
          <p className="cta-subtitle">Join thousands of travelers managing their tickets with ease</p>
          
          <div className="cta-buttons">
            <Link to="/register" className="cta-btn primary">
              Get Started Free
            </Link>
            <Link to="/login" className="cta-btn secondary">
              I Have an Account
            </Link>
          </div>
          
          <div className="stats">
            <div className="stat">
              <div className="stat-number">10K+</div>
              <div className="stat-label">Tickets Managed</div>
            </div>
            <div className="stat">
              <div className="stat-number">5K+</div>
              <div className="stat-label">Happy Travelers</div>
            </div>
            <div className="stat">
              <div className="stat-number">99%</div>
              <div className="stat-label">Satisfaction Rate</div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="welcome-footer">
          <p>© 2025 SkyTickets. Made with 💖 for travelers worldwide.</p>
        </footer>
      </div>
    </div>
  );
};

export default Welcome;