const { ChangeRequest, User, POSPProfile, MISPProfile } = require('../models');

// Submit a change request
const createChangeRequest = async (req, res, next) => {
  try {
    const { fieldName, oldValue, newValue, reason } = req.body;
    let documentUrl = null;
    if (req.file) {
      documentUrl = 'uploads/' + req.file.filename;
    }

    const changeRequest = await ChangeRequest.create({
      userId: req.user.id,
      fieldName,
      oldValue,
      newValue,
      reason,
      documentUrl,
      status: 'pending'
    });

    return res.status(201).json({
      message: 'Change request submitted successfully',
      changeRequest
    });
  } catch (error) {
    next(error);
  }
};

// Get requests submitted by the logged-in user
const getMyChangeRequests = async (req, res, next) => {
  try {
    const requests = await ChangeRequest.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    return res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
};

// Get all pending requests (Admin only)
const getPendingChangeRequests = async (req, res, next) => {
  try {
    const requests = await ChangeRequest.findAll({
      include: [
        { 
          model: User, 
          as: 'user', 
          attributes: ['id', 'email', 'mobile'],
          include: [
            { model: POSPProfile, as: 'pospProfile', attributes: ['fullName'] },
            { model: MISPProfile, as: 'mispProfile', attributes: ['businessName'] }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    return res.status(200).json(requests);
  } catch (error) {
    next(error);
  }
};

// Verify/Update status of a change request (Admin only)
const verifyChangeRequest = async (req, res, next) => {
  try {
    const { id, action, comments } = req.body; // action: approve, reject

    const request = await ChangeRequest.findByPk(id);
    if (!request) {
      return res.status(404).json({ message: 'Change request not found' });
    }

    request.status = action === 'approve' ? 'approved' : 'rejected';
    request.comments = comments;
    await request.save();

    // If approved, update the actual field on the profile!
    if (action === 'approve') {
      const user = await User.findByPk(request.userId, {
        include: [
          { model: POSPProfile, as: 'pospProfile' },
          { model: MISPProfile, as: 'mispProfile' }
        ]
      });

      if (user) {
        const profile = user.pospProfile || user.mispProfile;
        if (profile) {
          profile.set(request.fieldName, request.newValue);
          await profile.save();
        }
      }
    }

    return res.status(200).json({
      message: `Change request successfully ${request.status}`,
      request
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createChangeRequest,
  getMyChangeRequests,
  getPendingChangeRequests,
  verifyChangeRequest
};
