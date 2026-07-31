const fs = require('fs');
const path = require('path');
const { sendTwilioMessage, sendCustomHttpMessage } = require('./gatewayService');

/**
 * Sends a real or mock WhatsApp message based on environment configurations.
 * @param {string} mobile 
 * @param {string} message 
 */
const sendWhatsAppMessage = async (mobile, message) => {
  const provider = process.env.WHATSAPP_PROVIDER || 'mock';
  
  // Clean format mobile number to ensure it has '+' prefix (except for local Baileys/Custom formatting)
  let cleanMobile = mobile.replace(/\D/g, '');
  if (cleanMobile.length === 10) {
    cleanMobile = `+91${cleanMobile}`;
  } else if (!cleanMobile.startsWith('+') && cleanMobile.length > 10) {
    cleanMobile = `+${cleanMobile}`;
  }

  // 1. Local Audit Log
  try {
    const logMessage = `[${new Date().toISOString()}] Provider: ${provider} | To: ${cleanMobile} | Message: ${message}\n`;
    const logPath = path.join(__dirname, '..', 'whatsapp_logs.txt');
    fs.appendFileSync(logPath, logMessage, 'utf-8');
  } catch (err) {
    console.error('Failed to log WhatsApp alert locally:', err);
  }

  // 2. Route by Provider
  if (provider === 'mock') {
    console.log('\x1b[36m%s\x1b[0m', `[WHATSAPP MOCK] Sent to ${cleanMobile}`);
    console.log(`Message: "${message}"`);
    return true;
  }

  if (provider === 'baileys') {
    try {
      console.log(`[WHATSAPP SERVICE] Dispatching via Baileys to ${cleanMobile}...`);
      const { sendWhatsAppText } = require('../whatsapp/whatsappService');
      await sendWhatsAppText(cleanMobile, message);
      console.log(`[WHATSAPP SERVICE] Baileys message sent successfully to ${cleanMobile}`);
      return true;
    } catch (error) {
      console.error('[WHATSAPP SERVICE] Baileys dispatch failed:', error.message);
      return false;
    }
  }

  if (provider === 'twilio') {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM;

    if (!sid || !token || !from) {
      console.error('[WHATSAPP SERVICE] Twilio credentials missing in environment (.env)');
      return false;
    }

    try {
      console.log(`[WHATSAPP SERVICE] Dispatching via Twilio to ${cleanMobile}...`);
      await sendTwilioMessage(sid, token, from, cleanMobile, message);
      console.log(`[WHATSAPP SERVICE] Twilio message sent successfully to ${cleanMobile}`);
      return true;
    } catch (error) {
      console.error('[WHATSAPP SERVICE] Twilio dispatch failed:', error.message);
      return false;
    }
  }

  if (provider === 'custom_http') {
    const apiUrl = process.env.WHATSAPP_API_URL;
    const apiToken = process.env.WHATSAPP_API_TOKEN;

    if (!apiUrl) {
      console.error('[WHATSAPP SERVICE] Custom HTTP Gateway URL (WHATSAPP_API_URL) is missing');
      return false;
    }

    try {
      console.log(`[WHATSAPP SERVICE] Dispatching via Custom HTTP Gateway to ${cleanMobile}...`);
      await sendCustomHttpMessage(apiUrl, apiToken, cleanMobile, message);
      console.log(`[WHATSAPP SERVICE] Custom HTTP Gateway message sent successfully to ${cleanMobile}`);
      return true;
    } catch (error) {
      console.error('[WHATSAPP SERVICE] Custom HTTP dispatch failed:', error.message);
      return false;
    }
  }

  console.error(`[WHATSAPP SERVICE] Unsupported provider: ${provider}`);
  return false;
};

module.exports = { sendWhatsAppMessage };
