const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, Browsers, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');
const pino = require('pino');
const path = require('path');
const fs = require('fs');

let sock = null;
let isConnected = false;

const initWhatsApp = async () => {
  try {
    const sessionDir = path.join(__dirname, 'session');
    if (!fs.existsSync(sessionDir)) {
      fs.mkdirSync(sessionDir, { recursive: true });
    }

    const { state, saveCreds } = await useMultiFileAuthState(sessionDir);
    const { version } = await fetchLatestBaileysVersion();
    console.log(`Using WhatsApp Web Version: v${version.join('.')}`);

    sock = makeWASocket({
      auth: state,
      logger: pino({ level: 'silent' }),
      printQRInTerminal: false,
      browser: Browsers.macOS('Desktop'),
      version
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('connection.update', (update) => {
      const { connection, lastDisconnect, qr } = update;

      if (qr) {
        console.log('\n--- SCAN THIS QR CODE WITH WHATSAPP TO CONNECT ---');
        qrcode.generate(qr, { small: true });
        console.log('QR Generated');
      }

      if (connection === 'close') {
        const statusCode = lastDisconnect?.error?.output?.statusCode;
        const shouldReconnect = statusCode !== DisconnectReason.loggedOut && statusCode !== 405;
        
        console.log('WhatsApp Disconnected. Reason:', lastDisconnect?.error || 'Unknown');
        isConnected = false;
        if (shouldReconnect) {
          console.log('Auto Reconnected');
          initWhatsApp();
        } else {
          console.log('Connection failed (405 or Logged Out). Wiping session cache...');
          try {
            fs.rmSync(sessionDir, { recursive: true, force: true });
            console.log('Session cache cleared. Please restart the server to scan a fresh QR code.');
          } catch (rmErr) {
            console.error('Failed to wipe session folder:', rmErr);
          }
        }
      } else if (connection === 'open') {
        console.log('WhatsApp Connected');
        isConnected = true;
      }
    });
  } catch (err) {
    console.error('Error starting Baileys engine:', err);
  }
};

const sanitizeJid = (number) => {
  let clean = number.replace(/\D/g, '');
  if (clean.length === 10) clean = `91${clean}`;
  return `${clean}@s.whatsapp.net`;
};

const sendWhatsAppText = async (number, message) => {
  if (!sock || !isConnected) throw new Error('WhatsApp Disconnected');
  const jid = sanitizeJid(number);
  await sock.sendMessage(jid, { text: message });
  console.log('Message Sent');
};

const sendWhatsAppImage = async (number, imageUrl, caption) => {
  if (!sock || !isConnected) throw new Error('WhatsApp Disconnected');
  const jid = sanitizeJid(number);
  const imageSource = imageUrl.startsWith('http') ? { url: imageUrl } : fs.readFileSync(imageUrl);
  await sock.sendMessage(jid, { image: imageSource, caption });
  console.log('Message Sent (Image)');
};

const sendWhatsAppDocument = async (number, docPath, caption) => {
  if (!sock || !isConnected) throw new Error('WhatsApp Disconnected');
  const jid = sanitizeJid(number);
  const fileName = path.basename(docPath);
  const docSource = docPath.startsWith('http') ? { url: docPath } : fs.readFileSync(docPath);
  
  await sock.sendMessage(jid, { 
    document: docSource, 
    mimetype: 'application/pdf', 
    fileName: fileName,
    caption: caption 
  });
  console.log('Message Sent (Document)');
};

module.exports = {
  initWhatsApp,
  sendWhatsAppText,
  sendWhatsAppImage,
  sendWhatsAppDocument,
  getIsConnected: () => isConnected
};
