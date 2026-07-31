const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const POSPProfile = sequelize.define('POSPProfile', {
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
  // Step 1: Customer Details
  fullName: { type: DataTypes.STRING, allowNull: true },
  fatherName: { type: DataTypes.STRING, allowNull: true },
  motherName: { type: DataTypes.STRING, allowNull: true },
  dob: { type: DataTypes.STRING, allowNull: true },
  gender: { type: DataTypes.STRING, allowNull: true },
  
  // Step 2: Address
  currentAddress: { type: DataTypes.TEXT, allowNull: true },
  permanentAddress: { type: DataTypes.TEXT, allowNull: true },
  state: { type: DataTypes.STRING, allowNull: true },
  district: { type: DataTypes.STRING, allowNull: true },
  city: { type: DataTypes.STRING, allowNull: true },
  pincode: { type: DataTypes.STRING, allowNull: true },

  // Step 3: Education
  qualification: { type: DataTypes.STRING, allowNull: true },
  passingYear: { type: DataTypes.STRING, allowNull: true },
  institute: { type: DataTypes.STRING, allowNull: true },

  // Step 4: Identity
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
  aadhaarNumber: {
    type: DataTypes.STRING,
    allowNull: true,
    get() {
      const raw = this.getDataValue('aadhaarNumber');
      const { decrypt } = require('../helpers/encryptionHelper');
      return decrypt(raw);
    },
    set(val) {
      const { encrypt } = require('../helpers/encryptionHelper');
      this.setDataValue('aadhaarNumber', encrypt(val));
    }
  },

  // Step 5: Bank Details
  bankName: { type: DataTypes.STRING, allowNull: true },
  branch: { type: DataTypes.STRING, allowNull: true },
  ifsc: { type: DataTypes.STRING, allowNull: true },
  accountHolder: { type: DataTypes.STRING, allowNull: true },
  accountNumber: { type: DataTypes.STRING, allowNull: true },

  // Step 6: Declaration
  digitalConsent: { type: DataTypes.BOOLEAN, defaultValue: false },
  
  status: {
    type: DataTypes.STRING,
    defaultValue: 'draft', // draft, submitted, pending_dp, approved, rejected, referred_back
    allowNull: false
  },
  createdBy: { type: DataTypes.INTEGER, allowNull: true },
  updatedBy: { type: DataTypes.INTEGER, allowNull: true }
}, {
  tableName: 'posp_profiles',
  paranoid: true
});

module.exports = POSPProfile;
