const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, uploadDocument } = require('../controllers/pospController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(authenticate);
router.use(requireRole(['POSP User', 'DP User']));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/upload-document', upload.single('document'), uploadDocument);

module.exports = router;
