require('dotenv').config();

const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret-key-change-in-production';

// Supabase configuration
const supabaseUrl = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;

// Validate credentials
if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials!');
  console.log('Please set VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your .env file');
  console.log('Get these from your Supabase project: Settings > API');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

app.use(cors());
app.use(express.json());

console.log('✅ Supabase client initialized successfully');

// Test database connection and tables
async function checkDatabase() {
  try {
    // Check if users table exists
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('id')
      .limit(1);
    
    if (usersError) {
      console.log('❌ Users table not found. Please create tables in Supabase.');
      console.log('💡 Run the SQL in the SQL Editor to create tables');
      return false;
    }

    console.log('✅ Database tables are ready!');
    return true;
  } catch (error) {
    console.log('❌ Database connection failed:', error.message);
    return false;
  }
}

// Check database on startup
checkDatabase().then(success => {
  if (success) {
    console.log('🚀 Database is ready for requests');
  } else {
    console.log('💡 Please create the tables in Supabase and restart the server');
  }
});

// In a real application, you would use a proper email service
// For demo purposes, we'll store reset tokens in memory (use Redis in production)
const passwordResetTokens = new Map();

// Simple email simulation (replace with actual email service in production)
const sendPasswordResetEmail = async (email, resetToken) => {
  const resetLink = `http://localhost:3000/reset-password?token=${resetToken}&email=${encodeURIComponent(email)}`;
  
  console.log('📧 Password Reset Email Simulation:');
  console.log('-----------------------------------');
  console.log(`To: ${email}`);
  console.log(`Subject: Reset Your Password`);
  console.log(`Message: Click the link to reset your password: ${resetLink}`);
  console.log(`Reset Token: ${resetToken}`);
  console.log('-----------------------------------');
  
  return true;
};

const sendPasswordChangedEmail = async (email) => {
  console.log('📧 Password Changed Email Simulation:');
  console.log('-----------------------------------');
  console.log(`To: ${email}`);
  console.log(`Subject: Your Password Has Been Changed`);
  console.log(`Message: Your password has been successfully changed. If you didn't make this change, please contact support immediately.`);
  console.log('-----------------------------------');
  
  return true;
};

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// Routes
app.get('/', (req, res) => {
  res.json({ 
    message: 'TravelTix API is running!',
    database: 'Supabase connected',
    version: '1.0.0'
  });
});

// 1. Register (Fixed for your Supabase schema)
app.post('/api/auth/register', async (req, res) => {
  try {
    const { firstName, lastName, email, password } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Check if user already exists
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Set role (first user becomes admin, others become clients)
    const { data: userCount, error: countError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    const role = userCount === 0 ? 'admin' : 'client';

    // Insert user
    const { data: user, error } = await supabase
      .from('users')
      .insert([
        {
          first_name: firstName,
          last_name: lastName,
          email: email,
          password: hashedPassword,
          role: role
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Registration error:', error);
      return res.status(400).json({ error: error.message });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role,
        firstName: user.first_name,
        lastName: user.last_name
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        firstName: user.first_name,
        lastName: user.last_name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 2. Login (Fixed for your Supabase schema)
// In your backend server.js, update the login endpoint:
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ 
        success: false,
        error: 'Email and password are required' 
      });
    }

    // Find user
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !user) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid email or password' 
      });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ 
        success: false,
        error: 'Invalid email or password' 
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role,
        firstName: user.first_name,
        lastName: user.last_name
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        firstName: user.first_name,  // Use the correct column names
        lastName: user.last_name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// 3. Forgot Password - Request reset token
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if user exists
    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, first_name, last_name')
      .eq('email', email)
      .single();

    if (error || !user) {
      // For security, don't reveal if email exists or not
      console.log(`Password reset requested for: ${email} (user not found)`);
      return res.json({ 
        message: 'If the email exists, a password reset link has been sent.'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const tokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour from now

    // Store token in memory (use Redis in production)
    passwordResetTokens.set(resetToken, {
      userId: user.id,
      email: user.email,
      expiresAt: tokenExpiry
    });

    // Send reset email
    const emailSent = await sendPasswordResetEmail(user.email, resetToken);

    if (!emailSent) {
      return res.status(500).json({ error: 'Failed to send reset email' });
    }

    console.log(`Password reset token generated for: ${user.email}`);
    
    res.json({ 
      success: true,
      message: 'If the email exists, a password reset link has been sent.'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 4. Reset Password - Validate token and set new password
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, newPassword, email } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    // Validate token
    const tokenData = passwordResetTokens.get(token);
    
    if (!tokenData) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    // Check if token is expired
    if (new Date() > tokenData.expiresAt) {
      passwordResetTokens.delete(token);
      return res.status(400).json({ error: 'Reset token has expired' });
    }

    // Optional: Verify email matches token (additional security)
    if (email && email !== tokenData.email) {
      return res.status(400).json({ error: 'Invalid reset token for this email' });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update user password in database
    const { error: updateError } = await supabase
      .from('users')
      .update({ password: hashedPassword })
      .eq('id', tokenData.userId);

    if (updateError) {
      console.error('Password update error:', updateError);
      return res.status(500).json({ error: 'Failed to update password' });
    }

    // Send confirmation email
    await sendPasswordChangedEmail(tokenData.email);

    // Remove used token
    passwordResetTokens.delete(token);

    console.log(`Password successfully reset for: ${tokenData.email}`);
    
    res.json({ 
      success: true,
      message: 'Password has been reset successfully. You can now login with your new password.' 
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 5. Validate Reset Token
app.post('/api/auth/validate-reset-token', async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Token is required' });
    }

    const tokenData = passwordResetTokens.get(token);
    
    if (!tokenData) {
      return res.status(400).json({ valid: false, error: 'Invalid reset token' });
    }

    // Check if token is expired
    if (new Date() > tokenData.expiresAt) {
      passwordResetTokens.delete(token);
      return res.status(400).json({ valid: false, error: 'Reset token has expired' });
    }

    res.json({ 
      valid: true,
      email: tokenData.email
    });
  } catch (error) {
    console.error('Validate token error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 6. Get User Tickets (Fixed for your schema)
app.get('/api/tickets', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const { data: tickets, error } = await supabase
      .from('tickets')
      .select(`
        *,
        airlines (*)
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Get tickets error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ 
      success: true,
      tickets: tickets || [] 
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 7. Create Ticket (Fixed for your schema)
app.post('/api/tickets', authenticateToken, async (req, res) => {
  try {
    const { 
      airline_id,
      ticket_number,
      departure_city,
      destination_city,
      departure_date,
      arrival_date,
      flight_number,
      seat_number,
      ticket_class,
      price,
      booking_reference,
      notes
    } = req.body;
    
    const userId = req.user.userId;

    const { data: ticket, error } = await supabase
      .from('tickets')
      .insert([
        {
          user_id: userId,
          airline_id,
          ticket_number: ticket_number || `TKT${Date.now()}`,
          departure_city,
          destination_city,
          departure_date,
          arrival_date,
          flight_number,
          seat_number,
          ticket_class: ticket_class || 'economy',
          price: parseFloat(price),
          booking_reference: booking_reference || `BR${Date.now()}`,
          notes,
          status: 'confirmed'
        }
      ])
      .select(`
        *,
        airlines (*)
      `)
      .single();

    if (error) {
      console.error('Create ticket error:', error);
      return res.status(400).json({ error: error.message });
    }

    // Log activity
    await supabase
      .from('user_activities')
      .insert([
        {
          user_id: userId,
          activity_type: 'ticket_booked',
          description: `Booked ticket to ${destination_city}`
        }
      ]);

    res.json({
      success: true,
      message: 'Ticket created successfully',
      ticket
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 8. Get User Stats for Dashboard
app.get('/api/user/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const { data: tickets, error } = await supabase
      .from('tickets')
      .select('status, price')
      .eq('user_id', userId);

    if (error) {
      console.error('Get stats error:', error);
      return res.status(400).json({ error: error.message });
    }

    const totalTickets = tickets?.length || 0;
    const confirmedTickets = tickets?.filter(t => t.status === 'confirmed').length || 0;
    const pendingTickets = tickets?.filter(t => t.status === 'pending').length || 0;
    const totalSpent = tickets?.reduce((sum, ticket) => sum + parseFloat(ticket.price || 0), 0) || 0;

    res.json({
      success: true,
      stats: {
        totalTickets,
        confirmedTickets,
        pendingTickets,
        totalSpent
      }
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 9. Get Travel Suggestions
app.get('/api/suggestions', async (req, res) => {
  try {
    const { category } = req.query;

    let query = supabase
      .from('travel_suggestions')
      .select('*')
      .eq('is_active', true);

    if (category && category !== 'all') {
      query = query.eq('category', category);
    }

    const { data: suggestions, error } = await query;

    if (error) {
      console.error('Get suggestions error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({
      success: true,
      suggestions: suggestions || []
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 10. Get Airlines
app.get('/api/airlines', async (req, res) => {
  try {
    const { data: airlines, error } = await supabase
      .from('airlines')
      .select('*')
      .order('name');

    if (error) {
      console.error('Get airlines error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({
      success: true,
      airlines: airlines || []
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 11. Update Ticket
app.put('/api/tickets/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const userId = req.user.userId;

    // Verify ticket belongs to user
    const { data: existingTicket, error: checkError } = await supabase
      .from('tickets')
      .select('user_id')
      .eq('id', id)
      .single();

    if (checkError || !existingTicket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    if (existingTicket.user_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { data: ticket, error } = await supabase
      .from('tickets')
      .update(updates)
      .eq('id', id)
      .select(`
        *,
        airlines (*)
      `)
      .single();

    if (error) {
      console.error('Update ticket error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({
      success: true,
      message: 'Ticket updated successfully',
      ticket
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 12. Delete Ticket
app.delete('/api/tickets/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    // Verify ticket belongs to user
    const { data: existingTicket, error: checkError } = await supabase
      .from('tickets')
      .select('user_id')
      .eq('id', id)
      .single();

    if (checkError || !existingTicket) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    if (existingTicket.user_id !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { error } = await supabase
      .from('tickets')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Delete ticket error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ 
      success: true,
      message: 'Ticket deleted successfully' 
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add these admin endpoints to your server.js

// Admin - Get All Tickets
app.get('/api/admin/tickets', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { data: tickets, error } = await supabase
      .from('tickets')
      .select(`
        *,
        airlines (*),
        users (first_name, last_name, email)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Get all tickets error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({
      success: true,
      tickets: tickets || []
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin - Get All Users
app.get('/api/admin/users', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { data: users, error } = await supabase
      .from('users')
      .select('id, first_name, last_name, email, role, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Get all users error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({
      success: true,
      users: users || []
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Admin - Analytics Dashboard
app.get('/api/admin/analytics', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    // Get total users count
    const { count: totalUsers, error: usersError } = await supabase
      .from('users')
      .select('*', { count: 'exact', head: true });

    // Get total tickets count
    const { count: totalTickets, error: ticketsError } = await supabase
      .from('tickets')
      .select('*', { count: 'exact', head: true });

    // Get revenue data
    const { data: allTickets, error: revenueError } = await supabase
      .from('tickets')
      .select('price');

    const totalRevenue = allTickets?.reduce((sum, ticket) => sum + parseFloat(ticket.price || 0), 0) || 0;

    // Get recent tickets (last 7 days)
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const { data: recentTickets, error: recentError } = await supabase
      .from('tickets')
      .select('*')
      .gte('created_at', weekAgo.toISOString())
      .order('created_at', { ascending: false })
      .limit(5);

    res.json({
      success: true,
      analytics: {
        totalUsers: totalUsers || 0,
        totalTickets: totalTickets || 0,
        totalRevenue: totalRevenue,
        recentActivity: recentTickets || []
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// Add this to your server.js
app.put('/api/admin/users/:id', authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const { id } = req.params;
    const { role } = req.body;

    const { data: user, error } = await supabase
      .from('users')
      .update({ role })
      .eq('id', id)
      .select('id, first_name, last_name, email, role, created_at')
      .single();

    if (error) {
      console.error('Update user error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({
      success: true,
      message: 'User role updated successfully',
      user
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});


// Add this to your server.js file - Analytics endpoint
app.get('/api/analytics', authenticateToken, async (req, res) => {
  try {
    const { period = 'monthly' } = req.query;
    console.log(`📊 Fetching analytics data for period: ${period}`);

    // Get total tickets count
    const { count: totalTickets, error: ticketsError } = await supabase
      .from('tickets')
      .select('*', { count: 'exact', head: true });

    if (ticketsError) {
      console.error('Tickets count error:', ticketsError);
    }

    // Get total revenue
    const { data: allTickets, error: revenueError } = await supabase
      .from('tickets')
      .select('price, destination_city, status, created_at');
    
    const totalRevenue = allTickets?.reduce((sum, ticket) => sum + parseFloat(ticket.price || 0), 0) || 0;

    if (revenueError) {
      console.error('Revenue error:', revenueError);
    }

    // Process destinations data
    const destinationStats = {};
    allTickets?.forEach(ticket => {
      const dest = ticket.destination_city || 'Unknown';
      if (!destinationStats[dest]) {
        destinationStats[dest] = { tickets: 0, revenue: 0 };
      }
      destinationStats[dest].tickets += 1;
      destinationStats[dest].revenue += parseFloat(ticket.price || 0);
    });

    const destinations = Object.entries(destinationStats)
      .map(([name, stats]) => ({
        name,
        tickets: stats.tickets,
        revenue: Math.round(stats.revenue)
      }))
      .sort((a, b) => b.tickets - a.tickets)
      .slice(0, 6);

    // Get popular destination
    const popularDestination = destinations.length > 0 ? destinations[0].name : 'None';

    // Get ticket status distribution
    const statusDistribution = allTickets?.reduce((acc, ticket) => {
      const status = ticket.status || 'confirmed';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {}) || {};

    const statusDataFormatted = Object.entries(statusDistribution).map(([name, value]) => ({
      name: name.charAt(0).toUpperCase() + name.slice(1),
      value
    }));

    // Generate monthly data
    const monthlyData = generateMonthlyData(period, allTickets || []);

    res.json({
      success: true,
      totalTickets: totalTickets || 0,
      totalRevenue: totalRevenue,
      destinations: destinations,
      statusData: statusDataFormatted,
      monthlyData: monthlyData,
      popularDestination: popularDestination
    });

  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Helper function to generate monthly data
function generateMonthlyData(period, tickets) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthlyStats = {};
  
  // If no tickets or no created_at dates, generate demo data
  if (!tickets || tickets.length === 0) {
    return [
      { month: 'Jan', tickets: 12, revenue: 2400 },
      { month: 'Feb', tickets: 18, revenue: 3600 },
      { month: 'Mar', tickets: 15, revenue: 3000 },
      { month: 'Apr', tickets: 22, revenue: 4400 },
      { month: 'May', tickets: 19, revenue: 3800 },
      { month: 'Jun', tickets: 25, revenue: 5000 }
    ];
  }

  tickets.forEach(ticket => {
    let date;
    if (ticket.created_at) {
      date = new Date(ticket.created_at);
    } else {
      // Fallback: use random dates for demo
      const randomMonth = Math.floor(Math.random() * 6); // Last 6 months
      date = new Date();
      date.setMonth(date.getMonth() - randomMonth);
    }
    
    const monthKey = `${months[date.getMonth()]} ${date.getFullYear()}`;
    
    if (!monthlyStats[monthKey]) {
      monthlyStats[monthKey] = { tickets: 0, revenue: 0 };
    }
    
    monthlyStats[monthKey].tickets += 1;
    monthlyStats[monthKey].revenue += parseFloat(ticket.price || 0);
  });

  // Convert to array and ensure we have data
  const result = Object.entries(monthlyStats)
    .map(([month, stats]) => ({
      month,
      tickets: stats.tickets,
      revenue: Math.round(stats.revenue)
    }))
    .sort((a, b) => {
      const monthsOrder = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const aMonth = a.month.split(' ')[0];
      const bMonth = b.month.split(' ')[0];
      return monthsOrder.indexOf(aMonth) - monthsOrder.indexOf(bMonth);
    });
}

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`✅ Supabase connected: ${supabaseUrl}`);
  console.log(`📊 Available API endpoints:`);
  console.log(`   ✅ Authentication: /api/auth/*`);
  console.log(`   ✅ Tickets: /api/tickets/*`);
  console.log(`   ✅ User: /api/user/*`);
  console.log(`   ✅ Admin: /api/admin/*`);
  console.log(`   ✅ Airlines & Suggestions: /api/airlines, /api/suggestions`);
});