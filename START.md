# 🚀 Start the Grievance Cell System

## Quick Start (No Database Required)

This system works immediately with in-memory storage - no MongoDB setup needed!

### 1. Start Backend Server
```bash
cd backend
npm start
```
You should see:
```
🚀 Server running on port 5000
📊 Health check: http://localhost:5000/api/health
👤 Demo login: demo@test.com / password123
```

### 2. Start Frontend (New Terminal)
```bash
cd frontend
npm start
```
Browser will open at: http://localhost:3000

## 🎯 Test the System

### Login with Demo Account
- Email: `demo@test.com`
- Password: `password123`

### Or Register New Account
1. Click "Register" 
2. Fill the form (any valid email works)
3. Login with your credentials

### Submit a Grievance
1. Login → Dashboard → "Submit New Grievance"
2. Fill the form and submit
3. Note the tracking ID (e.g., GRV2024000001)

### Track Grievance
1. Go to "Track Grievance" (works without login)
2. Enter the tracking ID
3. View status and timeline

## ✨ Features Working
- ✅ User registration & login
- ✅ Submit grievances
- ✅ Track grievances by ID
- ✅ Real-time dashboard
- ✅ Status timeline
- ✅ Responsive design

## 🔧 Add Database Later
To add MongoDB later, just:
1. Install MongoDB
2. Update connection string in backend
3. Replace in-memory arrays with database calls

**The system is fully functional right now!** 🎉