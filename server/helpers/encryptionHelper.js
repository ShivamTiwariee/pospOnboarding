const crypto = require('crypto');
require('dotenv').config();

const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || 'super_secret_posp_key_32_characters_long_key_2026';
// Static IV for searchable unique fields:
const STATIC_IV = Buffer.from((process.env.STATIC_IV || 'posp_static_iv_16_bytes_long_2026').slice(0, 16), 'utf8');

// Ensure the key buffer is exactly 32 bytes for AES-256-CBC compatibility
const getKeyBuffer = () => {
  const keyBuf = Buffer.alloc(32);
  const srcBuf = Buffer.from(ENCRYPTION_KEY);
  srcBuf.copy(keyBuf);
  return keyBuf;
};

const isEncryptionEnabled = () => {
  return process.env.ENCRYPTION_ENABLED !== 'false';
};

const encrypt = (text) => {
  if (!isEncryptionEnabled()) return text;
  if (!text) return text;
  
  try {
    const cipher = crypto.createCipheriv('aes-256-cbc', getKeyBuffer(), STATIC_IV);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return 'ENC:' + encrypted;
  } catch (error) {
    console.error('Encryption failed:', error);
    return text;
  }
};

const decrypt = (text) => {
  if (!text) return text;
  if (!text.startsWith('ENC:')) return text;
  
  try {
    const encryptedText = text.replace('ENC:', '');
    const decipher = crypto.createDecipheriv('aes-256-cbc', getKeyBuffer(), STATIC_IV);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.warn(`Decryption failed (falling back to original value): ${error.message}`);
    return text;
  }
};

const encryptFileBuffer = (buffer) => {
  if (!isEncryptionEnabled()) return buffer;
  try {
    const cipher = crypto.createCipheriv('aes-256-cbc', getKeyBuffer(), STATIC_IV);
    const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
    const header = Buffer.from('ENC_FILE:');
    return Buffer.concat([header, encrypted]);
  } catch (error) {
    console.error('File encryption failed:', error);
    return buffer;
  }
};

const decryptFileBuffer = (buffer) => {
  const header = Buffer.from('ENC_FILE:');
  if (buffer.length < header.length || !buffer.subarray(0, header.length).equals(header)) {
    return buffer;
  }
  try {
    const encryptedData = buffer.subarray(header.length);
    const decipher = crypto.createDecipheriv('aes-256-cbc', getKeyBuffer(), STATIC_IV);
    return Buffer.concat([decipher.update(encryptedData), decipher.final()]);
  } catch (error) {
    console.error('File decryption failed:', error);
    return buffer;
  }
};

const encryptPayload = (data) => {
  if (!isEncryptionEnabled()) return data;
  if (!data) return data;
  try {
    const text = typeof data === 'string' ? data : JSON.stringify(data);
    const cipher = crypto.createCipheriv('aes-256-cbc', getKeyBuffer(), STATIC_IV);
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    return { ciphertext: 'ENC_PAYLOAD:' + encrypted };
  } catch (error) {
    console.error('Payload encryption failed:', error);
    return data;
  }
};

const decryptPayload = (data) => {
  if (!data || !data.ciphertext || !data.ciphertext.startsWith('ENC_PAYLOAD:')) return data;
  try {
    const encryptedText = data.ciphertext.replace('ENC_PAYLOAD:', '');
    const decipher = crypto.createDecipheriv('aes-256-cbc', getKeyBuffer(), STATIC_IV);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return JSON.parse(decrypted);
  } catch (error) {
    console.error('Payload decryption failed:', error);
    return data;
  }
};

module.exports = {
  isEncryptionEnabled,
  encrypt,
  decrypt,
  encryptFileBuffer,
  decryptFileBuffer,
  encryptPayload,
  decryptPayload
};
