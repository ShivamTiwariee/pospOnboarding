const express = require('express');
const router = express.Router();
const { startExam, submitExam, getAttempts } = require('../controllers/assessmentController');
const { getVideoAssessments, submitVideoAssessment } = require('../controllers/videoAssessmentController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.use(authenticate);

// Exam center endpoints restricted to candidates
router.get('/exam', requireRole(['POSP User', 'DP User']), startExam);
router.post('/submit', requireRole(['POSP User', 'DP User']), submitExam);
router.get('/history', requireRole(['POSP User', 'DP User']), getAttempts);

// Video MCQ Assessments list accessible to both candidates and admins
router.get('/video-assessments', requireRole(['POSP User', 'DP User', 'Admin', 'Super Admin']), getVideoAssessments);
router.post('/video-assessments/:id/submit', requireRole(['POSP User', 'DP User']), submitVideoAssessment);

module.exports = router;
