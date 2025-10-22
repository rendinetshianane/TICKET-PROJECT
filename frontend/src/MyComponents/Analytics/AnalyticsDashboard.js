// src/components/Analytics/AnalyticsDashboard.jsx
import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  PieChart, Pie, Cell, LineChart, Line, ResponsiveContainer 
} from 'recharts';
import { useAuth } from '../../context/AuthContext';

const AnalyticsDashboard = () => {
  const {api, getAuthHeaders, API_BASE_URL } = useAuth();
  const [timeRange, setTimeRange] = useState('monthly');
  const [analyticsData, setAnalyticsData] = useState({
    totalTickets: 0,
    totalRevenue: 0,
    destinations: [],
    statusData: [],
    monthlyData: [],
    popularDestination: ''
  });
  const [loading, setLoading] = useState(true);

  const COLORS = ['var(--accent)', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  useEffect(() => {
    fetchAnalyticsData();
  }, [timeRange]);

  // Update the fetchAnalyticsData function in your AnalyticsDashboard:
const fetchAnalyticsData = async () => {
  try {
    setLoading(true);
    
    // Use the api method from AuthContext
    const response = await api.getAnalytics(timeRange);
    
    console.log('📡 Analytics response status:', response.status);
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to fetch analytics: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    console.log('✅ Analytics data:', data);
    
    if (data.success) {
      setAnalyticsData(data);
    } else {
      throw new Error(data.error || 'Failed to fetch analytics');
    }
  } catch (error) {
    console.error('❌ Error fetching analytics:', error);
    alert('Error loading analytics data: ' + error.message);
  } finally {
    setLoading(false);
  }
};

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="custom-tooltip">
          <p className="tooltip-label">{label}</p>
          {payload.map((entry, index) => (
            <p key={index} className="tooltip-item" style={{ color: entry.color }}>
              {entry.name}: {typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <div className="analytics-dashboard">
        <div className="analytics-header">
          <h1>Analytics Dashboard</h1>
          <p>Loading analytics data...</p>
        </div>
        <div className="loading-spinner">📊</div>
      </div>
    );
  }

  return (
    <div className="analytics-dashboard">
      <div className="analytics-header">
        <div className="header-content">
          <h1>Analytics Dashboard</h1>
          <p>Track your travel ticket performance and insights</p>
        </div>
        <div className="time-range-selector">
          <label>Time Range:</label>
          <select 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
            className="time-range-select"
          >
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
          </select>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">🎫</div>
          <div className="stat-content">
            <h3>Total Tickets</h3>
            <div className="stat-number">{analyticsData.totalTickets}</div>
            <div className="stat-trend positive">All time bookings</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>Total Revenue</h3>
            <div className="stat-number">${analyticsData.totalRevenue?.toLocaleString()}</div>
            <div className="stat-trend positive">Completed trips</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏆</div>
          <div className="stat-content">
            <h3>Popular Destination</h3>
            <div className="stat-number">{analyticsData.popularDestination}</div>
            <div className="stat-trend">Most booked</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📈</div>
          <div className="stat-content">
            <h3>Growth Rate</h3>
            <div className="stat-number">+15%</div>
            <div className="stat-trend positive">This month</div>
          </div>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <div className="chart-header">
            <h3>Tickets by Destination</h3>
            <span className="chart-subtitle">Top destinations</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData.destinations}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" />
              <XAxis 
                dataKey="name" 
                stroke="var(--text-dark)"
                fontSize={12}
              />
              <YAxis 
                stroke="var(--text-dark)"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar 
                dataKey="tickets" 
                fill="var(--accent)" 
                name="Tickets Sold"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3>Ticket Status Distribution</h3>
            <span className="chart-subtitle">Current status overview</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={analyticsData.statusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {analyticsData.statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3>Monthly Performance</h3>
            <span className="chart-subtitle">Tickets vs Revenue</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analyticsData.monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" />
              <XAxis 
                dataKey="month" 
                stroke="var(--text-dark)"
                fontSize={12}
              />
              <YAxis 
                stroke="var(--text-dark)"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="tickets" 
                stroke="var(--accent)" 
                name="Tickets"
                strokeWidth={2}
                dot={{ fill: 'var(--accent)', strokeWidth: 2, r: 4 }}
              />
              <Line 
                type="monotone" 
                dataKey="revenue" 
                stroke="#00C49F" 
                name="Revenue ($)"
                strokeWidth={2}
                dot={{ fill: '#00C49F', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <div className="chart-header">
            <h3>Revenue by Destination</h3>
            <span className="chart-subtitle">Revenue comparison</span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={analyticsData.destinations}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" />
              <XAxis 
                dataKey="name" 
                stroke="var(--text-dark)"
                fontSize={12}
              />
              <YAxis 
                stroke="var(--text-dark)"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar 
                dataKey="tickets" 
                fill="#00C49F" 
                name="Revenue Potential"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;