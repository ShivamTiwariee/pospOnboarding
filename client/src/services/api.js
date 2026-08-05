import axios from 'axios';

const ENCRYPTION_KEY = process.env.REACT_APP_ENCRYPTION_KEY || 'super_secret_posp_key_32_characters_long_key_2026';
const STATIC_IV = (process.env.REACT_APP_STATIC_IV || 'posp_static_iv_16_bytes_long_2026').slice(0, 16);

// Helper to convert string to ArrayBuffer
const strToBuf = (str) => new TextEncoder().encode(str);

// Helper to convert ArrayBuffer to hex string
const bufToHex = (buf) => Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');

// Helper to convert hex string to ArrayBuffer
const hexToBuf = (hex) => {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
  }
  return bytes;
};

// Import raw key for AES-CBC
const getCryptoKey = async () => {
  const keyBytes = new Uint8Array(32);
  const srcBytes = strToBuf(ENCRYPTION_KEY);
  keyBytes.set(srcBytes.subarray(0, 32));
  
  return window.crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'AES-CBC' },
    false,
    ['encrypt', 'decrypt']
  );
};

const encryptPayload = async (data) => {
  try {
    const text = typeof data === 'string' ? data : JSON.stringify(data);
    const key = await getCryptoKey();
    const iv = strToBuf(STATIC_IV);
    const encrypted = await window.crypto.subtle.encrypt(
      { name: 'AES-CBC', iv },
      key,
      strToBuf(text)
    );
    return { ciphertext: 'ENC_PAYLOAD:' + bufToHex(encrypted) };
  } catch (err) {
    console.error('Frontend encryption failed:', err);
    throw err;
  }
};

const decryptPayload = async (data) => {
  if (!data || !data.ciphertext || !data.ciphertext.startsWith('ENC_PAYLOAD:')) return data;
  try {
    const hex = data.ciphertext.replace('ENC_PAYLOAD:', '');
    const key = await getCryptoKey();
    const iv = strToBuf(STATIC_IV);
    const decrypted = await window.crypto.subtle.decrypt(
      { name: 'AES-CBC', iv },
      key,
      hexToBuf(hex)
    );
    const text = new TextDecoder().decode(decrypted);
    return JSON.parse(text);
  } catch (err) {
    console.error('Frontend decryption failed:', err);
    throw err;
  }
};

// Check if encryption is enabled
const isEncryptionEnabled = process.env.REACT_APP_ENCRYPTION_ENABLED !== 'false';

export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
export const BASE_URL = API_URL.replace(/\/api$/, '').replace(/\/$/, '');

const API = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Inject Token & Encrypt Payload
API.interceptors.request.use(async (config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  
  // Encrypt JSON request payload
  if (isEncryptionEnabled && config.data && !(config.data instanceof FormData)) {
    config.data = await encryptPayload(config.data);
  }
  
  return config;
}, (error) => {
  return Promise.reject(error);
});

// Response Interceptor: Handle Token Refresh & Decrypt Payload
API.interceptors.response.use(async (response) => {
  if (isEncryptionEnabled && response.data && response.data.ciphertext) {
    response.data = await decryptPayload(response.data);
  }
  return response;
}, async (error) => {
  const originalRequest = error.config;
  
  // Decrypt error payload first so we can read error message / code
  if (isEncryptionEnabled && error.response && error.response.data && error.response.data.ciphertext) {
    error.response.data = await decryptPayload(error.response.data);
  }

  if (error.response && error.response.status === 401 && !originalRequest._retry) {
    originalRequest._retry = true;
    const refreshToken = localStorage.getItem('refreshToken');
    if (refreshToken) {
      try {
        const res = await axios.post(`${API.defaults.baseURL}/auth/refresh-token`, { token: refreshToken });
        localStorage.setItem('accessToken', res.data.accessToken);
        localStorage.setItem('refreshToken', res.data.refreshToken);
        
        // Retry the original request
        originalRequest.headers.Authorization = `Bearer ${res.data.accessToken}`;
        return API(originalRequest);
      } catch (refreshErr) {
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshErr);
      }
    }
  }
  return Promise.reject(error);
});

export const loginApi = (credentials) => API.post('/auth/login', credentials);
export const signupApi = (userData) => API.post('/auth/signup', userData);
export const verifyOtpApi = (payload) => API.post('/auth/verify-otp', payload);
export const forgotPasswordApi = (payload) => API.post('/auth/forgot-password', payload);
export const verifyResetOtpApi = (payload) => API.post('/auth/verify-reset-otp', payload);
export const resetPasswordApi = (payload) => API.post('/auth/reset-password', payload);
export const getAdminStatsApi = () => API.get('/admin/stats');
export const getPassingPercentageApi = () => API.get('/admin/questions/passing-percentage');
export const savePassingPercentageApi = (payload) => API.post('/admin/questions/passing-percentage', payload);
export const bulkWhitelistingApi = (formData) => API.post('/admin/bulk-whitelisting', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

// MISP Profile & Onboarding endpoints
export const getMispProfileApi = () => API.get('/misp/profile');
export const updateMispProfileApi = (payload) => API.put('/misp/profile', payload);
export const uploadMispDocApi = (formData) => API.post('/misp/upload-document', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

// Change Requests endpoints
export const getMyChangeRequestsApi = () => API.get('/change-requests/my');
export const createChangeRequestApi = (formData) => API.post('/change-requests', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
export const getPendingChangeRequestsApi = () => API.get('/change-requests/pending');
export const verifyChangeRequestApi = (payload) => API.post('/change-requests/verify', payload);

// POSP/DP Profile & Onboarding endpoints
export const getPospProfileApi = () => API.get('/posp/profile');
export const updatePospProfileApi = (payload) => API.put('/posp/profile', payload);
export const uploadPospDocApi = (formData) => API.post('/posp/upload-document', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

// Training Center endpoints
export const getTrainingModulesApi = () => API.get('/training/modules');
export const getTrainingProgressApi = () => API.get('/training/progress');
export const updateTrainingProgressApi = (payload) => API.post('/training/progress', payload);

// Assessment & Exam Center endpoints
export const getExamQuestionsApi = () => API.get('/assessment/exam');
export const submitExamApi = (payload) => API.post('/assessment/submit', payload);
export const getAssessmentHistoryApi = () => API.get('/assessment/history');

// Admin Users endpoints
export const getAdminUsersApi = () => API.get('/admin/users');
export const downloadUserDocsZipApi = (userId) => API.get(`/admin/download-zip/${userId}`, { responseType: 'blob' });

// Admin Question Management endpoints
export const getAdminQuestionsApi = () => API.get('/admin/questions');
export const createQuestionApi = (payload) => API.post('/admin/questions', payload, { headers: { 'Content-Type': 'multipart/form-data' } });
export const updateQuestionApi = (id, payload) => API.put(`/admin/questions/${id}`, payload, { headers: { 'Content-Type': 'multipart/form-data' } });
export const deleteQuestionApi = (id) => API.delete(`/admin/questions/${id}`);
export const bulkUploadQuestionsApi = (formData) => API.post('/admin/questions/bulk-upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } });

export { encryptPayload, decryptPayload };
export default API;
