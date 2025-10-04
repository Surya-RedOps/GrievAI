const twilio = require('twilio');

// Initialize Twilio client
let twilioClient;
try {
  if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && 
      process.env.TWILIO_ACCOUNT_SID.startsWith('AC')) {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
} catch (error) {
  console.warn('Twilio initialization failed:', error.message);
}

// SMS templates
const smsTemplates = {
  grievanceSubmitted: (data) => 
    `Grievance Cell: Your grievance ${data.trackingId} has been submitted successfully. Track status at ${data.trackingUrl}`,
  
  statusUpdate: (data) => 
    `Grievance Cell: Status update for ${data.trackingId} - ${data.newStatus}. ${data.comment ? 'Comment: ' + data.comment : ''} Check details online.`,
  
  escalated: (data) => 
    `Grievance Cell: Your grievance ${data.trackingId} has been escalated to level ${data.level} for faster resolution.`,
  
  resolved: (data) => 
    `Grievance Cell: Your grievance ${data.trackingId} has been resolved. Please provide feedback at ${data.feedbackUrl}`,
  
  reminder: (data) => 
    `Grievance Cell: Reminder - Your grievance ${data.trackingId} is pending. Current status: ${data.status}`,
  
  verification: (data) => 
    `Grievance Cell: Your verification code is ${data.code}. Valid for 10 minutes.`
};

// Send SMS function
exports.sendSMS = async (options) => {
  if (!twilioClient) {
    console.warn('Twilio not configured, SMS not sent');
    return { success: false, error: 'SMS service not configured' };
  }

  try {
    let messageBody;
    
    if (options.template && smsTemplates[options.template]) {
      messageBody = smsTemplates[options.template](options.data);
    } else {
      messageBody = options.message;
    }

    // Ensure message is within SMS length limit (160 characters for single SMS)
    if (messageBody.length > 160) {
      messageBody = messageBody.substring(0, 157) + '...';
    }

    const message = await twilioClient.messages.create({
      body: messageBody,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: options.phone
    });

    console.log('SMS sent successfully:', message.sid);
    return {
      success: true,
      messageId: message.sid,
      status: message.status
    };
  } catch (error) {
    console.error('SMS sending failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Send bulk SMS
exports.sendBulkSMS = async (recipients, options) => {
  const results = [];
  
  for (const recipient of recipients) {
    try {
      const result = await exports.sendSMS({
        ...options,
        phone: recipient.phone,
        data: { ...options.data, ...recipient }
      });
      results.push({ phone: recipient.phone, ...result });
    } catch (error) {
      results.push({ phone: recipient.phone, success: false, error: error.message });
    }
  }
  
  return results;
};

// Validate phone number format
exports.validatePhoneNumber = (phone) => {
  const phoneRegex = /^\+?[1-9]\d{1,14}$/;
  return phoneRegex.test(phone.replace(/[\s-()]/g, ''));
};

// Format phone number for Twilio
exports.formatPhoneNumber = (phone) => {
  // Remove all non-digit characters except +
  let formatted = phone.replace(/[^\d+]/g, '');
  
  // Add + if not present and doesn't start with +
  if (!formatted.startsWith('+')) {
    formatted = '+' + formatted;
  }
  
  return formatted;
};