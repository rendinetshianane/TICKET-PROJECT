import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FaPlaneDeparture, FaEnvelope, FaLock, FaCheckCircle } from "react-icons/fa";

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { signIn } = useAuth(); // Use signIn instead of login

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    // Basic validation
    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      console.log('🔄 Attempting login...');
      const result = await signIn(formData.email, formData.password);
      
      console.log('✅ Login result:', result);
      
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ... rest of your component JSX remains the same
  return (
    <div className="container">
      {/* Left Panel */}
      <div className="left-panel">
        <div className="logo">
          <FaPlaneDeparture />
          <h1>TravelTix</h1>
        </div>
        <h2>Track Your Flight Adventures</h2>
        <p>Log all your flight tickets in one place and never lose track of your travel history again.</p>

        <div className="features">
          <div className="feature">
            <FaCheckCircle /> 
            <span>Track flight details and itineraries</span>
          </div>
          <div className="feature">
            <FaCheckCircle /> 
            <span>Store digital copies of your tickets</span>
          </div>
          <div className="feature">
            <FaCheckCircle /> 
            <span>Analyze your travel patterns</span>
          </div>
          <div className="feature">
            <FaCheckCircle /> 
            <span>Share your flight experiences</span>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="right-panel">
        <h2>Welcome Back</h2>
        <p>Sign in to access your flight ticket log</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <div className="input-with-icon">
              <FaEnvelope />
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
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <div className="input-with-icon">
              <FaLock />
              <input
                type="password"
                id="password"
                name="password"
                className="form-input"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                required
                disabled={loading}
                minLength="6"
              />
            </div>
          </div>

          <div className="options">
            <div className="remember-me">
              <input type="checkbox" id="remember" disabled={loading} />
              <label htmlFor="remember">Remember me</label>
            </div>
            <Link to="/forgot-password" className="forgot-password">
              Forgot password?
            </Link>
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
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="signup-link">
          Don't have an account? <Link to="/register">Sign up here</Link>
        </div>

        <div className="auth-link">
          <Link to="/">← Back to Home</Link>
        </div>
      </div>
    </div>
  );
};

export default Login;