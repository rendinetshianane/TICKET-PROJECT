import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaPlane, FaUser, FaEnvelope, FaLock, FaCheckCircle,FaIdCard } from 'react-icons/fa';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    id_number: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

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
      const response = await axios.post('http://localhost:5000/register', formData);
      alert('🎉 Registration successful! Please login.');
      navigate('/login');
    } catch (error) {
      setError(error.response?.data?.error || 'Registration failed. Please try again.');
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
        <h2>Track Your Flight Adventures</h2>
        <p>Join SkyTickets and log all your flights in one secure place.</p>

        <div className="features">
          <div className="feature"><FaCheckCircle /> Organize your flight records</div>
          <div className="feature"><FaCheckCircle /> Access your itinerary anywhere</div>
          <div className="feature"><FaCheckCircle /> Stay updated on your travels</div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="right-panel">
        <h2>Create an Account</h2>
        <p>Join SkyTickets and start tracking your adventures.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Full Name</label>
            <div className="input-with-icon">
              <FaUser />
              <input
                type="text"
                name="name"
                className="form-input"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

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
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Confirm Password</label>
            <div className="input-with-icon">
              <FaLock />
              <input
                type="password"
                name="confirmPassword"
                className='form-input'
                placeholder="Confirm your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>ID Number</label>
            <div className="input-with-icon">
              <FaIdCard />
              <input
                type="text"
                name="id_number"
                className="form-input"
                placeholder="Enter your ID number"
                value={formData.id_number}
                onChange={handleChange}
                required
              />
            </div>
        </div>

          <div className="options">
            <label className="remember-me">
              <input
                type="checkbox"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
                required
              /> I agree to the Terms & Conditions
            </label>
          </div>

          <button 
          type="submit" 
          className={`login-btn ${loading ? 'loading' : ''}`}
          disabled={loading}
        >
          {loading ? 'Creating Account...' : 'Register Now'}
        </button>

        </form>
        {error && <div className="error-message">{error}</div>}
      
      <div className="signUp-link">
        <p>Back to <Link to="/">Home</Link></p>

        <p>Already have an account? <Link to="/login">Sign In</Link></p>
      </div>
      </div>
    </div>
  );
};
export default Register;

