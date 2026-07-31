const { TrainingVideo } = require('../models');
const { logActivity } = require('../services/auditService');

const createTrainingModule = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ message: 'Subject name is required' });
    if (!req.file) return res.status(400).json({ message: 'Video file is required' });

    const relativeVideoPath = `/api/training/video/${req.file.filename}`;
    
    // Create new training module record in dedicated table
    const newModule = await TrainingVideo.create({
      subject: name,
      videoPath: relativeVideoPath,
      status: 'active',
      createdBy: req.user.id
    });

    await logActivity({
      userId: req.user.id,
      action: 'TRAINING_MODULE_CREATED',
      entity: 'training_videos',
      entityId: newModule.id,
      ipAddress: req.ip
    });

    return res.status(201).json({ message: 'Training module uploaded successfully', module: newModule });
  } catch (error) {
    next(error);
  }
};

const deleteTrainingModule = async (req, res, next) => {
  try {
    const { id } = req.params;
    const moduleItem = await TrainingVideo.findByPk(id);
    if (!moduleItem) return res.status(404).json({ message: 'Training module not found' });

    await moduleItem.destroy(); // Soft delete

    await logActivity({
      userId: req.user.id,
      action: 'TRAINING_MODULE_DELETED',
      entity: 'master_data',
      entityId: id,
      ipAddress: req.ip
    });

    return res.status(200).json({ message: 'Training module deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createTrainingModule,
  deleteTrainingModule
};
