const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserDocument = sequelize.define('UserDocument', {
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
  documentType: {
    type: DataTypes.STRING,
    allowNull: false // e.g. PAN, Aadhaar, Photo, EducationalCertificate, CancelledCheque, GSTUpload, PANUpload, MSMECertificate, AddressProof, AgreementUpload
  },
  fileUrl: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fileName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.STRING,
    defaultValue: 'pending', // pending, approved, rejected, referred_back
    allowNull: false
  },
  verifiedBy: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  remarks: {
    type: DataTypes.TEXT,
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
  tableName: 'user_documents',
  paranoid: true
});

module.exports = UserDocument;
