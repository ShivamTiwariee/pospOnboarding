const { MISPProfile, UserDocument, User, Role, POSPProfile, sequelize } = require('../models');
const { logActivity } = require('../services/auditService');

const getProfile = async (req, res, next) => {
  try {
    let profile = await MISPProfile.findOne({ where: { userId: req.user.id } });
    if (!profile) {
      profile = await MISPProfile.create({ userId: req.user.id, status: 'draft' });
    }
    const documents = await UserDocument.findAll({ where: { userId: req.user.id } });
    let profileJson = profile.toJSON();
    if (profile.dpDetails) {
      try {
        const parsed = JSON.parse(profile.dpDetails);
        profileJson = { ...profileJson, ...parsed };
      } catch (e) {
        console.error('Error parsing dpDetails JSON:', e);
      }
    }
    if (profile.address) {
      try {
        const parsed = JSON.parse(profile.address);
        profileJson = { ...profileJson, ...parsed };
      } catch (e) {
        profileJson = { ...profileJson, streetName: profile.address };
      }
    }
    return res.status(200).json({ profile: profileJson, documents });
  } catch (error) {
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { profileData, isFinalSubmit } = req.body;
    let profile = await MISPProfile.findOne({ where: { userId: req.user.id } });
    if (!profile) {
      profile = await MISPProfile.create({ userId: req.user.id, status: 'draft' }, { transaction });
    }

    const originalData = profile.toJSON();
    
    // Extract DP & Address details and serialize them
    const { 
      dpName, dpEmail, dpMobile, dpEmpCode, dpPan, 
      houseNo, streetName, areaLocation, pincode, city, state, micr, accountType,
      dealerCode, primaryContact, dealerPrincipleName, dealerEmail, manufacturerName,
      telNo, secondaryContact, accountsEmail,
      ...otherProfileData 
    } = profileData;
    
    const dpDetailsObj = { dpName, dpEmail, dpMobile, dpEmpCode, dpPan };
    const addressObj = { 
      houseNo, streetName, areaLocation, pincode, city, state, micr, accountType,
      dealerCode, primaryContact, dealerPrincipleName, dealerEmail, manufacturerName,
      telNo, secondaryContact, accountsEmail
    };
    
    const updatePayload = { 
      ...otherProfileData, 
      dpDetails: JSON.stringify(dpDetailsObj),
      address: JSON.stringify(addressObj),
      updatedBy: req.user.id 
    };

    await profile.update(updatePayload, { transaction });

    // Auto-create DP account placeholder immediately on any save/draft for seamless testing!
    if (dpDetailsObj.dpMobile && dpDetailsObj.dpEmail) {
      const dpRole = await Role.findOne({ where: { name: 'DP User' } });
      if (dpRole) {
        const conflictingUser = await User.findOne({
          where: {
            [sequelize.Sequelize.Op.or]: [
              { mobile: dpDetailsObj.dpMobile },
              { email: dpDetailsObj.dpEmail }
            ]
          }
        });

        if (conflictingUser) {
          // Check if this conflicting user is already the DP user for this MISP profile
          let isOwnDp = false;
          if (originalData && originalData.dpDetails) {
            try {
              const oldDp = JSON.parse(originalData.dpDetails);
              if (oldDp.dpMobile === conflictingUser.mobile || oldDp.dpEmail === conflictingUser.email) {
                isOwnDp = true;
              }
            } catch (e) {
              // ignore
            }
          }

          if (!isOwnDp) {
            await transaction.rollback();
            return res.status(400).json({
              message: `Validation Error: The Designated Person mobile number or email is already registered under another account. Please enter unique details.`
            });
          }
        } else {
          // Create the DP user placeholder
          const newDpUser = await User.create({
            email: dpDetailsObj.dpEmail,
            mobile: dpDetailsObj.dpMobile,
            passwordHash: 'DP_PENDING_ACTIVATION',
            roleId: dpRole.id,
            status: 'active'
          }, { transaction });

          await POSPProfile.create({
            userId: newDpUser.id,
            fullName: dpDetailsObj.dpName,
            status: 'draft'
          }, { transaction });
        }
      }
    }

    if (isFinalSubmit) {
      const requiredDocs = ['GSTUpload', 'PANUpload', 'AddressProof', 'CancelledCheque', 'AgreementUpload'];
      const docsCount = await UserDocument.count({
        where: { userId: req.user.id, documentType: requiredDocs, status: { [sequelize.Sequelize.Op.ne]: 'rejected' } }
      });
      if (docsCount < requiredDocs.length) {
        await transaction.rollback();
        return res.status(400).json({ message: 'Please upload all required business documents before submitting.' });
      }

      await profile.update({ status: 'submitted' }, { transaction });
      await User.update({ status: 'pending_verification' }, { where: { id: req.user.id }, transaction });
    }

    await transaction.commit();
    await logActivity({
      userId: req.user.id, action: isFinalSubmit ? 'SUBMIT_MISP_PROFILE' : 'UPDATE_MISP_DRAFT',
      entity: 'misp_profiles', entityId: profile.id, oldValue: originalData, newValue: profile.toJSON(), ipAddress: req.ip
    });

    return res.status(200).json({ message: isFinalSubmit ? 'Business verification requested' : 'Draft saved', profile });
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

    await logActivity({ userId: req.user.id, action: 'UPLOAD_MISP_DOCUMENT', entity: 'user_documents', entityId: document.id, ipAddress: req.ip });
    return res.status(200).json({ message: 'Document uploaded successfully', document });
  } catch (error) {
    next(error);
  }
};

module.exports = { getProfile, updateProfile, uploadDocument };
