const { User, Role, POSPProfile, MISPProfile, UserDocument, sequelize } = require('../models');
const { logActivity } = require('../services/auditService');

const getAssignedApplications = async (req, res, next) => {
  try {
    const pospList = await POSPProfile.findAll({
      where: { status: { [sequelize.Sequelize.Op.in]: ['submitted', 'pending_verification'] } },
      include: [{ model: User, as: 'user', attributes: ['email', 'mobile'] }]
    });

    const mispList = await MISPProfile.findAll({
      where: { status: { [sequelize.Sequelize.Op.in]: ['submitted', 'pending_verification'] } },
      include: [{ model: User, as: 'user', attributes: ['email', 'mobile'] }]
    });

    return res.status(200).json({ pospList, mispList });
  } catch (error) {
    next(error);
  }
};

const verifyDocument = async (req, res, next) => {
  try {
    const { docId, status, remarks } = req.body; // status: approved, rejected, referred_back
    const document = await UserDocument.findByPk(docId);
    if (!document) return res.status(404).json({ message: 'Document not found' });

    const originalStatus = document.status;
    document.status = status;
    document.remarks = remarks;
    document.verifiedBy = req.user.id;
    await document.save();

    await logActivity({
      userId: req.user.id, action: `VERIFY_DOCUMENT_${status.toUpperCase()}`,
      entity: 'user_documents', entityId: document.id, oldValue: { status: originalStatus }, newValue: { status, remarks }, ipAddress: req.ip
    });

    return res.status(200).json({ message: 'Document verification updated', document });
  } catch (error) {
    next(error);
  }
};

const submitVerification = async (req, res, next) => {
  const transaction = await sequelize.transaction();
  try {
    const { profileUserId, action, remarks } = req.body; // action: approve, reject, refer_back
    const user = await User.findByPk(profileUserId, {
      include: [{ model: POSPProfile, as: 'pospProfile' }, { model: MISPProfile, as: 'mispProfile' }]
    });
    if (!user) return res.status(404).json({ message: 'User not found' });

    let status = 'approved';
    let userStatus = 'active';
    if (action === 'reject') {
      status = 'rejected';
      userStatus = 'rejected';
    } else if (action === 'refer_back') {
      status = 'referred_back';
      userStatus = 'referred_back';
    }

    if (user.pospProfile) {
      await user.pospProfile.update({ status }, { transaction });
    } else if (user.mispProfile) {
      await user.mispProfile.update({ status }, { transaction });

      // Auto-create DP account placeholder on MISP approval!
      if (action === 'approve' && user.mispProfile.dpDetails) {
        try {
          const dpInfo = JSON.parse(user.mispProfile.dpDetails);
          if (dpInfo.dpMobile && dpInfo.dpEmail) {
            const dpRole = await Role.findOne({ where: { name: 'DP User' } });
            if (dpRole) {
              const existingDp = await User.findOne({ where: { mobile: dpInfo.dpMobile } });
              if (!existingDp) {
                const newDpUser = await User.create({
                  email: dpInfo.dpEmail,
                  mobile: dpInfo.dpMobile,
                  passwordHash: 'DP_PENDING_ACTIVATION', // DP sets this during their OTP activation flow
                  roleId: dpRole.id,
                  status: 'active'
                }, { transaction });

                await POSPProfile.create({
                  userId: newDpUser.id,
                  fullName: dpInfo.dpName,
                  status: 'draft'
                }, { transaction });
              }
            }
          }
        } catch (e) {
          console.error('Error auto-creating DP user placeholder:', e);
        }
      }
    }

    await user.update({ status: userStatus }, { transaction });
    await transaction.commit();

    await logActivity({
      userId: req.user.id, action: `VERIFY_PROFILE_${action.toUpperCase()}`,
      entity: 'users', entityId: user.id, newValue: { status, userStatus, remarks }, ipAddress: req.ip
    });

    return res.status(200).json({ message: `Application status updated to: ${action}` });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

module.exports = { getAssignedApplications, verifyDocument, submitVerification };
