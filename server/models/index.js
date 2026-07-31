const sequelize = require('../config/database');
const Role = require('./Role');
const User = require('./User');
const POSPProfile = require('./POSPProfile');
const MISPProfile = require('./MISPProfile');
const UserDocument = require('./UserDocument');
const UserTrainingProgress = require('./UserTrainingProgress');
const AssessmentAttempt = require('./AssessmentAttempt');
const Certificate = require('./Certificate');
const AuditLog = require('./AuditLog');
const MasterData = require('./MasterData');
const Question = require('./Question');
const TrainingVideo = require('./TrainingVideo');
const VideoAssessment = require('./VideoAssessment');
const VideoAssessmentQuestion = require('./VideoAssessmentQuestion');

// 1. Role & User
Role.hasMany(User, { foreignKey: 'roleId', as: 'users' });
User.belongsTo(Role, { foreignKey: 'roleId', as: 'role' });

// 2. User & POSPProfile
User.hasOne(POSPProfile, { foreignKey: 'userId', as: 'pospProfile' });
POSPProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 3. User & MISPProfile
User.hasOne(MISPProfile, { foreignKey: 'userId', as: 'mispProfile' });
MISPProfile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 4. User & UserDocuments
User.hasMany(UserDocument, { foreignKey: 'userId', as: 'documents' });
UserDocument.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 5. User & UserTrainingProgress
User.hasMany(UserTrainingProgress, { foreignKey: 'userId', as: 'trainingProgress' });
UserTrainingProgress.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 6. User & AssessmentAttempts
User.hasMany(AssessmentAttempt, { foreignKey: 'userId', as: 'assessmentAttempts' });
AssessmentAttempt.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 7. User & Certificate
User.hasOne(Certificate, { foreignKey: 'userId', as: 'certificate' });
Certificate.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 8. User & AuditLogs
User.hasMany(AuditLog, { foreignKey: 'userId', as: 'auditLogs' });
AuditLog.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 9. User & ChangeRequests
const ChangeRequest = require('./ChangeRequest');
User.hasMany(ChangeRequest, { foreignKey: 'userId', as: 'changeRequests' });
ChangeRequest.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// 10. Video Assessment & Questions
VideoAssessment.hasMany(VideoAssessmentQuestion, { foreignKey: 'videoAssessmentId', as: 'questions', onDelete: 'CASCADE' });
VideoAssessmentQuestion.belongsTo(VideoAssessment, { foreignKey: 'videoAssessmentId', as: 'videoAssessment' });

const OtpStore = require('./OtpStore');

module.exports = {
  sequelize,
  Role,
  User,
  POSPProfile,
  MISPProfile,
  UserDocument,
  UserTrainingProgress,
  AssessmentAttempt,
  Certificate,
  AuditLog,
  MasterData,
  Question,
  ChangeRequest,
  OtpStore,
  TrainingVideo,
  VideoAssessment,
  VideoAssessmentQuestion
};
