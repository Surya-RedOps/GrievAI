# 📧 EmailJS Setup (Free Email Service)

## 1. Create EmailJS Account
1. Go to https://www.emailjs.com/
2. Sign up for free account
3. Verify your email

## 2. Create Email Service
1. Go to Email Services
2. Click "Add New Service"
3. Choose Gmail/Outlook/Yahoo (your email provider)
4. Connect your email account
5. Copy the **Service ID**

## 3. Create Email Template
1. Go to Email Templates
2. Click "Create New Template"
3. Use this template:

**Subject:** Grievance Cell - Email Verification

**Content:**
```
Hello {{to_name}},

Your OTP for Grievance Cell System verification is:

{{otp_code}}

This OTP will expire in 10 minutes.

Best regards,
{{from_name}}
```

4. Copy the **Template ID**

## 4. Get Public Key
1. Go to Account → General
2. Copy your **Public Key**

## 5. Update Configuration
Edit `frontend/src/utils/emailService.js`:

```javascript
const SERVICE_ID = 'your_service_id_here';
const TEMPLATE_ID = 'your_template_id_here';  
const PUBLIC_KEY = 'your_public_key_here';
```

## 6. Test
1. Register with your real email
2. Check inbox for OTP
3. Enter OTP to verify

**Free Limit:** 200 emails/month