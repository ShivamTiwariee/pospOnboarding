const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

const signupRules = [
  body('email').isEmail().withMessage('Provide a valid email address'),
  body('mobile')
    .isNumeric().withMessage('Mobile number must contain digits only')
    .isLength({ min: 10, max: 10 }).withMessage('Provide a valid 10-digit mobile number'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('roleName')
    .isIn(['POSP User', 'MISP User', 'Admin', 'DP User', 'Super Admin'])
    .withMessage('Invalid role specified'),
  handleValidationErrors
];

const loginRules = [
  body('username').notEmpty().withMessage('Email or Mobile number is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

const otpRules = [
  body('userId').isInt().withMessage('User ID is required and must be an integer'),
  body('otp').isLength({ min: 6, max: 6 }).withMessage('OTP must be exactly 6 digits'),
  handleValidationErrors
];

const dpValidateRules = [
  body('mobile')
    .isNumeric().withMessage('Mobile number must contain digits only')
    .isLength({ min: 10, max: 10 }).withMessage('Provide a valid 10-digit mobile number'),
  handleValidationErrors
];

module.exports = {
  signupRules,
  loginRules,
  otpRules,
  dpValidateRules
};
