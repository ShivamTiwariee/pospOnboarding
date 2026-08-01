const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MISPProfile = sequelize.define('MISPProfile', {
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
    allowNull: false,
    unique: true
  },
  // Business Info
  businessName: { type: DataTypes.STRING, allowNull: true },
  businessType: { type: DataTypes.STRING, allowNull: true },
  vehicleType: { type: DataTypes.STRING, allowNull: true },
  gstNumber: { type: DataTypes.STRING, allowNull: true },
  panNumber: {
    type: DataTypes.STRING,
    allowNull: true
  },
  address: { type: DataTypes.TEXT, allowNull: true },
  dpDetails: {
    type: DataTypes.STRING,
    allowNull: true
  },

  // Bank Info
  bankName: { type: DataTypes.STRING, allowNull: true },
  branch: { type: DataTypes.STRING, allowNull: true },
  ifsc: { type: DataTypes.STRING, allowNull: true },
  accountHolder: { type: DataTypes.STRING, allowNull: true },
  accountNumber: { type: DataTypes.STRING, allowNull: true },

  // Agreement
  agreementSigned: { type: DataTypes.BOOLEAN, defaultValue: false },

  status: {
    type: DataTypes.STRING,
    defaultValue: 'draft', // draft, submitted, pending_dp, approved, rejected, referred_back
    allowNull: false
  },
  createdBy: { type: DataTypes.INTEGER, allowNull: true },
  updatedBy: { type: DataTypes.INTEGER, allowNull: true }
}, {
  tableName: 'misp_profiles',
  paranoid: true
});

module.exports = MISPProfile;
