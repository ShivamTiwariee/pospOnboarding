const { POSPProfile, UserDocument, User, sequelize } = require('../models');
const { logActivity } = require('../services/auditService');

const getProfile = async (req, res, next) => {
  try {
    let profile = await POSPProfile.findOne({ where: { userId: req.user.id } });
    if (!profile) {
      profile = await POSPProfile.create({ userId: req.user.id, status: 'draft' });
    }
    
    // Split fullName into firstName, middleName, lastName for DP form compatibility
    const parts = (profile.fullName || '').trim().split(/\s+/);
    let firstName = '';
    let middleName = '';
    let lastName = '';
    if (parts.length === 1) {
      firstName = parts[0];
    } else if (parts.length === 2) {
      firstName = parts[0];
      lastName = parts[1];
    } else if (parts.length > 2) {
      firstName = parts[0];
      lastName = parts[parts.length - 1];
      middleName = parts.slice(1, parts.length - 1).join(' ');
    }

    const profileJson = {
      ...profile.toJSON(),
      firstName,
      middleName,
      lastName
    };

    const documents = await UserDocument.findAll({ where: { userId: req.user.id } });
    return res.status(200).json({ profile: profileJson, documents });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { profileData, isFinalSubmit } = req.body;
    let profile = await POSPProfile.findOne({ where: { userId: req.user.id } });
    if (!profile) {
      profile = await POSPProfile.create({ userId: req.user.id, status: 'draft' }, { transaction });
    }

    // Assemble split names into unified fullName if provided
    if (profileData.firstName || profileData.lastName) {
      profileData.fullName = [profileData.firstName, profileData.middleName, profileData.lastName]
        .filter(Boolean)
        .join(' ')
        .trim();
    }

    const originalData = profile.toJSON();
    await profile.update({ ...profileData, updatedBy: req.user.id }, { transaction });

    if (isFinalSubmit) {
      // Check required documents before submitting (2 for DP, 5 for POSP candidate)
      const isDp = req.user.role?.name === 'DP User';
      const requiredDocs = isDp 
        ? ['PAN', 'DP_Application'] 
        : ['PAN', 'Aadhaar', 'Photo', 'EducationalCertificate', 'CancelledCheque'];

      const docsCount = await UserDocument.count({
        where: { userId: req.user.id, documentType: requiredDocs, status: { [sequelize.Sequelize.Op.ne]: 'rejected' } }
      });
      if (docsCount < requiredDocs.length) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Please upload all required documents before final submission.' });
      }

      await profile.update({ status: 'submitted' }, { transaction });
      await User.update({ status: 'pending_verification' }, { where: { id: req.user.id }, transaction });
    }

    await transaction.commit();
    await logActivity({
      userId: req.user.id, action: isFinalSubmit ? 'SUBMIT_PROFILE' : 'UPDATE_DRAFT',
      entity: 'posp_profiles', entityId: profile.id, oldValue: originalData, newValue: profile.toJSON(), ipAddress: req.ip
    });

    return res.status(200).json({ message: isFinalSubmit ? 'Application submitted for verification' : 'Draft saved successfully', profile });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });
    
    // Encrypt file buffer on disk
    const fs = require('fs');
    const { encryptFileBuffer } = require('../helpers/encryptionHelper');
    const fileBuffer = fs.readFileSync(req.file.path);
    const encryptedBuffer = encryptFileBuffer(fileBuffer);
    fs.writeFileSync(req.file.path, encryptedBuffer);

    const { documentType } = req.body;
    const fileUrl = 'uploads/' + req.file.filename;

    const [document, created] = await UserDocument.findOrCreate({
      where: { userId: req.user.id, documentType },
      defaults: { fileUrl, fileName: req.file.originalname, status: 'pending', createdBy: req.user.id }
    });

    if (!created) {
      document.fileUrl = fileUrl;
      document.fileName = req.file.originalname;
      document.status = 'pending';
      document.remarks = null;
      await document.save();
    }

    await logActivity({ userId: req.user.id, action: 'UPLOAD_DOCUMENT', entity: 'user_documents', entityId: document.id, ipAddress: req.ip });
    return res.status(200).json({ message: 'Document uploaded successfully', document });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, uploadDocument };
