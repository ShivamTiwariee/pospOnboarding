const { Question, AssessmentAttempt, UserTrainingProgress, MasterData, sequelize, User, Role, POSPProfile, Certificate, TrainingVideo } = require('../models');
const { logActivity } = require('../services/auditService');
const { sendExamCompletionNotifications } = require('../services/notificationService');
const { generateCertificatePDF } = require('../services/pdfService');
const path = require('path');
const fs = require('fs');

const startExam = async (req, res, next) => {
  try {
    // Check if the user has already passed the assessment in any previous attempt
    const alreadyPassed = await AssessmentAttempt.findOne({
      where: { userId: req.user.id, passed: true }
    });
    if (alreadyPassed) {
      return res.status(403).json({ message: 'You have already passed the exam. Re-taking the exam is not allowed.' });
    }

    // Verify training is 100% complete
    const totalModules = await TrainingVideo.count({ where: { status: 'active' } });
    const completedCount = await UserTrainingProgress.count({ where: { userId: req.user.id, isCompleted: true } });
    
    if (totalModules === 0 || completedCount < totalModules) {
      return res.status(403).json({ message: 'Please complete all training modules before starting the assessment.' });
    }

    // Pull 30 random questions
    const questions = await Question.findAll({
      where: { status: 'active' },
      order: sequelize.literal('RAND()'),
      limit: 30,
      attributes: ['id', 'questionText', 'optionA', 'optionB', 'optionC', 'optionD', 'marks', 'videoUrl']
    });

    return res.status(200).json(questions);
  } catch (error) {
    next(error);
  }
};

const submitExam = async (req, res, next) => {
  try {
    const { answers } = req.body; // Array of { questionId, selectedOption }
    if (!answers || !Array.isArray(answers)) return res.status(400).json({ message: 'Invalid exam answers payload' });

    const questionIds = answers.map(a => a.questionId);
    const questions = await Question.findAll({ where: { id: questionIds } });

    let score = 0;
    let correctAnswers = 0;
    let incorrectAnswers = 0;
    const totalQuestions = questions.length;

    questions.forEach(q => {
      const userAns = answers.find(a => a.questionId === q.id);
      if (userAns && userAns.selectedOption === q.correctOption) {
        score += q.marks;
        correctAnswers++;
      } else {
        score -= q.negativeMarks;
        incorrectAnswers++;
      }
    });

    const maxScore = questions.reduce((sum, q) => sum + q.marks, 0);
    
    // Fetch passing percentage dynamically from master data (defaulting to 50%)
    let passingPercentage = 50.0;
    try {
      const config = await MasterData.findOne({ where: { type: 'SYSTEM_CONFIG', code: 'EXAM_PASSING_PERCENTAGE' } });
      if (config && config.name) {
        const parsedPercent = parseFloat(config.name);
        if (!isNaN(parsedPercent)) passingPercentage = parsedPercent;
      }
    } catch (e) {
      console.error('Error fetching passing percentage:', e);
    }

    const passed = score >= (maxScore * (passingPercentage / 100));

    const attempt = await AssessmentAttempt.create({
      userId: req.user.id, score, totalQuestions, correctAnswers, incorrectAnswers, passed, createdBy: req.user.id
    });

    await logActivity({
      userId: req.user.id, action: 'ASSESSMENT_SUBMITTED',
      entity: 'assessment_attempts', entityId: attempt.id, newValue: attempt.toJSON(), ipAddress: req.ip
    });

    // 1. Fetch user profile name and mobile
    const user = await User.findByPk(req.user.id, {
      include: [
        { model: Role, as: 'role' },
        { model: POSPProfile, as: 'pospProfile' }
      ]
    });

    const fullName = user?.pospProfile ? user.pospProfile.fullName : 'Candidate';

    // 2. Auto-issue certificate on passing
    if (passed && user) {
      let certificate = await Certificate.findOne({ where: { userId: user.id } });
      if (!certificate) {
        const certificateNumber = `CERT-POSP-${Date.now()}`;
        const relativePath = `uploads/certificates/cert-${user.uuid}.pdf`;
        const filePath = path.join(__dirname, '..', relativePath);
        const dateStr = new Date().toLocaleDateString();

        try {
          await generateCertificatePDF(fullName, certificateNumber, dateStr, filePath);
          await Certificate.create({
            userId: user.id, certificateNumber, pdfPath: relativePath, qrCodeData: `https://insuranceportal.com/verify-certificate/${user.uuid}`,
            issuedAt: new Date(), createdBy: user.id
          });
        } catch (ePDF) {
          console.error('Error auto-generating PDF on pass:', ePDF);
        }
      }
    }

    // 3. Dispatch notifications (WhatsApp to all, Email if passed)
    if (user) {
      await sendExamCompletionNotifications(user, attempt);
    }

    return res.status(200).json({ message: passed ? 'Congratulations! You passed the exam.' : 'You did not pass. Please try again.', attempt });
  } catch (error) {
    next(error);
  }
};

const getAttempts = async (req, res, next) => {
  try {
    const attempts = await AssessmentAttempt.findAll({
      where: { userId: req.user.id },
      order: [['completedAt', 'DESC']]
    });
    return res.status(200).json(attempts);
  } catch (error) {
    next(error);
  }
};

module.exports = { startExam, submitExam, getAttempts };
