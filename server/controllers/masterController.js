const { MasterData, Question } = require('../models');

const getMasters = async (req, res, next) => {
  try {
    const { type, parentId } = req.query;
    const filter = { status: 'active' };
    if (type) filter.type = type;
    if (parentId) filter.parentId = parentId;

    const data = await MasterData.findAll({ where: filter });
    return res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

const createMaster = async (req, res, next) => {
  try {
    const { type, code, name, parentId, metadata } = req.body;
    const newMaster = await MasterData.create({
      type, code, name, parentId, metadata, createdBy: req.user.id
    });
    return res.status(201).json(newMaster);
  } catch (error) {
    next(error);
  }
};

const deleteMaster = async (req, res, next) => {
  try {
    const { id } = req.params;
    const master = await MasterData.findByPk(id);
    if (!master) return res.status(404).json({ message: 'Master entry not found' });

    await master.destroy(); // Soft delete
    return res.status(200).json({ message: 'Master entry deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const getQuestions = async (req, res, next) => {
  try {
    const questions = await Question.findAll();
    return res.status(200).json(questions);
  } catch (error) {
    next(error);
  }
};

const createQuestion = async (req, res, next) => {
  try {
    const { questionText, optionA, optionB, optionC, optionD, correctOption, marks, negativeMarks } = req.body;
    const newQuestion = await Question.create({
      questionText, optionA, optionB, optionC, optionD, correctOption, marks, negativeMarks, createdBy: req.user.id
    });
    return res.status(201).json(newQuestion);
  } catch (error) {
    next(error);
  }
};

const deleteQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const question = await Question.findByPk(id);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    await question.destroy(); // Soft delete
    return res.status(200).json({ message: 'Question deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getMasters, createMaster, deleteMaster, getQuestions, createQuestion, deleteQuestion };
