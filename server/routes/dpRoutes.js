const express = require('express');
const router = express.Router();
const { getAssignedApplications, verifyDocument, submitVerification } = require('../controllers/dpController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.use(authenticate);
router.use(requireRole(['DP User', 'Admin', 'Super Admin']));

router.get('/applications', getAssignedApplications);
router.post('/verify-document', verifyDocument);
router.post('/submit-verification', submitVerification);

module.exports = router;
