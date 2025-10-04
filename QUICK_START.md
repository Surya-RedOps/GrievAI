# 🚀 Quick Start Guide

## Prerequisites
- Node.js 16+ installed
- MongoDB running on localhost:27017

## 1. Install Dependencies
```bash
cd grievance-cell
cd backend && npm install
cd ../frontend && npm install
```

## 2. Start MongoDB
```bash
mongod
```

## 3. Start Backend
```bash
cd backend
npm run dev
```

## 4. Start Frontend (new terminal)
```bash
cd frontend  
npm start
```

## 5. Access Application
- Frontend: http://localhost:3000
- Backend: http://localhost:5000

## 6. Test the System
1. Register a new account at http://localhost:3000/register
2. Check console logs for email verification (since SendGrid not configured)
3. Login and submit a test grievance
4. Track grievance using the tracking ID

## Demo Credentials (if needed)
- Email: demo@test.com
- Password: password123

## Environment Setup (Optional)
Configure `.env` files for email/SMS services:

**Backend (.env):**
```
SENDGRID_API_KEY=your_key_here
TWILIO_ACCOUNT_SID=your_sid_here
```

**Note:** The system works without these services - notifications will be logged to console.