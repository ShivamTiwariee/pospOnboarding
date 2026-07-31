const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Question = sequelize.define('Question', {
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
  status: {
    type: DataTypes.STRING,
    defaultValue: 'active',
    allowNull: false
  },
  videoUrl: {
    type: DataTypes.STRING,
    allowNull: true
  },
  createdBy: { type: DataTypes.INTEGER, allowNull: true },
  updatedBy: { type: DataTypes.INTEGER, allowNull: true }
}, {
  tableName: 'questions',
  paranoid: true
});

module.exports = Question;
