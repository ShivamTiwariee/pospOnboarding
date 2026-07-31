const { Question, sequelize } = require('../models');

// Robust RFC-4180 compliant CSV Parser to handle quotes and comma-in-quotes
const parseCSV = (text) => {
  const rows = [];
  let currentRow = [''];
  let insideQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (insideQuotes && nextChar === '"') {
        currentRow[currentRow.length - 1] += '"';
        i++;
      } else {
        insideQuotes = !insideQuotes;
      }
    } else if (char === ',' && !insideQuotes) {
      currentRow.push('');
    } else if ((char === '\r' || char === '\n') && !insideQuotes) {
      if (char === '\r' && nextChar === '\n') i++;
      rows.push(currentRow.map(val => val.trim()));
      currentRow = [''];
    } else {
      currentRow[currentRow.length - 1] += char;
    }
  }
  if (currentRow.length > 1 || currentRow[0] !== '') {
    rows.push(currentRow.map(val => val.trim()));
  }
  if (rows.length < 2) return [];

  const headers = rows[0].map(h => h.replace(/^["']|["']$/g, '').trim());
  const data = [];
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (row.length === 1 && row[0] === '') continue;
    const record = {};
    headers.forEach((header, index) => {
      let val = row[index] || '';
      record[header] = val.replace(/^["']|["']$/g, '').trim();
    });
    data.push(record);
  }
  return data;
};

const getQuestions = async (req, res, next) => {
  try {
    const questions = await Question.findAll({ order: [['id', 'DESC']] });
    return res.status(200).json(questions);
  } catch (error) {
    next(error);
  }
};

const createQuestion = async (req, res, next) => {
  try {
    const { questionText, optionA, optionB, optionC, optionD, correctOption, marks, negativeMarks } = req.body;
    if (!questionText || !optionA || !optionB || !optionC || !optionD || !correctOption) {
      return res.status(400).json({ message: 'Required fields are missing.' });
    }
    
    let videoUrl = null;
    if (req.file) {
      videoUrl = `/api/training/video/${req.file.filename}`;
    }

    const question = await Question.create({
      questionText, optionA, optionB, optionC, optionD,
      correctOption: correctOption.toUpperCase(),
      marks: parseInt(marks || '1', 10),
      negativeMarks: parseFloat(negativeMarks || '0.0'),
      videoUrl,
      createdBy: req.user.id
    });
    return res.status(201).json({ message: 'Question created successfully.', question });
  } catch (error) {
    next(error);
  }
};

const updateQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { questionText, optionA, optionB, optionC, optionD, correctOption, marks, negativeMarks, status } = req.body;
    const question = await Question.findByPk(id);
    if (!question) return res.status(404).json({ message: 'Question not found.' });

    let videoUrl = question.videoUrl;
    if (req.file) {
      videoUrl = `/api/training/video/${req.file.filename}`;
    }

    question.questionText = questionText || question.questionText;
    question.optionA = optionA || question.optionA;
    question.optionB = optionB || question.optionB;
    question.optionC = optionC || question.optionC;
    question.optionD = optionD || question.optionD;
    question.correctOption = correctOption ? correctOption.toUpperCase() : question.correctOption;
    question.marks = marks !== undefined ? parseInt(marks, 10) : question.marks;
    question.negativeMarks = negativeMarks !== undefined ? parseFloat(negativeMarks) : question.negativeMarks;
    question.status = status || question.status;
    question.videoUrl = videoUrl;
    question.updatedBy = req.user.id;

    await question.save();
    return res.status(200).json({ message: 'Question updated successfully.', question });
  } catch (error) {
    next(error);
  }
};

const deleteQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const question = await Question.findByPk(id);
    if (!question) return res.status(404).json({ message: 'Question not found.' });
    await question.destroy();
    return res.status(200).json({ message: 'Question deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

const bulkUploadQuestions = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No CSV file was uploaded.' });
    const content = req.file.buffer.toString('utf-8');
    const rows = parseCSV(content);
    if (!rows.length) return res.status(400).json({ message: 'No questions parsed from CSV.' });

    const list = [];
    for (const r of rows) {
      const { questionText, optionA, optionB, optionC, optionD, correctOption } = r;
      if (!questionText || !optionA || !optionB || !optionC || !optionD || !correctOption) continue;
      const normalized = correctOption.trim().toUpperCase();
      if (!['A', 'B', 'C', 'D'].includes(normalized)) continue;

      // Skip duplicate checks
      const exists = await Question.findOne({ where: { questionText: questionText.trim() } });
      if (exists) continue;

      list.push({
        questionText: questionText.trim(),
        optionA: optionA.trim(),
        optionB: optionB.trim(),
        optionC: optionC.trim(),
        optionD: optionD.trim(),
        correctOption: normalized,
        marks: parseInt(r.marks || '1', 10),
        negativeMarks: parseFloat(r.negativeMarks || '0.0'),
        createdBy: req.user.id
      });
    }

    if (!list.length) return res.status(400).json({ message: 'No new/valid questions found to save.' });
    await Question.bulkCreate(list);
    return res.status(201).json({ message: `Successfully uploaded ${list.length} questions.`, count: list.length });
  } catch (error) {
    next(error);
  }
};

module.exports = { getQuestions, createQuestion, updateQuestion, deleteQuestion, bulkUploadQuestions };
