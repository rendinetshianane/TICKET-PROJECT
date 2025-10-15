import React, { useState } from 'react';
import { FaPlane, FaEnvelope, FaCheckCircle } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Forgot = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await axios.post('http://localhost:5000/forgot-password', {
        email
      });

      setMessage(response.data.message);
      setMessageType('success');
      
    } catch (error) {
      setMessage(error.response?.data?.error || 'Failed to send reset link');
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
          <FaPlane />
          <h1>SkyTickets</h1>
        </div>
        <h2>Forgot Your Password?</h2>
        <p>We'll help you regain access to your SkyTickets account securely.</p>

        <div className="features">
          <div className="feature"><FaCheckCircle /> Secure reset process</div>
          <div className="feature"><FaCheckCircle /> Fast and easy recovery</div>
          <div className="feature"><FaCheckCircle /> Privacy guaranteed</div>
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
            <label>Email Address</label>
            <div className="input-with-icon">
              <FaEnvelope />
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={loading}
              />
            </div>
          </div>

          <button 
            type="submit" 
            className="login-btn"
            disabled={loading}
          >
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>

          <div className="signup-link">
            Remember your password? <Link to="/login">Sign in</Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Forgot;