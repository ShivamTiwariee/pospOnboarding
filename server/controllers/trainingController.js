const { MasterData, UserTrainingProgress, TrainingVideo } = require('../models');
const { logActivity } = require('../services/auditService');

const getModules = async (req, res, next) => {
  try {
    const modules = await TrainingVideo.findAll({
      where: { status: 'active' }
    });
    const allowVideoSkip = process.env.ALLOW_VIDEO_SKIP === 'true';
    const responseData = modules.map(m => {
      const raw = m.toJSON();
      raw.name = m.subject;
      raw.metadata = {
        videoUrl: m.videoPath,
        pdfUrl: '/uploads/training/mod1.pdf'
      };
      raw.allowVideoSkip = allowVideoSkip;
      return raw;
    });
    return res.status(200).json(responseData);
  } catch (error) {
    next(error);
  }
};

const getProgress = async (req, res, next) => {
  try {
    const progress = await UserTrainingProgress.findAll({
      where: { userId: req.user.id }
    });
    return res.status(200).json(progress);
  } catch (error) {
    next(error);
  }
};

const updateProgress = async (req, res, next) => {
  try {
    const { moduleId, progressPercent, timeSpentSeconds } = req.body;
    const isCompleted = progressPercent >= 100;

    const [progress, created] = await UserTrainingProgress.findOrCreate({
      where: { userId: req.user.id, moduleId },
      defaults: { progressPercent, isCompleted, timeSpentSeconds, createdBy: req.user.id }
    });

    if (!created) {
      progress.progressPercent = Math.max(progress.progressPercent, progressPercent);
      progress.isCompleted = progress.progressPercent >= 100 ? true : progress.isCompleted;
      progress.timeSpentSeconds += timeSpentSeconds;
      await progress.save();
    }

    // Check if total course is completed
    const totalModules = await TrainingVideo.count({ where: { status: 'active' } });
    const completedCount = await UserTrainingProgress.count({ where: { userId: req.user.id, isCompleted: true } });

    if (totalModules > 0 && completedCount === totalModules) {
      await logActivity({
        userId: req.user.id, action: 'TRAINING_COMPLETED',
        entity: 'users', entityId: req.user.id, ipAddress: req.ip
      });
    }

    return res.status(200).json({ message: 'Progress saved successfully', progress, courseCompleted: completedCount === totalModules });
  } catch (error) {
    next(error);
  }
};

const streamVideo = async (req, res, next) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const { filename } = req.params;
    const videoPath = path.join(__dirname, '..', 'uploads', 'training', filename);

    if (!fs.existsSync(videoPath)) {
      return res.status(404).json({ message: 'Video not found' });
    }

    res.setHeader('Content-Type', 'video/mp4');
    return res.sendFile(videoPath);
  } catch (error) {
    next(error);
  }
};

const getMimeType = (filename) => {
  const ext = filename.split('.').pop().toLowerCase();
  switch (ext) {
    case 'pdf': return 'application/pdf';
    case 'png': return 'image/png';
    case 'jpg':
    case 'jpeg': return 'image/jpeg';
    default: return 'application/octet-stream';
  }
};

const downloadUserDocument = async (req, res, next) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const { UserDocument, User, Role, MISPProfile } = require('../models');
    const { filename } = req.params;

    // 1. Locate the document in database
    const document = await UserDocument.findOne({
      where: { fileUrl: { [require('sequelize').Op.like]: `%${filename}` } }
    });
    if (!document) return res.status(404).json({ message: 'Document record not found' });

    // Authorization check: Only the owner, or an Admin/Super Admin, or the associated MISP (if it's a DP document)
    const userRole = req.user.role.name;
    const isOwner = document.userId === req.user.id;
    const isAdmin = userRole === 'Admin' || userRole === 'Super Admin';

    let isParentMisp = false;
    if (userRole === 'MISP User') {
      const dpUser = await User.findByPk(document.userId, { include: [{ model: Role, as: 'role' }] });
      if (dpUser && dpUser.role.name === 'DP User') {
        const mispProfile = await MISPProfile.findOne({ where: { userId: req.user.id } });
        if (mispProfile && mispProfile.dpDetails) {
          try {
            const dpDetails = JSON.parse(mispProfile.dpDetails);
            if (dpDetails.dpMobile === dpUser.mobile) {
              isParentMisp = true;
            }
          } catch (e) {
            console.error('Failed to parse DP details during download auth check:', e);
          }
        }
      }
    }

    if (!isOwner && !isAdmin && !isParentMisp) {
      return res.status(403).json({ message: 'Access denied: unauthorized to view this document.' });
    }

    const filePath = path.join(__dirname, '..', 'uploads', filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found on disk.' });
    }

    const fileBuffer = fs.readFileSync(filePath);
    
    // Decrypt on flight
    const { decryptFileBuffer } = require('../helpers/encryptionHelper');
    const decryptedBuffer = decryptFileBuffer(fileBuffer);

    res.setHeader('Content-Type', getMimeType(filename));
    res.setHeader('Content-Disposition', `inline; filename="${document.fileName}"`);
    return res.send(decryptedBuffer);
  } catch (error) {
    next(error);
  }
};

module.exports = { getModules, getProgress, updateProgress, streamVideo, downloadUserDocument };
