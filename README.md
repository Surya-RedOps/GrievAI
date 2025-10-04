# 🎓 Centralized Grievance Cell System

A modern, production-ready web application for managing grievances in academic institutions. Built with React, Node.js, and MongoDB, featuring real-time notifications, automated escalations, and a beautiful, responsive UI.

## ✨ Features

### 🔐 Authentication & Security
- **Real Email Verification** - SendGrid integration for genuine email verification
- **Secure JWT Authentication** - Industry-standard token-based auth
- **Role-Based Access Control** - Student, Faculty, Staff, Admin, Super Admin roles
- **Password Reset** - Secure password reset via email
- **Account Security** - Login attempt limiting and account locking

### 📝 Grievance Management
- **Smart Submission** - Rich text editor, file attachments, categorization
- **Real-Time Tracking** - Live status updates with unique tracking IDs
- **Automated Escalation** - Configurable escalation matrix (7/14 days)
- **Comment System** - Internal and external comments with notifications
- **Feedback System** - Post-resolution rating and feedback collection

### 🔔 Real-Time Notifications
- **Multi-Channel Alerts** - Email, SMS (Twilio), and in-app notifications
- **Socket.io Integration** - Real-time updates without page refresh
- **Smart Notifications** - Context-aware notification preferences
- **Notification History** - Complete audit trail of all communications

### 📊 Analytics & Reporting
- **Interactive Dashboards** - Beautiful charts with Recharts
- **Performance Metrics** - Resolution times, satisfaction rates, trends
- **Export Capabilities** - PDF and CSV report generation
- **Department Analytics** - Role-based data filtering

### 🎨 Modern UI/UX
- **Hyper-Animated Interface** - Framer Motion + GSAP animations
- **Dark/Light Mode** - System preference detection with manual toggle
- **Responsive Design** - Mobile-first, PWA-ready design
- **Glassmorphism Effects** - Modern visual design language
- **Accessibility** - WCAG compliant with keyboard navigation

### 🚀 Performance & Scalability
- **Optimized Loading** - Code splitting and lazy loading
- **Caching Strategy** - React Query for efficient data management
- **Error Boundaries** - Graceful error handling and recovery
- **SEO Optimized** - React Helmet for meta management

## 🛠️ Tech Stack

### Frontend
- **React 18** - Latest React with concurrent features
- **Framer Motion** - Advanced animations and transitions
- **GSAP** - High-performance animations
- **Tailwind CSS** - Utility-first CSS framework
- **React Query** - Server state management
- **Zustand** - Lightweight state management
- **Socket.io Client** - Real-time communication
- **React Hook Form** - Performant form handling
- **Recharts** - Beautiful, responsive charts

### Backend
- **Node.js & Express** - Fast, scalable server
- **MongoDB & Mongoose** - NoSQL database with ODM
- **Socket.io** - Real-time bidirectional communication
- **JWT** - Secure authentication tokens
- **Bcrypt** - Password hashing
- **Multer** - File upload handling
- **Nodemailer** - Email sending
- **Twilio** - SMS notifications
- **Node-cron** - Scheduled tasks for escalations

### Security & DevOps
- **Helmet** - Security headers
- **Rate Limiting** - API protection
- **CORS** - Cross-origin resource sharing
- **Input Validation** - Express-validator
- **Environment Variables** - Secure configuration
- **Error Handling** - Comprehensive error management

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- MongoDB 4.4+
- SendGrid account (for emails)
- Twilio account (for SMS)
- Cloudinary account (for file uploads)

### Installation

1. **Clone the repository**
```bash
git clone <repository-url>
cd grievance-cell
```

2. **Install backend dependencies**
```bash
cd backend
npm install
```

3. **Install frontend dependencies**
```bash
cd ../frontend
npm install
```

4. **Configure environment variables**

Create `backend/.env`:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/grievance_cell
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRE=30d

# Email Configuration (SendGrid)
SENDGRID_API_KEY=your_sendgrid_api_key_here
FROM_EMAIL=noreply@grievancecell.edu
FROM_NAME=Grievance Cell System

# Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Cloudinary Configuration
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Frontend URL
FRONTEND_URL=http://localhost:3000

# Admin Settings
SUPER_ADMIN_EMAIL=admin@grievancecell.edu
ESCALATION_DAYS_LEVEL_1=7
ESCALATION_DAYS_LEVEL_2=14
```

Create `frontend/.env`:
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
```

5. **Start MongoDB**
```bash
mongod
```

6. **Start the backend server**
```bash
cd backend
npm run dev
```

7. **Start the frontend development server**
```bash
cd frontend
npm start
```

8. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api

## 📧 Email & SMS Setup

### SendGrid Setup
1. Create a SendGrid account at https://sendgrid.com
2. Generate an API key in Settings > API Keys
3. Add the API key to your `.env` file
4. Verify your sender email address

### Twilio Setup
1. Create a Twilio account at https://twilio.com
2. Get your Account SID and Auth Token from the console
3. Purchase a phone number for SMS sending
4. Add credentials to your `.env` file

### Cloudinary Setup
1. Create a Cloudinary account at https://cloudinary.com
2. Get your cloud name, API key, and API secret
3. Add credentials to your `.env` file

## 👥 User Roles & Permissions

### Student/Faculty/Staff
- Submit grievances with attachments
- Track grievance status in real-time
- Add comments and provide feedback
- Receive email/SMS notifications
- View personal grievance history

### Admin/Department Head
- View and manage assigned grievances
- Update grievance status and add responses
- Assign grievances to team members
- Access department-specific analytics
- Manual escalation capabilities

### Super Admin
- Full system access and user management
- Global analytics and reporting
- System configuration and settings
- User approval and role management
- Complete audit trail access

## 🔄 Grievance Workflow

1. **Submission** - User submits grievance with details and attachments
2. **Acknowledgment** - System auto-acknowledges and assigns tracking ID
3. **Assignment** - Admin assigns to appropriate department/person
4. **Investigation** - Assigned person investigates and updates status
5. **Resolution** - Issue resolved with detailed response
6. **Feedback** - User provides satisfaction rating and comments
7. **Closure** - Grievance officially closed with documentation

### Automatic Escalation
- **Level 1** (7 days) - Escalates to department head
- **Level 2** (14 days) - Escalates to higher administration
- **Overdue Alerts** - Daily notifications for overdue items

## 📊 Analytics & Reporting

### Key Metrics
- Total grievances submitted/resolved
- Average resolution time by category
- User satisfaction ratings
- Department performance metrics
- Escalation rates and trends
- Monthly/yearly trend analysis

### Export Options
- PDF reports with charts and summaries
- CSV data exports for further analysis
- Scheduled automated reports
- Custom date range filtering

## 🔒 Security Features

### Data Protection
- Encrypted password storage (bcrypt)
- JWT token-based authentication
- Input validation and sanitization
- Rate limiting on API endpoints
- CORS protection
- Security headers (Helmet)

### Privacy & Compliance
- Confidential grievance handling
- Data anonymization options
- Audit trail for all actions
- GDPR-compliant data handling
- Secure file upload and storage

## 📱 Mobile & PWA Features

### Responsive Design
- Mobile-first responsive layout
- Touch-friendly interface
- Optimized for all screen sizes
- Fast loading on mobile networks

### Progressive Web App
- Offline capability for viewing
- Push notifications
- App-like experience
- Home screen installation

## 🚀 Deployment

### Production Setup

1. **Environment Configuration**
```bash
NODE_ENV=production
# Update all URLs to production domains
# Use strong JWT secrets
# Configure production database
```

2. **Database Setup**
```bash
# MongoDB Atlas or self-hosted MongoDB
# Ensure proper indexing
# Set up backup strategy
```

3. **Build Frontend**
```bash
cd frontend
npm run build
```

4. **Deploy Backend**
```bash
# Use PM2 for process management
npm install -g pm2
pm2 start server.js --name grievance-api
```

5. **Web Server Configuration**
```nginx
# Nginx configuration for serving React app and proxying API
server {
    listen 80;
    server_name yourdomain.com;
    
    location / {
        root /path/to/frontend/build;
        try_files $uri $uri/ /index.html;
    }
    
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test
```

### Frontend Testing
```bash
cd frontend
npm test
```

### End-to-End Testing
```bash
# Cypress or Playwright tests
npm run e2e
```

## 📈 Performance Optimization

### Frontend Optimizations
- Code splitting with React.lazy()
- Image optimization and lazy loading
- Bundle size analysis and optimization
- Service worker for caching
- Gzip compression

### Backend Optimizations
- Database indexing strategy
- Query optimization
- Caching with Redis (optional)
- Connection pooling
- Rate limiting and throttling

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- 📧 Email: support@grievancecell.edu
- 📞 Phone: +1 (555) 123-4567
- 💬 Live Chat: Available on the platform
- 📚 Documentation: [docs.grievancecell.edu](https://docs.grievancecell.edu)

## 🙏 Acknowledgments

- React team for the amazing framework
- Framer Motion for beautiful animations
- Tailwind CSS for the utility-first approach
- MongoDB team for the flexible database
- All contributors and testers

---

**Built with ❤️ for academic institutions worldwide**