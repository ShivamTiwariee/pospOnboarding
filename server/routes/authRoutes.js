const express = require('express');
const router = express.Router();
const { 
  signup, verifyOtp, login, refreshSession, validateDpMobile, setupDpPassword,
  forgotPassword, verifyResetOtp, resetPassword
} = require('../controllers/authController');
const { changePassword } = require('../controllers/userController');
const { signupRules, loginRules, otpRules, dpValidateRules } = require('../validators/authValidator');
const { authenticate } = require('../middleware/authMiddleware');

router.post('/signup', signupRules, signup);
router.post('/verify-otp', otpRules, verifyOtp);
router.post('/login', loginRules, login);
router.post('/refresh-token', refreshSession);
router.post('/forgot-password', forgotPassword);
router.post('/verify-reset-otp', verifyResetOtp);
router.post('/reset-password', resetPassword);
router.post('/dp/validate', dpValidateRules, validateDpMobile);
router.post('/dp/setup-password', setupDpPassword);

// Authenticated route
router.post('/change-password', authenticate, changePassword);

module.exports = router;
