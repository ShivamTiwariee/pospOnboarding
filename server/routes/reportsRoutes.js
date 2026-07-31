const express = require('express');
const router = express.Router();
const { getReportData, exportExcelReport } = require('../controllers/reportsController');
const { authenticate, requireRole } = require('../middleware/authMiddleware');

router.use(authenticate);
router.use(requireRole(['Admin', 'Super Admin']));

router.get('/', getReportData);
router.get('/export', exportExcelReport);

module.exports = router;
