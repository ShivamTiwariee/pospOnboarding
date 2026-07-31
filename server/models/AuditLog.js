const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AuditLog = sequelize.define('AuditLog', {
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
    allowNull: true
  },
  action: {
    type: DataTypes.STRING,
    allowNull: false // e.g. LOGIN, LOGOUT, CREATE, UPDATE, DELETE, APPROVE, REJECT, REFER_BACK, CERTIFICATE_GENERATED, TRAINING_COMPLETED, ASSESSMENT_SUBMITTED
  },
  entity: {
    type: DataTypes.STRING,
    allowNull: true // e.g. Users, POSPProfile, UserDocument
  },
  entityId: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  oldValue: {
    type: DataTypes.JSON,
    allowNull: true
  },
  newValue: {
    type: DataTypes.JSON,
    allowNull: true
  },
  ipAddress: {
    type: DataTypes.STRING,
    allowNull: true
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
  tableName: 'audit_logs',
  paranoid: true,
  updatedAt: false // Audit logs usually only have createdAt
});

module.exports = AuditLog;
