// src/components/Auth/Register.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaPlaneDeparture, FaEnvelope, FaLock, FaUser, FaCheckCircle } from "react-icons/fa";

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  // In your Register component's handleSubmit function
const handleSubmit = async (e) => {
  e.preventDefault();
  setLoading(true);
  setError('');

  // Validation code remains the same...

  try {
    const result = await signUp(formData.email, formData.password, {
      firstName: formData.firstName,
      lastName: formData.lastName
    });

    if (result.success) {
      // This will automatically navigate to dashboard because of the login
      console.log('Registration successful!');
    } else {
      setError(result.error || 'Registration failed');
    }
  } catch (error) {
    console.error('Registration error:', error);
    setError('An unexpected error occurred. Please try again.');
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="container">
      {/* Left Panel */}
      <div className="left-panel">
        <div className="logo">
          <FaPlaneDeparture />
          <h1>TravelTix</h1>
        </div>
        <h2>Start Your Travel Journey</h2>
        <p>Join thousands of travelers managing their flight tickets and travel experiences in one place.</p>

        <div className="features">
          <div className="feature">
            <FaCheckCircle /> 
            <span>Easy ticket management</span>
          </div>
          <div className="feature">
            <FaCheckCircle /> 
            <span>Smart travel analytics</span>
          </div>
          <div className="feature">
            <FaCheckCircle /> 
            <span>Secure data storage</span>
          </div>
          <div className="feature">
            <FaCheckCircle /> 
            <span>Multi-device access</span>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="right-panel">
        <h2>Create Account</h2>
        <p>Join us and start tracking your flights</p>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="firstName">First Name</label>
              <div className="input-with-icon">
                <FaUser className="icon" />
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  className="form-input"
                  placeholder="Enter your first name"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  style={{ paddingLeft: '45px' }}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="lastName">Last Name</label>
              <div className="input-with-icon">
                <FaUser className="icon" />
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  className="form-input"
                  placeholder="Enter your last name"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  disabled={loading}
                  style={{ paddingLeft: '45px' }}
                />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-with-icon">
              <FaEnvelope className="icon" />
              <input
                type="email"
                id="email"
                name="email"
                className="form-input"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
                disabled={loading}
                style={{ paddingLeft: '45px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-with-icon">
              <FaLock className="icon" />
              <input
                type="password"
                id="password"
                name="password"
                className="form-input"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
                minLength="6"
                style={{ paddingLeft: '45px' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <div className="input-with-icon">
              <FaLock className="icon" />
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                className="form-input"
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
                disabled={loading}
                minLength="6"
                style={{ paddingLeft: '45px' }}
              />
            </div>
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            className={`login-btn ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Creating Account...
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <div className="signup-link">
          Already have an account? <Link to="/login">Sign in here</Link>
        </div>

        <div className="auth-link">
          <Link to="/">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;