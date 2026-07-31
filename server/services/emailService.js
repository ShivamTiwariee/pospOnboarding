const nodemailer = require('nodemailer');

const transportConfig = {
  host: process.env.SMTP_HOST || 'sandbox.smtp.mailtrap.io',
  port: parseInt(process.env.SMTP_PORT || '2525', 10),
  auth: {
    user: process.env.SMTP_USER || 'mock_user',
    pass: process.env.SMTP_PASS || 'mock_pass'
  }
};

if (process.env.SMTP_HOST === 'smtp.gmail.com') {
  delete transportConfig.host;
  delete transportConfig.port;
  transportConfig.service = 'gmail';
}

const transporter = nodemailer.createTransport(transportConfig);

const sendEmail = async ({ to, subject, html, attachments }) => {
  const mailOptions = {
    from: process.env.SMTP_FROM || 'no-reply@insuranceportal.com',
    to,
    subject,
    html,
    attachments
  };
  
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    // Silent catch or return false so API does not crash if SMTP is not configured
    return false;
  }
};

const sendOTPEmail = async (email, otp, fullName = 'Partner') => {
  return sendEmail({
    to: email,
    subject: 'Shivam Insurance Portal - Onboarding Verification OTP',
    html: `
      <div style="font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f1f5f9; padding: 40px 15px; margin: 0; min-height: 100%;">
        <div style="max-width: 460px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; border: 1px solid #e2e8f0; overflow: hidden; box-shadow: 0 4px 12px rgba(15, 23, 42, 0.05);">
          
          <!-- Structured Brand Header with Yellow Background -->
          <div style="background-color: #f5be18; border-bottom: 1px solid #e2e8f0; padding: 25px 30px; text-align: center;">
            <div style="display: inline-block; background-color: rgba(0, 0, 0, 0.08); border-radius: 8px; padding: 8px 10px; margin-bottom: 8px; line-height: 1;">
              <span style="font-size: 20px;">🛡️</span>
            </div>
            <h2 style="color: #0f172a; margin: 0; font-size: 17px; font-weight: 700; letter-spacing: 0.5px; font-family: sans-serif;">
              SHIVAM INSURANCE PORTAL
            </h2>
            <p style="color: #4b5563; margin: 3px 0 0 0; font-size: 10px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600;">
              Verification & Identity Desk
            </p>
          </div>

          <!-- Body Content -->
          <div style="padding: 30px 30px 20px 30px; text-align: left;">
            <h3 style="color: #1e293b; font-size: 15px; font-weight: 700; margin: 0 0 10px 0; text-align: center;">
              Enter your OTP to proceed
            </h3>
            
            <p style="color: #475569; font-size: 13px; line-height: 1.6; margin: 0 0 20px 0;">
              Dear ${fullName || 'Partner'},
              <br/><br/>
              Use the security code below to complete your identity verification process on the onboarding portal:
            </p>

            <!-- OTP Code Badge -->
            <div style="background-color: #f8fafc; border-radius: 8px; padding: 18px 10px; text-align: center; margin-bottom: 20px; border: 1px dashed #cbd5e1;">
              <span style="font-size: 30px; font-weight: bold; color: #0b306b; letter-spacing: 6px; font-family: 'Courier New', Courier, monospace;">${otp}</span>
            </div>

            <p style="color: #ef4444; font-size: 11.5px; line-height: 1.5; margin: 0; font-weight: 600; text-align: center;">
              ⚠️ This code will expire in 10 minutes. Please do not share it.
            </p>
          </div>

          <!-- Footer -->
          <div style="background-color: #f8fafc; border-top: 1px solid #e2e8f0; padding: 20px 30px; text-align: center; font-size: 10.5px; color: #94a3b8; line-height: 1.6;">
            If you did not request this OTP, please contact 
            <a href="mailto:shivamtiwari83170@gmail.com" style="color: #1d4ed8; text-decoration: none; font-weight: 500;">shivamtiwari83170@gmail.com</a>.
            <br/>
            © ${new Date().getFullYear()} Shivam Insurance. All rights reserved.
          </div>

        </div>
      </div>
    `
  });
};

module.exports = {
  sendEmail,
  sendOTPEmail
};
