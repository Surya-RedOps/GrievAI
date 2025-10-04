import emailjs from '@emailjs/browser';

// EmailJS configuration - Get these from https://www.emailjs.com/
const SERVICE_ID = 'service_xxxxxxx'; // Replace with your service ID
const TEMPLATE_ID = 'template_xxxxxxx'; // Replace with your template ID  
const PUBLIC_KEY = 'xxxxxxxxxxxxxxx'; // Replace with your public key

export const sendOTPEmail = async (email, otp, userName) => {
  try {
    const templateParams = {
      to_email: email,
      to_name: userName,
      otp_code: otp,
      from_name: 'Grievance Cell System'
    };

    const response = await emailjs.send(
      SERVICE_ID,
      TEMPLATE_ID,
      templateParams,
      PUBLIC_KEY
    );

    console.log('Email sent successfully:', response);
    return { success: true };
  } catch (error) {
    console.error('Email sending failed:', error);
    return { success: false, error: error.message };
  }
};