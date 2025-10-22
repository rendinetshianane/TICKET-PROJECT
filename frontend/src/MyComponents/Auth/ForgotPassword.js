import React, { useState } from 'react';
import { FaPlaneDeparture, FaEnvelope, FaCheckCircle } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import axios from 'axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await axios.post('http://localhost:5000/api/auth/forgot-password', {
        email
      });

      setMessage(response.data.message || 'Password reset link sent to your email');
      setMessageType('success');
      
    } catch (error) {
      setMessage(error.response?.data?.error || error.response?.data?.message || 'Failed to send reset link. Please try again.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      {/* LEFT PANEL */}
      <div className="left-panel">
        <div className="logo">
          <FaPlaneDeparture />
          <h1>TravelTix</h1>
        </div>
        <h2>Forgot Your Password?</h2>
        <p>We'll help you regain access to your TravelTix account securely.</p>

        <div className="features">
          <div className="feature">
            <FaCheckCircle /> 
            <span>Secure reset process</span>
          </div>
          <div className="feature">
            <FaCheckCircle /> 
            <span>Fast and easy recovery</span>
          </div>
          <div className="feature">
            <FaCheckCircle /> 
            <span>Privacy guaranteed</span>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="right-panel">
        <h2>Reset Password</h2>
        <p>Enter your email and we'll send you a link to reset your password.</p>

        {message && (
          <div className={`message ${messageType === 'error' ? 'error-message' : 'success-message'}`}>
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-with-icon">
              <FaEnvelope className="icon" />
              <input
                type="email"
                id="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
                style={{ paddingLeft: '45px' }}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className={`login-btn ${loading ? 'loading' : ''}`}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Sending...
              </>
            ) : (
              'Send Reset Link'
            )}
          </button>

          <div className="signup-link">
            Remember your password? <Link to="/login">Sign in</Link>
          </div>

          <div className="auth-link">
            <Link to="/">← Back to Home</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ForgotPassword;