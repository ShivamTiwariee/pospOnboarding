const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const errorHandler = require('./middleware/errorMiddleware');

// Import routes
const authRoutes = require('./routes/authRoutes');
const pospRoutes = require('./routes/pospRoutes');
const mispRoutes = require('./routes/mispRoutes');
const dpRoutes = require('./routes/dpRoutes');
const adminRoutes = require('./routes/adminRoutes');
const masterRoutes = require('./routes/masterRoutes');
const trainingRoutes = require('./routes/trainingRoutes');
const assessmentRoutes = require('./routes/assessmentRoutes');
const certificateRoutes = require('./routes/certificateRoutes');
const reportsRoutes = require('./routes/reportsRoutes');
const changeRequestRoutes = require('./routes/changeRequestRoutes');
const whatsappRoutes = require('./routes/whatsappRoutes');

const app = express();

const isVaptHardeningEnabled = process.env.VAPT_HARDENING_ENABLED === 'true';

// Rate Limiter implementation
const rateLimitCache = new Map();
const loginRateLimiter = (req, res, next) => {
  const ip = req.ip;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes window
  const max = 20; // max 20 requests per window

  if (!rateLimitCache.has(ip)) {
    rateLimitCache.set(ip, { count: 1, resetTime: now + windowMs });
    return next();
  }

  const record = rateLimitCache.get(ip);
  if (now > record.resetTime) {
    record.count = 1;
    record.resetTime = now + windowMs;
    return next();
  }

  record.count++;
  if (record.count > max) {
    return res.status(429).json({
      message: 'Too many login attempts from this IP. Please try again after 15 minutes.'
    });
  }
  next();
};

const getWhitelistedOrigins = () => {
  const defaults = [
    'http://localhost:3000', 'http://localhost:3001', 'http://localhost:3002', 'http://localhost:3003', 'http://localhost:3004', 'http://localhost:3005',
    'http://127.0.0.1:3000', 'http://127.0.0.1:3001', 'http://127.0.0.1:3002', 'http://127.0.0.1:3003', 'http://127.0.0.1:3004', 'http://127.0.0.1:3005'
  ];
  if (!process.env.PORTAL_FRONTEND_URL) return defaults;
  return process.env.PORTAL_FRONTEND_URL.split(',').map(url => url.trim());
};

const getCSPConnectSources = () => {
  const backendUrl = process.env.PORTAL_BACKEND_URL || 'http://localhost:5000';
  const origins = getWhitelistedOrigins();
  const wsOrigins = origins.map(url => url.replace(/^http/, 'ws'));
  return ["'self'", backendUrl, ...origins, ...wsOrigins];
};

const getCSPImageSources = () => {
  const backendUrl = process.env.PORTAL_BACKEND_URL || 'http://localhost:5000';
  return ["'self'", "data:", "blob:", backendUrl, "https://commondatastorage.googleapis.com"];
};

if (isVaptHardeningEnabled) {
  app.disable('x-powered-by');
}

// Middlewares
app.use(helmet(
  isVaptHardeningEnabled
    ? {
        crossOriginResourcePolicy: false,
        crossOriginEmbedderPolicy: false,
        contentSecurityPolicy: {
          directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdn.jsdelivr.net"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://fonts.googleapis.com"],
            fontSrc: ["'self'", "https://fonts.gstatic.com", "data:"],
            imgSrc: getCSPImageSources(),
            connectSrc: getCSPConnectSources()
          }
        }
      }
    : {
        crossOriginResourcePolicy: false,
        crossOriginEmbedderPolicy: false,
        contentSecurityPolicy: false
      }
));

if (isVaptHardeningEnabled) {
  app.use(cors({
    origin: getWhitelistedOrigins(),
    credentials: true
  }));
} else {
  app.use(cors());
}

// Apply Rate Limiting to Auth Login & OTP Verification routes when enabled
if (isVaptHardeningEnabled) {
  app.use('/api/auth/login', loginRateLimiter);
  app.use('/api/auth/verify-otp', loginRateLimiter);
}

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Global API Payload Decryption and Encryption Middleware
app.use((req, res, next) => {
  const { isEncryptionEnabled, decryptPayload, encryptPayload } = require('./helpers/encryptionHelper');
  
  if (isEncryptionEnabled() && req.body && req.body.ciphertext) {
    try {
      req.body = decryptPayload(req.body);
    } catch (err) {
      console.error('Failed to decrypt request body:', err);
      return res.status(400).json({ message: 'Invalid encrypted payload' });
    }
  }

  // Intercept res.json to automatically encrypt outgoing response JSON
  const originalJson = res.json;
  res.json = function (data) {
    if (isEncryptionEnabled() && data && !data.ciphertext) {
      const encryptedData = encryptPayload(data);
      return originalJson.call(this, encryptedData);
    }
    return originalJson.call(this, data);
  };

  // Intercept res.send to automatically encrypt outgoing response stringified JSON
  const originalSend = res.send;
  res.send = function (data) {
    if (isEncryptionEnabled() && data && typeof data === 'string') {
      try {
        const parsed = JSON.parse(data);
        if (parsed && parsed.ciphertext) {
          // Already encrypted, bypass to prevent double-encryption
          return originalSend.call(this, data);
        }
        const encryptedData = encryptPayload(parsed);
        res.setHeader('Content-Type', 'application/json');
        return originalSend.call(this, JSON.stringify(encryptedData));
      } catch (e) {
        // Not a JSON string (could be file stream, html, template etc.), bypass
      }
    }
    return originalSend.call(this, data);
  };

  next();
});

// Legacy absolute path URL rewriter
app.use((req, res, next) => {
  if (req.url.includes('/uploads/')) {
    const parts = req.url.split('/uploads/');
    req.url = '/uploads/' + parts[parts.length - 1];
  }
  next();
});

// Serve Static Uploads
app.use('/uploads', express.static(path.join(__dirname, process.env.UPLOAD_DIR || 'uploads')));

// Routes mapping
app.use('/api/auth', authRoutes);
app.use('/api/posp', pospRoutes);
app.use('/api/misp', mispRoutes);
app.use('/api/dp', dpRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/masters', masterRoutes);
app.use('/api/training', trainingRoutes);
app.use('/api/assessment', assessmentRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/change-requests', changeRequestRoutes);
app.use('/api/whatsapp', whatsappRoutes);

// Error Handler
app.use(errorHandler);

module.exports = app;
