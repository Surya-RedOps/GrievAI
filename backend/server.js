const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();
const twilio = require('twilio');

// Initialize Twilio client only if credentials are valid
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
  twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
app.use(express.json());

// In-memory storage
let users = [
  { id: 1, phone: '+1234567890', password: 'password123', name: 'Demo User', role: 'student', isVerified: true },
  { id: 2, phone: '+0987654321', password: 'admin123', name: 'Admin User', role: 'admin', isVerified: true }
];
let otpStore = {}; // Store OTPs temporarily
let grievances = [];
let currentUser = null;

// Auth routes
app.post('/api/auth/login', (req, res) => {
  const { phone, password } = req.body;
  const user = users.find(u => u.phone === phone && u.password === password);
  
  if (user) {
    if (!user.isVerified) {
      return res.status(401).json({ success: false, message: 'Please verify your email first' });
    }
    currentUser = user;
    res.json({
      success: true,
      token: 'demo-token',
      user: { id: user.id, name: user.name, phone: user.phone, role: user.role }
    });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.post('/api/auth/register', async (req, res) => {
  const { name, phone, password, role, idNumber } = req.body;
  
  if (users.find(u => u.phone === phone)) {
    return res.status(400).json({ success: false, message: 'User already exists' });
  }
  
  // Generate 6-digit OTP
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  
  const newUser = {
    id: users.length + 1,
    name,
    phone,
    password,
    role,
    idNumber,
    isVerified: false
  };
  
  users.push(newUser);
  otpStore[phone] = { otp, expires: Date.now() + 10 * 60 * 1000 }; // 10 minutes
  
  try {
    if (twilioClient) {
      console.log(`🔄 Attempting to send SMS to ${phone} from ${process.env.TWILIO_PHONE_NUMBER}`);
      // Send real SMS using Twilio
      const message = await twilioClient.messages.create({
        body: `Your Grievance Cell verification code is: ${otp}. Valid for 10 minutes.`,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone
      });
      console.log(`📱 SMS sent successfully! Message SID: ${message.sid}`);
    } else {
      // Fallback: Log OTP for development
      console.log(`📱 OTP for ${phone}: ${otp} (Twilio not configured)`);
    }
    
    res.json({ 
      success: true, 
      message: 'Registration successful! Check your SMS for OTP.',
      name,
      phone,
      otp: otp // Always show OTP for development
    });
  } catch (error) {
    console.error('SMS sending failed:', error.message);
    console.error('Error details:', {
      code: error.code,
      moreInfo: error.moreInfo,
      status: error.status
    });
    
    // Don't remove user, just proceed without SMS
    res.json({ 
      success: true, 
      message: `Registration successful! OTP: ${otp} (SMS failed - using fallback)`,
      name,
      phone,
      otp: otp // Show OTP when SMS fails
    });
  }
});

app.post('/api/auth/verify-otp', (req, res) => {
  const { phone, otp } = req.body;
  
  const storedOtp = otpStore[phone];
  if (!storedOtp || storedOtp.expires < Date.now()) {
    return res.status(400).json({ success: false, message: 'OTP expired or invalid' });
  }
  
  if (storedOtp.otp !== otp) {
    return res.status(400).json({ success: false, message: 'Invalid OTP' });
  }
  
  const user = users.find(u => u.phone === phone);
  if (user) {
    user.isVerified = true;
    delete otpStore[phone];
    res.json({ success: true, message: 'Phone verified successfully' });
  } else {
    res.status(404).json({ success: false, message: 'User not found' });
  }
});

app.get('/api/auth/me', (req, res) => {
  if (currentUser) {
    res.json({ success: true, user: currentUser });
  } else {
    res.status(401).json({ success: false, message: 'Not authenticated' });
  }
});

// Grievance routes
app.post('/api/grievances', (req, res) => {
  if (!currentUser) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }
  
  const { title, description, category, urgency } = req.body;
  const trackingId = `GRV${new Date().getFullYear()}${String(grievances.length + 1).padStart(6, '0')}`;
  
  const grievance = {
    id: grievances.length + 1,
    trackingId,
    title,
    description,
    category,
    urgency: urgency || 'medium',
    status: 'submitted',
    submittedBy: currentUser.id,
    createdAt: new Date(),
    statusHistory: [{
      status: 'submitted',
      timestamp: new Date(),
      comment: 'Grievance submitted'
    }]
  };
  
  grievances.push(grievance);
  
  res.json({
    success: true,
    message: 'Grievance submitted successfully',
    data: { grievance }
  });
});

app.get('/api/grievances/my', (req, res) => {
  if (!currentUser) {
    return res.status(401).json({ success: false, message: 'Not authenticated' });
  }
  
  const userGrievances = grievances.filter(g => g.submittedBy === currentUser.id);
  res.json({
    success: true,
    data: {
      grievances: userGrievances,
      pagination: { total: userGrievances.length }
    }
  });
});

app.get('/api/grievances/track/:trackingId', (req, res) => {
  const grievance = grievances.find(g => g.trackingId === req.params.trackingId);
  
  if (grievance) {
    res.json({ success: true, data: { grievance } });
  } else {
    res.status(404).json({ success: false, message: 'Grievance not found' });
  }
});

// Admin routes
app.get('/api/admin/grievances', (req, res) => {
  if (!currentUser || currentUser.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  
  res.json({
    success: true,
    data: { grievances }
  });
});

app.put('/api/admin/grievances/:id/status', (req, res) => {
  if (!currentUser || currentUser.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required' });
  }
  
  const { status, comment } = req.body;
  const grievance = grievances.find(g => g.id == req.params.id);
  
  if (!grievance) {
    return res.status(404).json({ success: false, message: 'Grievance not found' });
  }
  
  grievance.status = status;
  grievance.statusHistory.push({
    status,
    timestamp: new Date(),
    comment: comment || `Status updated to ${status} by admin`
  });
  
  res.json({ success: true, data: { grievance } });
});

// Test SMS endpoint
app.post('/api/test-sms', async (req, res) => {
  const { phone } = req.body;
  
  if (!phone) {
    return res.status(400).json({ success: false, message: 'Phone number required' });
  }
  
  try {
    if (twilioClient) {
      console.log(`🔄 Testing SMS to ${phone} from ${process.env.TWILIO_PHONE_NUMBER}`);
      const message = await twilioClient.messages.create({
        body: 'Test message from Grievance Cell System',
        from: process.env.TWILIO_PHONE_NUMBER,
        to: phone
      });
      
      res.json({
        success: true,
        message: 'Test SMS sent successfully',
        messageId: message.sid,
        status: message.status
      });
    } else {
      res.json({
        success: false,
        message: 'Twilio not configured. Check your environment variables.',
        config: {
          accountSid: process.env.TWILIO_ACCOUNT_SID ? 'Set' : 'Missing',
          authToken: process.env.TWILIO_AUTH_TOKEN ? 'Set' : 'Missing',
          phoneNumber: process.env.TWILIO_PHONE_NUMBER || 'Missing'
        }
      });
    }
  } catch (error) {
    console.error('Test SMS failed:', error);
    res.status(500).json({
      success: false,
      message: 'SMS test failed',
      error: error.message,
      code: error.code,
      moreInfo: error.moreInfo
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    twilio: {
      configured: !!twilioClient,
      accountSid: process.env.TWILIO_ACCOUNT_SID ? 'Set' : 'Missing',
      phoneNumber: process.env.TWILIO_PHONE_NUMBER || 'Missing'
    }
  });
});

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 8000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`👤 Demo login: demo@test.com / password123`);
  console.log(`👨‍💼 Admin login: admin@test.com / admin123`);
});