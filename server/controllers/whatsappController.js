const { sendWhatsAppText, sendWhatsAppImage, sendWhatsAppDocument, getIsConnected } = require('../whatsapp/whatsappService');
const path = require('path');
const fs = require('fs');

const sendText = async (req, res, next) => {
  try {
    const { number, message } = req.body;
    if (!number || !message) return res.status(400).json({ message: 'Missing number or message' });

    if (!getIsConnected()) {
      return res.status(503).json({ message: 'WhatsApp Disconnected' });
    }

    await sendWhatsAppText(number, message);
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error Sending Message:', error);
    return res.status(500).json({ message: error.message });
  }
};

const sendImage = async (req, res, next) => {
  try {
    const { number, image, caption } = req.body;
    if (!number || !image) return res.status(400).json({ message: 'Missing number or image URL/path' });

    if (!getIsConnected()) {
      return res.status(503).json({ message: 'WhatsApp Disconnected' });
    }

    await sendWhatsAppImage(number, image, caption || '');
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error Sending Message:', error);
    return res.status(500).json({ message: error.message });
  }
};

const sendDocument = async (req, res, next) => {
  try {
    const { number, pdfPath, caption } = req.body;
    if (!number || !pdfPath) return res.status(400).json({ message: 'Missing number or pdfPath' });

    if (!getIsConnected()) {
      return res.status(503).json({ message: 'WhatsApp Disconnected' });
    }

    let resolvedPath = pdfPath;
    if (!pdfPath.startsWith('http')) {
      resolvedPath = path.isAbsolute(pdfPath) ? pdfPath : path.join(__dirname, '..', pdfPath);
      if (!fs.existsSync(resolvedPath)) {
        return res.status(404).json({ message: 'PDF file not found on server path' });
      }
    }

    await sendWhatsAppDocument(number, resolvedPath, caption || '');
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error('Error Sending Message:', error);
    return res.status(500).json({ message: error.message });
  }
};

module.exports = {
  sendText,
  sendImage,
  sendDocument
};
