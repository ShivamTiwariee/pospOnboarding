import API from './api';

/**
 * Sends a plain text WhatsApp message using the self-hosted Baileys gateway.
 * @param {string} number - The 10-digit or country-coded phone number.
 * @param {string} message - The message body.
 */
export const sendWhatsAppText = async (number, message) => {
  const response = await API.post('/whatsapp/send', { number, message });
  return response.data;
};

/**
 * Sends an image WhatsApp message with a caption.
 * @param {string} number - Phone number.
 * @param {string} image - Image URL or server-accessible absolute path.
 * @param {string} [caption] - Text caption for the image.
 */
export const sendWhatsAppImage = async (number, image, caption = '') => {
  const response = await API.post('/whatsapp/send-image', { number, image, caption });
  return response.data;
};

/**
 * Sends a PDF document WhatsApp message.
 * @param {string} number - Phone number.
 * @param {string} pdfPath - Local server PDF filepath or downloadable document URL.
 * @param {string} [caption] - Optional description caption.
 */
export const sendWhatsAppDocument = async (number, pdfPath, caption = '') => {
  const response = await API.post('/whatsapp/send-document', { number, pdfPath, caption });
  return response.data;
};

export default {
  sendWhatsAppText,
  sendWhatsAppImage,
  sendWhatsAppDocument
};
