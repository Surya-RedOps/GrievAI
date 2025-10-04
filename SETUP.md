# 🚀 Quick Setup Guide

This guide will help you get the Centralized Grievance Cell System up and running in minutes.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v16 or higher) - [Download here](https://nodejs.org/)
- **MongoDB** (v4.4 or higher) - [Download here](https://www.mongodb.com/try/download/community)
- **Git** - [Download here](https://git-scm.com/)

## 🔧 Step-by-Step Setup

### 1. Clone and Install

```bash
# Clone the repository
git clone <your-repo-url>
cd grievance-cell

# Install all dependencies (both frontend and backend)
npm run install-all
```

### 2. Database Setup

**Option A: Local MongoDB**
```bash
# Start MongoDB service
mongod

# The application will automatically create the database
```

**Option B: MongoDB Atlas (Cloud)**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/atlas)
2. Create a new cluster
3. Get connection string
4. Use it in your `.env` file

### 3. Environment Configuration

**Backend Environment (`backend/.env`)**
```env
# Basic Configuration
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/grievance_cell
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=30d
FRONTEND_URL=http://localhost:3000

# Email Configuration (Required for production)
SENDGRID_API_KEY=your_sendgrid_api_key
FROM_EMAIL=noreply@yourdomain.com
FROM_NAME=Grievance Cell System

# SMS Configuration (Optional)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890

# File Upload (Optional - uses local storage if not configured)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Escalation Settings
ESCALATION_DAYS_LEVEL_1=7
ESCALATION_DAYS_LEVEL_2=14
```

**Frontend Environment (`frontend/.env`)**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

### 4. Third-Party Service Setup (Optional but Recommended)

#### SendGrid (Email Service)
1. Sign up at [SendGrid](https://sendgrid.com/)
2. Create an API key
3. Verify your sender email
4. Add API key to backend `.env`

#### Twilio (SMS Service)
1. Sign up at [Twilio](https://www.twilio.com/)
2. Get Account SID and Auth Token
3. Purchase a phone number
4. Add credentials to backend `.env`

#### Cloudinary (File Storage)
1. Sign up at [Cloudinary](https://cloudinary.com/)
2. Get cloud name, API key, and secret
3. Add credentials to backend `.env`

### 5. Start the Application

```bash
# Start both frontend and backend simultaneously
npm run dev

# Or start them separately:
# Backend: npm run dev-backend
# Frontend: npm run dev-frontend
```

### 6. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **API Health Check**: http://localhost:5000/api/health

## 👤 Initial User Setup

### Create Super Admin Account

1. Register a new account at http://localhost:3000/register
2. Use the email specified in `SUPER_ADMIN_EMAIL` environment variable
3. Verify your email (check console logs if SendGrid not configured)
4. The account will automatically have super admin privileges

### Test User Accounts

For testing, you can create accounts with different roles:

- **Student**: Use role "student" during registration
- **Faculty**: Use role "faculty" during registration  
- **Staff**: Use role "staff" during registration
- **Admin**: Use role "admin" (requires approval by super admin)

## 🧪 Testing the System

### 1. Submit a Test Grievance
1. Login as a student/faculty/staff
2. Go to "Submit Grievance"
3. Fill out the form with test data
4. Submit and note the tracking ID

### 2. Admin Functions
1. Login as admin/super admin
2. View the submitted grievance
3. Update status, add comments
4. Test escalation features

### 3. Real-time Features
1. Open multiple browser windows
2. Login as different users
3. Submit/update grievances
4. Observe real-time notifications

## 🔧 Troubleshooting

### Common Issues

**MongoDB Connection Error**
```bash
# Ensure MongoDB is running
mongod

# Check if port 27017 is available
netstat -an | grep 27017
```

**Port Already in Use**
```bash
# Kill process using port 5000
npx kill-port 5000

# Kill process using port 3000
npx kill-port 3000
```

**Email Not Sending**
- Check SendGrid API key
- Verify sender email address
- Check console logs for detailed errors

**File Upload Issues**
- Ensure Cloudinary credentials are correct
- Check file size limits (10MB default)
- Verify file types are allowed

### Environment Issues

**Missing Dependencies**
```bash
# Reinstall all dependencies
rm -rf node_modules package-lock.json
npm run install-all
```

**Environment Variables Not Loading**
- Ensure `.env` files are in correct directories
- Check for typos in variable names
- Restart the servers after changes

## 📊 Monitoring & Logs

### Backend Logs
```bash
cd backend
npm run dev
# Logs will show in terminal
```

### Frontend Logs
- Open browser developer tools
- Check Console tab for errors
- Network tab for API calls

### Database Monitoring
```bash
# Connect to MongoDB shell
mongo
use grievance_cell
db.grievances.find().pretty()
```

## 🚀 Production Deployment

### Quick Production Setup

1. **Update Environment Variables**
```env
NODE_ENV=production
MONGODB_URI=your_production_mongodb_uri
JWT_SECRET=very_strong_secret_key
FRONTEND_URL=https://yourdomain.com
```

2. **Build Frontend**
```bash
npm run build
```

3. **Start Production Server**
```bash
npm start
```

### Deployment Platforms

**Heroku**
```bash
# Install Heroku CLI
heroku create your-app-name
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=your_mongodb_uri
git push heroku main
```

**Vercel (Frontend)**
```bash
# Install Vercel CLI
vercel --prod
```

**DigitalOcean/AWS/GCP**
- Use PM2 for process management
- Configure Nginx for reverse proxy
- Set up SSL certificates
- Configure firewall rules

## 📞 Support

If you encounter any issues:

1. Check the troubleshooting section above
2. Review the logs for error messages
3. Ensure all environment variables are set
4. Verify third-party service configurations

For additional help:
- 📧 Email: support@grievancecell.edu
- 📚 Full Documentation: See README.md
- 🐛 Report Issues: GitHub Issues

## ✅ Verification Checklist

- [ ] MongoDB is running and accessible
- [ ] Backend server starts without errors
- [ ] Frontend loads at http://localhost:3000
- [ ] Can register a new user account
- [ ] Email verification works (or logs show email content)
- [ ] Can submit a test grievance
- [ ] Admin can view and manage grievances
- [ ] Real-time notifications work
- [ ] File uploads work (if Cloudinary configured)
- [ ] SMS notifications work (if Twilio configured)

**Congratulations! 🎉 Your Grievance Cell System is now ready to use!**