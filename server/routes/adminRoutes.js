const express = require('express');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { 
  getDashboardStats, getUsers, getAuditLogs, downloadDocumentsZip, getBlockedUsers, unblockUser,
  getPassingPercentage, savePassingPercentage, bulkWhitelisting
} = require('../controllers/adminController');
const {
  getQuestions, createQuestion, updateQuestion, deleteQuestion, bulkUploadQuestions
} = require('../controllers/questionController');
const {
  createTrainingModule, deleteTrainingModule
} = require('../controllers/trainingAdminController');
const {
  createVideoAssessment, updateVideoAssessment, deleteVideoAssessment, addQuestionToAssessment, deleteQuestionFromAssessment
} = require('../controllers/videoAssessmentController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

const upload = multer({ storage: multer.memoryStorage() });

// Video Storage Destination
const videoStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '..', 'uploads', 'training');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'video-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const uploadVideo = multer({ 
  storage: videoStorage,
  limits: {
    fileSize: 100 * 1024 * 1024 // 100 MB max limit
  },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed = ['.mp4', '.avi', '.mov', '.mkv', '.webm', '.3gp', '.ogg'];
    const isVideoMime = file.mimetype && file.mimetype.startsWith('video/');
    if (allowed.includes(ext) || isVideoMime) {
      cb(null, true);
    } else {
      cb(new Error('Only standard video files (MP4, WEBM, AVI, MOV, MKV) are allowed!'), false);
    }
  }
});

router.use(authenticate);
router.use(requireRole(['Admin', 'Super Admin']));

router.get('/stats', getDashboardStats);
router.get('/users', getUsers);
router.post('/bulk-whitelisting', upload.single('file'), bulkWhitelisting);
router.get('/audit-logs', getAuditLogs);
router.get('/download-zip/:userId', downloadDocumentsZip);
router.get('/blocked-users', getBlockedUsers);
router.post('/unblock-user', unblockUser);

// Question Management Endpoints
router.get('/questions', getQuestions);
router.post('/questions', uploadVideo.single('video'), createQuestion);
router.put('/questions/:id', uploadVideo.single('video'), updateQuestion);
router.delete('/questions/:id', deleteQuestion);
router.post('/questions/bulk-upload', upload.single('file'), bulkUploadQuestions);
router.get('/questions/passing-percentage', getPassingPercentage);
router.post('/questions/passing-percentage', savePassingPercentage);

// Training Video Management Endpoints
router.post('/training/upload', uploadVideo.single('video'), createTrainingModule);
router.delete('/training/modules/:id', deleteTrainingModule);

// Video MCQ Assessments Management Endpoints
router.post('/video-assessments', uploadVideo.single('video'), createVideoAssessment);
router.put('/video-assessments/:id', uploadVideo.single('video'), updateVideoAssessment);
router.delete('/video-assessments/:id', deleteVideoAssessment);
router.post('/video-assessments/:id/questions', addQuestionToAssessment);
router.delete('/video-assessments/questions/:id', deleteQuestionFromAssessment);

module.exports = router;
