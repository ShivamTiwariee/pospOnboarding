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
    allowNull: true,
    get() {
      const raw = this.getDataValue('panNumber');
      const { decrypt } = require('../helpers/encryptionHelper');
      return decrypt(raw);
    },
    set(val) {
      const { encrypt } = require('../helpers/encryptionHelper');
      this.setDataValue('panNumber', encrypt(val));
    }
  },
  address: { type: DataTypes.TEXT, allowNull: true },
  dpDetails: {
    type: DataTypes.STRING,
    allowNull: true,
    get() {
      const raw = this.getDataValue('dpDetails');
      if (!raw) return raw;
      try {
        const obj = JSON.parse(raw);
        const { decrypt } = require('../helpers/encryptionHelper');
        if (obj.dpMobile) obj.dpMobile = decrypt(obj.dpMobile);
        if (obj.dpPan) obj.dpPan = decrypt(obj.dpPan);
        return JSON.stringify(obj);
      } catch (e) {
        return raw;
      }
    },
    set(val) {
      if (!val) {
        this.setDataValue('dpDetails', val);
        return;
      }
      try {
        const obj = typeof val === 'string' ? JSON.parse(val) : val;
        const { encrypt } = require('../helpers/encryptionHelper');
        if (obj.dpMobile) obj.dpMobile = encrypt(obj.dpMobile);
        if (obj.dpPan) obj.dpPan = encrypt(obj.dpPan);
        this.setDataValue('dpDetails', JSON.stringify(obj));
      } catch (e) {
        this.setDataValue('dpDetails', val);
      }
    }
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
