const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserTrainingProgress = sequelize.define('UserTrainingProgress', {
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
  userId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  moduleId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  progressPercent: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false
  },
  isCompleted: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false
  },
  timeSpentSeconds: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false
  },
  createdBy: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  updatedBy: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'user_training_progress',
  paranoid: true
});

module.exports = UserTrainingProgress;
