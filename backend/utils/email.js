const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  if (process.env.SENDGRID_API_KEY) {
    // SendGrid configuration
    return nodemailer.createTransporter({
      service: 'SendGrid',
      auth: {
        user: 'apikey',
        pass: process.env.SENDGRID_API_KEY
      }
    });
  } else {
    // Gmail configuration (for development)
    return nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USERNAME,
        pass: process.env.EMAIL_PASSWORD
      }
    });
  }
};

// Email templates
const emailTemplates = {
  emailVerification: (data) => ({
    subject: 'Email Verification - Grievance Cell System',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Email Verification</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎓 Grievance Cell System</h1>
            <p>Email Verification Required</p>
          </div>
          <div class="content">
            <h2>Hello ${data.name}!</h2>
            <p>Thank you for registering with our Grievance Cell System. To complete your registration and start using the platform, please verify your email address.</p>
            <p>Click the button below to verify your email:</p>
            <a href="${data.verificationUrl}" class="button">Verify Email Address</a>
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #667eea;">${data.verificationUrl}</p>
            <p><strong>Note:</strong> This verification link will expire in 24 hours for security reasons.</p>
            <p>If you didn't create an account with us, please ignore this email.</p>
          </div>
          <div class="footer">
            <p>© 2024 Grievance Cell System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  passwordReset: (data) => ({
    subject: 'Password Reset - Grievance Cell System',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #e74c3c; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          .warning { background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 5px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔐 Password Reset</h1>
            <p>Grievance Cell System</p>
          </div>
          <div class="content">
            <h2>Hello ${data.name}!</h2>
            <p>We received a request to reset your password for your Grievance Cell System account.</p>
            <div class="warning">
              <strong>⚠️ Security Notice:</strong> If you didn't request this password reset, please ignore this email and your password will remain unchanged.
            </div>
            <p>To reset your password, click the button below:</p>
            <a href="${data.resetUrl}" class="button">Reset Password</a>
            <p>If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="word-break: break-all; color: #667eea;">${data.resetUrl}</p>
            <p><strong>Important:</strong> This reset link will expire in 10 minutes for security reasons.</p>
          </div>
          <div class="footer">
            <p>© 2024 Grievance Cell System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  grievanceSubmitted: (data) => ({
    subject: `Grievance Submitted - ${data.trackingId}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Grievance Submitted</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #00b894 0%, #00cec9 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .info-box { background: white; border-left: 4px solid #00b894; padding: 20px; margin: 20px 0; border-radius: 5px; }
          .button { display: inline-block; background: #00b894; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Grievance Submitted Successfully</h1>
            <p>Tracking ID: ${data.trackingId}</p>
          </div>
          <div class="content">
            <h2>Hello ${data.userName}!</h2>
            <p>Your grievance has been successfully submitted to our system. We take all grievances seriously and will work to resolve your concern promptly.</p>
            
            <div class="info-box">
              <h3>Grievance Details:</h3>
              <p><strong>Tracking ID:</strong> ${data.trackingId}</p>
              <p><strong>Title:</strong> ${data.title}</p>
              <p><strong>Category:</strong> ${data.category}</p>
              <p><strong>Urgency:</strong> ${data.urgency}</p>
              <p><strong>Submitted:</strong> ${data.submittedAt}</p>
            </div>

            <p>You can track the status of your grievance using the tracking ID above. We will notify you of any updates via email and SMS.</p>
            
            <a href="${data.trackingUrl}" class="button">Track Your Grievance</a>
            
            <p><strong>What happens next?</strong></p>
            <ul>
              <li>Your grievance will be reviewed within 24 hours</li>
              <li>It will be assigned to the appropriate department</li>
              <li>You'll receive regular updates on the progress</li>
              <li>We aim to resolve all grievances within the specified timeframe</li>
            </ul>
          </div>
          <div class="footer">
            <p>© 2024 Grievance Cell System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  }),

  statusUpdate: (data) => ({
    subject: `Grievance Status Update - ${data.trackingId}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Status Update</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #fdcb6e 0%, #e17055 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .status-box { background: white; border-left: 4px solid #fdcb6e; padding: 20px; margin: 20px 0; border-radius: 5px; }
          .button { display: inline-block; background: #fdcb6e; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📋 Status Update</h1>
            <p>Grievance ${data.trackingId}</p>
          </div>
          <div class="content">
            <h2>Hello ${data.userName}!</h2>
            <p>There's an update on your grievance. Here are the latest details:</p>
            
            <div class="status-box">
              <h3>Current Status: ${data.newStatus}</h3>
              <p><strong>Updated by:</strong> ${data.updatedBy}</p>
              <p><strong>Update time:</strong> ${data.updatedAt}</p>
              ${data.comment ? `<p><strong>Comment:</strong> ${data.comment}</p>` : ''}
            </div>

            <a href="${data.trackingUrl}" class="button">View Full Details</a>
            
            <p>We'll continue to keep you updated as we work on resolving your grievance.</p>
          </div>
          <div class="footer">
            <p>© 2024 Grievance Cell System. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `
  })
};

// Send email function
exports.sendEmail = async (options) => {
  try {
    const transporter = createTransporter();
    
    let emailContent;
    if (options.template && emailTemplates[options.template]) {
      emailContent = emailTemplates[options.template](options.data);
    } else {
      emailContent = {
        subject: options.subject,
        html: options.html || options.message
      };
    }

    const message = {
      from: `${process.env.FROM_NAME} <${process.env.FROM_EMAIL}>`,
      to: options.email,
      subject: emailContent.subject,
      html: emailContent.html
    };

    const info = await transporter.sendMail(message);
    
    console.log('Email sent successfully:', info.messageId);
    return {
      success: true,
      messageId: info.messageId
    };
  } catch (error) {
    console.error('Email sending failed:', error);
    throw error;
  }
};

// Send bulk emails
exports.sendBulkEmail = async (recipients, options) => {
  const results = [];
  
  for (const recipient of recipients) {
    try {
      const result = await exports.sendEmail({
        ...options,
        email: recipient.email,
        data: { ...options.data, ...recipient }
      });
      results.push({ email: recipient.email, success: true, messageId: result.messageId });
    } catch (error) {
      results.push({ email: recipient.email, success: false, error: error.message });
    }
  }
  
  return results;
};