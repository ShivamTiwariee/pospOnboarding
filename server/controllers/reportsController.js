const ExcelJS = require('exceljs');
const { User, POSPProfile, MISPProfile, AssessmentAttempt, Certificate } = require('../models');

const getReportData = async (req, res, next) => {
  try {
    const { type } = req.query; // type: posp, misp, exams, certificates
    let data = [];

    if (type === 'posp') {
      data = await POSPProfile.findAll({ include: [{ model: User, as: 'user', attributes: ['email', 'mobile'] }] });
    } else if (type === 'misp') {
      data = await MISPProfile.findAll({ include: [{ model: User, as: 'user', attributes: ['email', 'mobile'] }] });
    } else if (type === 'exams') {
      data = await AssessmentAttempt.findAll({ include: [{ model: User, as: 'user', attributes: ['email'] }] });
    } else if (type === 'certificates') {
      data = await Certificate.findAll({ include: [{ model: User, as: 'user', attributes: ['email'] }] });
    } else {
      return res.status(400).json({ message: 'Invalid report type requested' });
    }

    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

const exportExcelReport = async (req, res, next) => {
  try {
    const { type } = req.query;
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet(`${type} Report`);

    if (type === 'posp') {
      worksheet.columns = [
        { header: 'Full Name', key: 'fullName', width: 25 },
        { header: 'Email', key: 'email', width: 25 },
        { header: 'Mobile', key: 'mobile', width: 15 },
        { header: 'City', key: 'city', width: 15 },
        { header: 'Status', key: 'status', width: 15 }
      ];

      const records = await POSPProfile.findAll({ include: [{ model: User, as: 'user', attributes: ['email', 'mobile'] }] });
      records.forEach(r => worksheet.addRow({
        fullName: r.fullName || 'N/A', email: r.user?.email || 'N/A', mobile: r.user?.mobile || 'N/A', city: r.city || 'N/A', status: r.status
      }));
    } else if (type === 'exams') {
      worksheet.columns = [
        { header: 'User Email', key: 'email', width: 30 },
        { header: 'Score', key: 'score', width: 10 },
        { header: 'Total Questions', key: 'totalQuestions', width: 15 },
        { header: 'Result', key: 'result', width: 15 }
      ];

      const attempts = await AssessmentAttempt.findAll({ include: [{ model: User, as: 'user', attributes: ['email'] }] });
      attempts.forEach(a => worksheet.addRow({
        email: a.user?.email || 'N/A', score: a.score, totalQuestions: a.totalQuestions, result: a.passed ? 'PASSED' : 'FAILED'
      }));
    } else {
      return res.status(400).json({ message: 'Excel export not configured for type ' + type });
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=report-${type}-${Date.now()}.xlsx`);
    await workbook.xlsx.write(res);
    return res.end();
  } catch (error) {
    next(error);
  }
};

module.exports = { getReportData, exportExcelReport };
