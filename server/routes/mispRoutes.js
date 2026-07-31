const express = require('express');
const router = express.Router();
const { getProfile, updateProfile, uploadDocument } = require('../controllers/mispController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(authenticate);
router.use(requireRole('MISP User'));

router.get('/profile', getProfile);
router.put('/profile', updateProfile);
router.post('/upload-document', upload.single('document'), uploadDocument);

module.exports = router;
