const express = require('express');
const router = express.Router();
const { getModules, getProgress, updateProgress, streamVideo, downloadUserDocument } = require('../controllers/trainingController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

// Public route for HTML5 video range streaming
router.get('/video/:filename', streamVideo);

router.use(authenticate);
router.use(requireRole(['POSP User', 'DP User', 'Admin', 'Super Admin']));

router.get('/modules', getModules);
router.get('/progress', getProgress);
router.post('/progress', updateProgress);
router.get('/document/download/:filename', downloadUserDocument);

module.exports = router;
