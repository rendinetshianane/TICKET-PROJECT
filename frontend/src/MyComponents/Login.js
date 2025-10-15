import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { FaPlaneDeparture, FaEnvelope, FaLock, FaCheckCircle } from "react-icons/fa";

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post('http://localhost:5000/login', formData);
      login(response.data.user, response.data.token);
      navigate('/dashboard');
    } catch (error) {
      setError(error.response?.data?.error || 'Login failed. Please check your credentials.');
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
          <h1>SkyTickets</h1>
        </div>
        <h2>Track Your Flight Adventures</h2>
        <p>Log all your flight tickets in one place and never lose track of your travel history again.</p>

        <div className="features">
          <div className="feature"><FaCheckCircle /> <span>Track flight details and itineraries</span></div>
          <div className="feature"><FaCheckCircle /> <span>Store digital copies of your tickets</span></div>
          <div className="feature"><FaCheckCircle /> <span>Analyze your travel patterns</span></div>
          <div className="feature"><FaCheckCircle /> <span>Share your flight experiences</span></div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="right-panel">
        <h2>Welcome Back</h2>
        <p>Sign in to access your flight ticket log</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email Address</label>
            <div className="input-with-icon">
              <FaEnvelope />
              <input
                type="email"
                name="email"
                className="form-input"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="input-with-icon">
              <FaLock />
              <input
                type="password"
                name="password"
                className="form-input"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="options">
            <div className="remember-me">
              <input type="checkbox" id="remember" />
              <label>Remember me</label>
            </div>
            <div className="auth-link"> 
              <p> <Link to="/forgot">Forgot password?</Link> </p> 
            </div>
          </div>

          <button 
            type="submit" 
            className={`login-btn ${loading ? 'loading' : ''}`}
            disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        {error && <div className="error-message">{error}</div>}

        <div className="auth-link">
          <p>Back to <Link to="/">Home</Link></p>
          <p>Don't have an account? <Link to="/register">Create Account</Link></p>
        </div>
      </div>
    </div>
  );
};

export default Login;

