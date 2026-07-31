const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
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
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    get() {
      const raw = this.getDataValue('email');
      const { decrypt } = require('../helpers/encryptionHelper');
      return decrypt(raw);
    },
    set(val) {
      const { encrypt } = require('../helpers/encryptionHelper');
      this.setDataValue('email', encrypt(val));
    }
  },
  mobile: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    get() {
      const raw = this.getDataValue('mobile');
      const { decrypt } = require('../helpers/encryptionHelper');
      return decrypt(raw);
    },
    set(val) {
      const { encrypt } = require('../helpers/encryptionHelper');
      this.setDataValue('mobile', encrypt(val));
    }
  },
  passwordHash: {
    type: DataTypes.STRING,
    allowNull: false
  },
  roleId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  otp: {
    type: DataTypes.STRING,
    allowNull: true
  },
  otpExpiresAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  refreshToken: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  loginAttempts: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    allowNull: false
  },
  lockoutUntil: {
    type: DataTypes.DATE,
    allowNull: true
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'pending', // pending, active, suspended, referred_back, rejected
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
  tableName: 'users',
  paranoid: true
});

module.exports = User;
