const express = require('express');
const router = express.Router();
const { 
  issueCertificate, downloadCertificate, emailCertificate, verifyCertificate, downloadCertificatePublic 
} = require('../controllers/certificateController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

// Public Verification & Direct Download Routes
router.get('/verify/:uuid', verifyCertificate);
router.get('/public-download/:uuid', downloadCertificatePublic);

// Authenticated POSP Candidate routes
router.post('/issue', authenticate, requireRole(['POSP User', 'DP User']), issueCertificate);
router.get('/download', authenticate, requireRole(['POSP User', 'DP User']), downloadCertificate);
router.post('/email', authenticate, requireRole(['POSP User', 'DP User']), emailCertificate);

module.exports = router;
