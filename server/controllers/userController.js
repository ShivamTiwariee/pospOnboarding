const { User, Role } = require('../models');
const { hashPassword, comparePassword } = require('../helpers/authHelper');
const { sendOTPEmail } = require('../services/emailService');
const { logActivity } = require('../services/auditService');

const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User with this email does not exist' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.otp = otp;
    user.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    await user.save();

    await sendOTPEmail(email, otp);
    return res.status(200).json({ message: 'Password reset OTP sent to your email', userId: user.id });
  } catch (error) {
    next(error);
  }
};

const resetPassword = async (req, res, next) => {
  try {
    const { userId, otp, newPassword } = req.body;
    const user = await User.findByPk(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });
    
    if (user.otp !== otp || new Date() > user.otpExpiresAt) {
      return res.status(400).json({ message: 'Invalid or expired OTP' });
    }

    user.passwordHash = await hashPassword(newPassword);
    user.otp = null;
    user.otpExpiresAt = null;
    await user.save();

    await logActivity({ userId: user.id, action: 'RESET_PASSWORD', entity: 'users', entityId: user.id, ipAddress: req.ip });
    return res.status(200).json({ message: 'Password has been reset successfully' });
  } catch (error) {
    next(error);
  }
};

const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findByPk(req.user.id);

    if (!(await comparePassword(currentPassword, user.passwordHash))) {
      return res.status(400).json({ message: 'Incorrect current password' });
    }

    user.passwordHash = await hashPassword(newPassword);
    await user.save();

    await logActivity({ userId: user.id, action: 'CHANGE_PASSWORD', entity: 'users', entityId: user.id, ipAddress: req.ip });
    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { forgotPassword, resetPassword, changePassword };
