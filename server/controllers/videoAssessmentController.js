const { VideoAssessment, VideoAssessmentQuestion } = require('../models');
const { logActivity } = require('../services/auditService');

// Admin Actions
const createVideoAssessment = async (req, res, next) => {
  try {
    const { title } = req.body;
    if (!title) return res.status(400).json({ message: 'Title is required' });
    if (!req.file) return res.status(400).json({ message: 'Video file is required' });

    const videoPath = `/api/training/video/${req.file.filename}`;

    const assessment = await VideoAssessment.create({
      title,
      videoPath,
      createdBy: req.user.id
    });

    await logActivity({
      userId: req.user.id,
      action: 'VIDEO_ASSESSMENT_CREATED',
      entity: 'video_assessments',
      entityId: assessment.id,
      ipAddress: req.ip
    });

    return res.status(201).json({ message: 'Video assessment created successfully', assessment });
  } catch (error) {
    next(error);
  }
};

const deleteVideoAssessment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const assessment = await VideoAssessment.findByPk(id);
    if (!assessment) return res.status(404).json({ message: 'Video assessment not found' });

    await assessment.destroy();

    await logActivity({
      userId: req.user.id,
      action: 'VIDEO_ASSESSMENT_DELETED',
      entity: 'video_assessments',
      entityId: id,
      ipAddress: req.ip
    });

    return res.status(200).json({ message: 'Video assessment deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const updateVideoAssessment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title } = req.body;

    const assessment = await VideoAssessment.findByPk(id);
    if (!assessment) return res.status(404).json({ message: 'Video assessment not found' });

    if (title) assessment.title = title;
    if (req.file) {
      assessment.videoPath = `/api/training/video/${req.file.filename}`;
    }

    await assessment.save();

    await logActivity({
      userId: req.user.id,
      action: 'VIDEO_ASSESSMENT_UPDATED',
      entity: 'video_assessments',
      entityId: assessment.id,
      ipAddress: req.ip
    });

    return res.status(200).json({ message: 'Video assessment updated successfully', assessment });
  } catch (error) {
    next(error);
  }
};

const addQuestionToAssessment = async (req, res, next) => {
  try {
    const { id } = req.params; // videoAssessmentId
    const { questionText, optionA, optionB, optionC, optionD, correctOption, marks } = req.body;

    if (!questionText || !optionA || !optionB || !optionC || !optionD || !correctOption) {
      return res.status(400).json({ message: 'All MCQ fields are required' });
    }

    const question = await VideoAssessmentQuestion.create({
      videoAssessmentId: id,
      questionText,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption: correctOption.toUpperCase(),
      marks: parseInt(marks || '1', 10),
      createdBy: req.user.id
    });

    return res.status(201).json({ message: 'Question added successfully', question });
  } catch (error) {
    next(error);
  }
};

const deleteQuestionFromAssessment = async (req, res, next) => {
  try {
    const { id } = req.params; // question id
    const question = await VideoAssessmentQuestion.findByPk(id);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    await question.destroy();
    return res.status(200).json({ message: 'Question deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// Candidate Actions
const getVideoAssessments = async (req, res, next) => {
  try {
    const assessments = await VideoAssessment.findAll({
      where: { status: 'active' },
      include: [{ model: VideoAssessmentQuestion, as: 'questions' }]
    });
    return res.status(200).json(assessments);
  } catch (error) {
    next(error);
  }
};

const submitVideoAssessment = async (req, res, next) => {
  try {
    const { id } = req.params; // videoAssessmentId
    const { answers } = req.body; // array of { questionId, selectedOption }

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ message: 'Invalid responses payload' });
    }

    const questions = await VideoAssessmentQuestion.findAll({ where: { videoAssessmentId: id } });

    let score = 0;
    let correctCount = 0;
    let totalMarks = questions.reduce((sum, q) => sum + q.marks, 0);

    questions.forEach(q => {
      const userAns = answers.find(a => a.questionId === q.id);
      if (userAns && userAns.selectedOption === q.correctOption) {
        score += q.marks;
        correctCount++;
      }
    });

    const passed = score >= (totalMarks * 0.5);

    return res.status(200).json({
      message: passed ? 'Assessment Passed' : 'Assessment Failed',
      score,
      totalMarks,
      correctCount,
      totalQuestions: questions.length,
      passed
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createVideoAssessment,
  updateVideoAssessment,
  deleteVideoAssessment,
  addQuestionToAssessment,
  deleteQuestionFromAssessment,
  getVideoAssessments,
  submitVideoAssessment
};
