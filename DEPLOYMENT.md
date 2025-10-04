# 🚀 Deployment Guide

This guide covers various deployment options for the Centralized Grievance Cell System.

## 📋 Pre-Deployment Checklist

- [ ] All environment variables configured
- [ ] Database connection tested
- [ ] Email service (SendGrid) configured
- [ ] SMS service (Twilio) configured (optional)
- [ ] File storage (Cloudinary) configured
- [ ] SSL certificates obtained (for production)
- [ ] Domain name configured
- [ ] Backup strategy implemented

## 🐳 Docker Deployment (Recommended)

### Prerequisites
- Docker and Docker Compose installed
- Domain name (for production)
- SSL certificates (for HTTPS)

### Quick Start with Docker

1. **Clone and Configure**
```bash
git clone <repository-url>
cd grievance-cell
cp .env.example .env
# Edit .env with your configuration
```

2. **Start Services**
```bash
# Development
docker-compose up -d

# Production
docker-compose -f docker-compose.prod.yml up -d
```

3. **Access Application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Database: localhost:27017

### Environment Variables for Docker

Create `.env` file in root directory:
```env
# Database
MONGO_INITDB_ROOT_USERNAME=admin
MONGO_INITDB_ROOT_PASSWORD=your_secure_password

# API Keys
SENDGRID_API_KEY=your_sendgrid_key
FROM_EMAIL=noreply@yourdomain.com
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Security
JWT_SECRET=your_very_secure_jwt_secret_key
```

## ☁️ Cloud Platform Deployments

### Heroku Deployment

1. **Prepare for Heroku**
```bash
# Install Heroku CLI
npm install -g heroku

# Login to Heroku
heroku login

# Create apps
heroku create grievance-api
heroku create grievance-frontend
```

2. **Configure Backend**
```bash
cd backend
git init
heroku git:remote -a grievance-api

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set MONGODB_URI=your_mongodb_atlas_uri
heroku config:set JWT_SECRET=your_jwt_secret
heroku config:set SENDGRID_API_KEY=your_sendgrid_key
# ... add all other environment variables

# Deploy
git add .
git commit -m "Deploy backend"
git push heroku main
```

3. **Configure Frontend**
```bash
cd ../frontend
git init
heroku git:remote -a grievance-frontend

# Set build environment
heroku config:set REACT_APP_API_URL=https://grievance-api.herokuapp.com/api
heroku config:set REACT_APP_SOCKET_URL=https://grievance-api.herokuapp.com

# Add buildpack
heroku buildpacks:set mars/create-react-app

# Deploy
git add .
git commit -m "Deploy frontend"
git push heroku main
```

### Vercel Deployment (Frontend)

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Deploy Frontend**
```bash
cd frontend
vercel --prod

# Set environment variables in Vercel dashboard
# REACT_APP_API_URL=https://your-backend-url.com/api
# REACT_APP_SOCKET_URL=https://your-backend-url.com
```

### DigitalOcean App Platform

1. **Create App Spec**
```yaml
# app.yaml
name: grievance-cell
services:
- name: backend
  source_dir: /backend
  github:
    repo: your-username/grievance-cell
    branch: main
  run_command: npm start
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: NODE_ENV
    value: production
  - key: MONGODB_URI
    value: your_mongodb_uri
  # Add all environment variables

- name: frontend
  source_dir: /frontend
  github:
    repo: your-username/grievance-cell
    branch: main
  build_command: npm run build
  environment_slug: node-js
  instance_count: 1
  instance_size_slug: basic-xxs
  envs:
  - key: REACT_APP_API_URL
    value: ${backend.PUBLIC_URL}/api
```

2. **Deploy**
```bash
doctl apps create --spec app.yaml
```

### AWS Deployment

#### Using AWS Elastic Beanstalk

1. **Install EB CLI**
```bash
pip install awsebcli
```

2. **Initialize and Deploy Backend**
```bash
cd backend
eb init
eb create production
eb setenv NODE_ENV=production MONGODB_URI=your_uri JWT_SECRET=your_secret
eb deploy
```

3. **Deploy Frontend to S3 + CloudFront**
```bash
cd frontend
npm run build

# Upload to S3
aws s3 sync build/ s3://your-bucket-name --delete

# Invalidate CloudFront
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

## 🖥️ VPS/Dedicated Server Deployment

### Prerequisites
- Ubuntu 20.04+ or CentOS 8+
- Node.js 18+
- MongoDB 4.4+
- Nginx
- PM2 (Process Manager)
- SSL Certificate (Let's Encrypt)

### Server Setup

1. **Update System**
```bash
sudo apt update && sudo apt upgrade -y
```

2. **Install Node.js**
```bash
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs
```

3. **Install MongoDB**
```bash
wget -qO - https://www.mongodb.org/static/pgp/server-6.0.asc | sudo apt-key add -
echo "deb [ arch=amd64,arm64 ] https://repo.mongodb.org/apt/ubuntu focal/mongodb-org/6.0 multiverse" | sudo tee /etc/apt/sources.list.d/mongodb-org-6.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org
sudo systemctl start mongod
sudo systemctl enable mongod
```

4. **Install Nginx**
```bash
sudo apt install nginx -y
sudo systemctl start nginx
sudo systemctl enable nginx
```

5. **Install PM2**
```bash
sudo npm install -g pm2
```

### Application Deployment

1. **Clone Repository**
```bash
cd /var/www
sudo git clone <repository-url> grievance-cell
sudo chown -R $USER:$USER /var/www/grievance-cell
cd grievance-cell
```

2. **Setup Backend**
```bash
cd backend
npm install --production
cp .env.example .env
# Edit .env with production values

# Start with PM2
pm2 start server.js --name grievance-api
pm2 save
pm2 startup
```

3. **Setup Frontend**
```bash
cd ../frontend
npm install
npm run build
```

4. **Configure Nginx**
```nginx
# /etc/nginx/sites-available/grievance-cell
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    # Frontend
    location / {
        root /var/www/grievance-cell/frontend/build;
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Socket.io
    location /socket.io/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

5. **Enable Site and SSL**
```bash
sudo ln -s /etc/nginx/sites-available/grievance-cell /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Install SSL with Let's Encrypt
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com
```

## 🔒 Security Considerations

### Environment Variables
- Never commit `.env` files to version control
- Use strong, unique passwords and secrets
- Rotate API keys regularly
- Use environment-specific configurations

### Database Security
```bash
# MongoDB security
sudo mongo
use admin
db.createUser({
  user: "admin",
  pwd: "strong_password",
  roles: ["userAdminAnyDatabase", "dbAdminAnyDatabase", "readWriteAnyDatabase"]
})

# Enable authentication in /etc/mongod.conf
security:
  authorization: enabled
```

### Firewall Configuration
```bash
# UFW firewall
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443
sudo ufw deny 27017  # MongoDB (only allow local connections)
```

### SSL/TLS Configuration
- Use strong cipher suites
- Enable HSTS headers
- Implement certificate pinning
- Regular certificate renewal

## 📊 Monitoring and Logging

### PM2 Monitoring
```bash
# Monitor processes
pm2 monit

# View logs
pm2 logs grievance-api

# Restart application
pm2 restart grievance-api
```

### Nginx Logs
```bash
# Access logs
sudo tail -f /var/log/nginx/access.log

# Error logs
sudo tail -f /var/log/nginx/error.log
```

### Application Monitoring
- Set up log aggregation (ELK Stack, Splunk)
- Implement health checks
- Monitor database performance
- Set up alerting for critical issues

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
    
    - name: Install dependencies
      run: |
        cd backend && npm ci
        cd ../frontend && npm ci
    
    - name: Run tests
      run: |
        cd backend && npm test
        cd ../frontend && npm test
    
    - name: Build frontend
      run: cd frontend && npm run build
    
    - name: Deploy to server
      uses: appleboy/ssh-action@v0.1.4
      with:
        host: ${{ secrets.HOST }}
        username: ${{ secrets.USERNAME }}
        key: ${{ secrets.SSH_KEY }}
        script: |
          cd /var/www/grievance-cell
          git pull origin main
          cd backend && npm ci --production
          cd ../frontend && npm ci && npm run build
          pm2 restart grievance-api
```

## 🔧 Maintenance

### Regular Tasks
- Database backups
- Log rotation
- Security updates
- Performance monitoring
- Certificate renewal

### Backup Strategy
```bash
# MongoDB backup
mongodump --host localhost --port 27017 --out /backup/$(date +%Y%m%d)

# Automated backup script
#!/bin/bash
BACKUP_DIR="/backup/$(date +%Y%m%d)"
mkdir -p $BACKUP_DIR
mongodump --host localhost --port 27017 --out $BACKUP_DIR
tar -czf $BACKUP_DIR.tar.gz $BACKUP_DIR
rm -rf $BACKUP_DIR

# Keep only last 7 days of backups
find /backup -name "*.tar.gz" -mtime +7 -delete
```

## 🆘 Troubleshooting

### Common Issues

**Application won't start**
- Check environment variables
- Verify database connection
- Check port availability
- Review application logs

**Database connection issues**
- Verify MongoDB is running
- Check connection string
- Verify authentication credentials
- Check firewall rules

**Email/SMS not working**
- Verify API keys
- Check service status
- Review rate limits
- Check logs for errors

**Performance issues**
- Monitor resource usage
- Check database queries
- Review application logs
- Implement caching

### Health Checks
```bash
# Backend health check
curl http://localhost:5000/api/health

# Frontend health check
curl http://localhost:3000/health

# Database health check
mongo --eval "db.adminCommand('ping')"
```

## 📞 Support

For deployment assistance:
- 📧 Email: devops@grievancecell.edu
- 📚 Documentation: [docs.grievancecell.edu](https://docs.grievancecell.edu)
- 🐛 Issues: GitHub Issues
- 💬 Community: Discord/Slack

---

**Happy Deploying! 🚀**