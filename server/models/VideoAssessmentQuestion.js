const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const VideoAssessmentQuestion = sequelize.define('VideoAssessmentQuestion', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  uuid: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false,
    unique: true
  },
  videoAssessmentId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  questionText: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  optionA: { type: DataTypes.STRING, allowNull: false },
  optionB: { type: DataTypes.STRING, allowNull: false },
  optionC: { type: DataTypes.STRING, allowNull: false },
  optionD: { type: DataTypes.STRING, allowNull: false },
  correctOption: {
    type: DataTypes.ENUM('A', 'B', 'C', 'D'),
    allowNull: false
  },
  marks: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    allowNull: false
  },
  negativeMarks: {
    type: DataTypes.FLOAT,
    defaultValue: 0.0,
    allowNull: false
  },
  createdBy: { type: DataTypes.INTEGER, allowNull: true }
}, {
  tableName: 'video_assessment_questions',
  paranoid: true
});

module.exports = VideoAssessmentQuestion;
