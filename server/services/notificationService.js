const { sendWhatsAppMessage } = require('./whatsappService');
const { sendEmail } = require('./emailService');

const sendExamCompletionNotifications = async (user, attempt) => {
  const { score, totalQuestions, passed } = attempt;
  const fullName = user.pospProfile ? user.pospProfile.fullName : 'Candidate';
  const mobile = user.mobile || 'N/A';
  const email = user.email || '';

  // 1. WhatsApp Alert (Pass/Fail)
  let backendUrl = process.env.BACKEND_URL || 'http://localhost:5000';
  let frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000' || 'http://localhost:3001';

  if (backendUrl.includes('localhost') || backendUrl.includes('127.0.0.1')) {
    const os = require('os');
    let localIp = 'localhost';
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
      for (const net of interfaces[name]) {
        if (net.family === 'IPv4' && !net.internal) {
          localIp = net.address;
          break;
        }
      }
      if (localIp !== 'localhost') break;
    }
    backendUrl = backendUrl.replace('localhost', localIp).replace('127.0.0.1', localIp);
    frontendUrl = frontendUrl.replace('localhost', localIp).replace('127.0.0.1', localIp);
  }

  const downloadUrl = `${backendUrl}/api/certificates/public-download/${user.uuid}`;
  const retakeUrl = `${frontendUrl}/${user.role?.name === 'DP User' ? 'dp' : 'posp'}/exam`;

  const waMsg = passed
    ? `🧾 *SHIVAM INSURANCE BROKER ASSESSMENT REPORT*\n` +
      `---------------------------------------\n` +
      `*Candidate:* ${fullName}\n` +
      `*Assessment:* POSP/DP Onboarding Exam\n` +
      `*Score:* ${score} / ${totalQuestions}\n` +
      `*Result:* 🎉 PASS\n` +
      `---------------------------------------\n` +
      `*Congratulations!* You have successfully cleared your assessment exam. Your digital license certificate has been generated.\n\n` +
      `👉 *Download Certificate PDF:*\n${downloadUrl}\n` +
      `---------------------------------------\n` +
      `Thank you for onboarding with us! 🙏`
    : `🧾 *SHIVAM INSURANCE BROKER ASSESSMENT REPORT*\n` +
      `---------------------------------------\n` +
      `*Candidate:* ${fullName}\n` +
      `*Assessment:* POSP/DP Onboarding Exam\n` +
      `*Score:* ${score} / ${totalQuestions}\n` +
      `*Result:* ❌ FAILED\n` +
      `---------------------------------------\n` +
      `*Notice:* Unfortunately, you did not score the minimum required to clear this attempt. You are not eligible for a certificate yet. You need to retake the assessment.\n\n` +
      `👉 *Retake Assessment Exam:*\n${retakeUrl}\n` +
      `---------------------------------------\n` +
      `Keep learning and try again! 🙏`;

  if (process.env.WHATSAPP_ENABLED === 'true') {
    try {
      await sendWhatsAppMessage(mobile, waMsg);
    } catch (eWA) {
      console.error('Error sending WhatsApp message:', eWA);
    }
  }

  // 2. Email Alert (Pass Only)
  if (passed && email) {
    const portalUrl = `${frontendUrl}/${user.role?.name === 'DP User' ? 'dp' : 'posp'}/certificate`;
    try {
      await sendEmail({
        to: email,
        subject: 'Shivam Insurance Portal - Exam Passed & Certificate Details',
        html: `
          <div style="font-family: Arial, sans-serif; background-color: #f1f5f9; padding: 30px; text-align: left;">
            <div style="max-width: 480px; margin: 0 auto; background-color: #ffffff; border-radius: 8px; border: 1px solid #e2e8f0; padding: 25px; box-shadow: 0 4px 10px rgba(0, 0, 0, 0.02);">
              <h3 style="color: #10b981; margin-top: 0;">🎉 Congratulations, ${fullName}!</h3>
              <p style="color: #475569; font-size: 14px; line-height: 1.5;">
                You have successfully passed the POSP Onboarding Assessment exam with a score of <strong>${score}/${totalQuestions}</strong>.
              </p>
              <p style="color: #475569; font-size: 14px; line-height: 1.5; margin-bottom: 25px;">
                Your digital license certificate has been generated successfully. You can download your official PDF copy directly from the dashboard:
              </p>
              <div style="text-align: center; margin-bottom: 25px;">
                <a href="${portalUrl}" style="background-color: #0b306b; color: #ffffff; padding: 12px 24px; border-radius: 5px; text-decoration: none; font-weight: bold; display: inline-block;">
                  Download PDF Certificate
                </a>
              </div>
              <div style="border-top: 1px solid #f1f5f9; padding-top: 15px; font-size: 11px; color: #94a3b8;">
                © ${new Date().getFullYear()} Shivam Insurance Portal. All rights reserved.
              </div>
            </div>
          </div>
        `
      });
    } catch (e) {
      console.error('Error sending exam pass email:', e);
    }
  }
};

module.exports = { sendExamCompletionNotifications };
