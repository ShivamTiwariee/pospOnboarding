const AuditLog = require('../models/AuditLog');

const logActivity = async ({
  userId,
  action,
  entity,
  entityId,
  oldValue,
  newValue,
  ipAddress
}) => {
  try {
    const log = await AuditLog.create({
      userId,
      action,
      entity,
      entityId,
      oldValue: oldValue ? JSON.parse(JSON.stringify(oldValue)) : null,
      newValue: newValue ? JSON.parse(JSON.stringify(newValue)) : null,
      ipAddress,
      createdBy: userId
    });
    console.log(`[AUDIT LOG] Action: ${action} by User: ${userId || 'System'} on Entity: ${entity}`);
    return log;
  } catch (error) {
    console.error('Failed to write audit log:', error);
    return null;
  }
};

module.exports = {
  logActivity
};
