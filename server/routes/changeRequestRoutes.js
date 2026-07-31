const express = require('express');
const router = express.Router();
const { 
  createChangeRequest, 
  getMyChangeRequests, 
  getPendingChangeRequests, 
  verifyChangeRequest 
} = require('../controllers/changeRequestController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(authenticate);

// Submit request and fetch own requests
router.post('/', upload.single('document'), createChangeRequest);
router.get('/my', getMyChangeRequests);

// Admin operations
router.get('/pending', requireRole(['Admin', 'Super Admin']), getPendingChangeRequests);
router.post('/verify', requireRole(['Admin', 'Super Admin']), verifyChangeRequest);

module.exports = router;
