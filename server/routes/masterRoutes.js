const express = require('express');
const router = express.Router();
const { getMasters, createMaster, deleteMaster, getQuestions, createQuestion, deleteQuestion } = require('../controllers/masterController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.use(authenticate);

// Public dropdown read access
router.get('/', getMasters);

// Admin-only write controls
router.post('/', requireRole(['Admin', 'Super Admin']), createMaster);
router.delete('/:id', requireRole(['Admin', 'Super Admin']), deleteMaster);

// MCQ bank controls
router.get('/questions', requireRole(['Admin', 'Super Admin']), getQuestions);
router.post('/questions', requireRole(['Admin', 'Super Admin']), createQuestion);
router.delete('/questions/:id', requireRole(['Admin', 'Super Admin']), deleteQuestion);

module.exports = router;
