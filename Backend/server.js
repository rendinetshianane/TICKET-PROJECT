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
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

// Validate credentials
if (!supabaseUrl || !supabaseKey) {
  console.error('❌ Missing Supabase credentials!');
  console.log('Please set SUPABASE_URL and SUPABASE_KEY in your .env file');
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
      .select('count')
      .limit(1);
    
    if (usersError) {
      console.log('❌ Users table not found. Please create tables in Supabase.');
      console.log('💡 Run the SQL in the SQL Editor to create tables');
      return false;
    }

    // Check if tickets table exists
    const { data: ticketsData, error: ticketsError } = await supabase
      .from('tickets')
      .select('count')
      .limit(1);

    if (ticketsError) {
      console.log('❌ Tickets table not found. Please create tables in Supabase.');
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
  
  // In production, use a service like:
  // - SendGrid
  // - Mailgun
  // - AWS SES
  // - Nodemailer with Gmail/etc.
  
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
    message: 'Ticket App API is running!',
    database: 'Check console for table status',
    features: ['register', 'login', 'forgot-password', 'reset-password', 'tickets']
  });
});

// 1. Register
app.post('/register', async (req, res) => {
  try {
    const { name, email, password, id_number } = req.body;

    // Check if user already exists
    const { data: existingUser, error: checkError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (existingUser) {
      return res.status(400).json({ error: 'User already exists' });
    }

    if (checkError && checkError.code !== 'PGRST116') {
      // PGRST116 means no rows returned, which is fine for new users
      console.error('Check user error:', checkError);
      return res.status(500).json({ error: 'Database error' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Insert user
    const { data: user, error } = await supabase
      .from('users')
      .insert([
        {
          name,
          email,
          password: hashedPassword,
          id_number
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
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'User registered successfully',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 2. Login
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return res.status(400).json({ error: 'Invalid credentials' });
      }
      console.error('Login error:', error);
      return res.status(400).json({ error: error.message });
    }

    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 3. Forgot Password - Request reset token
app.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Check if user exists
    const { data: user, error } = await supabase
      .from('users')
      .select('id, email, name')
      .eq('email', email)
      .single();

    if (error || !user) {
      // For security, don't reveal if email exists or not
      console.log(`Password reset requested for: ${email} (user ${user ? 'exists' : 'not found'})`);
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
      message: 'If the email exists, a password reset link has been sent.',
      // In production, don't send the token in response
      demoToken: process.env.NODE_ENV === 'development' ? resetToken : undefined
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 4. Reset Password - Validate token and set new password
app.post('/reset-password', async (req, res) => {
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

    // Also clean up expired tokens (optional maintenance)
    const now = new Date();
    for (const [existingToken, data] of passwordResetTokens.entries()) {
      if (now > data.expiresAt) {
        passwordResetTokens.delete(existingToken);
      }
    }

    console.log(`Password successfully reset for: ${tokenData.email}`);
    
    res.json({ 
      message: 'Password has been reset successfully. You can now login with your new password.' 
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 5. Validate Reset Token
app.post('/validate-reset-token', async (req, res) => {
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

// 6. Add Ticket
app.post('/ticket', authenticateToken, async (req, res) => {
  try {
    const { flight_number, airline, destination, date } = req.body;
    const userId = req.user.userId;

    const { data: ticket, error } = await supabase
      .from('tickets')
      .insert([
        {
          flight_number,
          airline,
          destination,
          date,
          user_id: userId
        }
      ])
      .select()
      .single();

    if (error) {
      console.error('Add ticket error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({
      message: 'Ticket added successfully',
      ticket
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 7. Search Ticket by Flight Number
app.get('/ticket/:flight_number', authenticateToken, async (req, res) => {
  try {
    const { flight_number } = req.params;
    const userId = req.user.userId;

    const { data: tickets, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('user_id', userId)
      .ilike('flight_number', `%${flight_number}%`);

    if (error) {
      console.error('Search error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ tickets });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 8. Search Ticket by Destination
app.get('/tickets/destination/:destination', authenticateToken, async (req, res) => {
  try {
    const { destination } = req.params;
    const userId = req.user.userId;

    const { data: tickets, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('user_id', userId)
      .ilike('destination', `%${destination}%`);

    if (error) {
      console.error('Search error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ tickets });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 9. Get All User Tickets
app.get('/tickets', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const { data: tickets, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Get tickets error:', error);
      return res.status(400).json({ error: error.message });
    }

    res.json({ tickets });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 10. Get User Stats
app.get('/tickets/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    const { data: tickets, error } = await supabase
      .from('tickets')
      .select('*')
      .eq('user_id', userId);

    if (error) {
      console.error('Get stats error:', error);
      return res.status(400).json({ error: error.message });
    }

    const totalTickets = tickets?.length || 0;
    
    // Recent tickets (last 7 days)
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const recentTickets = tickets?.filter(ticket => 
      new Date(ticket.created_at) > oneWeekAgo
    ).length || 0;

    // Popular destination
    const destinationCount = {};
    tickets?.forEach(ticket => {
      destinationCount[ticket.destination] = (destinationCount[ticket.destination] || 0) + 1;
    });
    
    const popularDestination = Object.keys(destinationCount).reduce((a, b) => 
      destinationCount[a] > destinationCount[b] ? a : b, 'None'
    );

    res.json({
      totalTickets,
      recentTickets,
      popularDestination: popularDestination !== 'None' ? popularDestination : 'No destinations yet'
    });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`✅ Supabase connected: ${supabaseUrl}`);
  console.log(`🔐 Password reset endpoints available:`);
  console.log(`   POST /forgot-password`);
  console.log(`   POST /reset-password`);
  console.log(`   POST /validate-reset-token`);
});