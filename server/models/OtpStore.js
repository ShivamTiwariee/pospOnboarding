const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OtpStore = sequelize.define('OtpStore', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false // signup, reset_password, dp_activation
  },
  identifier: {
    type: DataTypes.STRING,
    allowNull: false // email or mobile number
  },
  otp: {
    type: DataTypes.STRING,
    allowNull: false
  },
  expiresAt: {
    type: DataTypes.DATE,
    allowNull: false
  },
  metadata: {
    type: DataTypes.TEXT, // Stores serialized JSON payload (e.g., signup user data)
    allowNull: true
  },
  verified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  }
}, {
  tableName: 'otp_store',
  timestamps: true
});

module.exports = OtpStore;
