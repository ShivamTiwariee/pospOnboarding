const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MasterData = sequelize.define('MasterData', {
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
  type: {
    type: DataTypes.STRING,
    allowNull: false // STATE, CITY, DISTRICT, INSURANCE_COMPANY, VEHICLE_TYPE, BUSINESS_TYPE, TRAINING_MODULE, DOCUMENT_TYPE
  },
  code: {
    type: DataTypes.STRING,
    allowNull: false
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  parentId: {
    type: DataTypes.INTEGER,
    allowNull: true // For hierarchy (e.g. City parentId references State id)
  },
  metadata: {
    type: DataTypes.JSON, // For modules (videoUrl, pdfUrl, duration, etc.) or configs
    allowNull: true
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'active',
    allowNull: false
  },
  createdBy: { type: DataTypes.INTEGER, allowNull: true },
  updatedBy: { type: DataTypes.INTEGER, allowNull: true }
}, {
  tableName: 'master_data',
  paranoid: true,
  indexes: [
    { unique: true, fields: ['type', 'code', 'deletedAt'] }
  ]
});

module.exports = MasterData;
