const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { authenticate } = require('../middleware/auth.middleware');
const validate = require('../middleware/validation.middleware');
const { body } = require('express-validator');

// Validation rules
const registerValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 8 }),
  body('role').isIn(['student', 'company']),
  validate
];

const loginValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
  validate
];

const forgotPasswordValidation = [
  body('email').isEmail().normalizeEmail(),
  validate
];

const resetPasswordValidation = [
  body('password').isLength({ min: 8 }),
  validate
];

const resetPasswordWithTokenValidation = [
  body('token').notEmpty(),
  body('password').isLength({ min: 8 }),
  validate
];

// Routes
router.post('/register', registerValidation, authController.register);
router.post('/login', loginValidation, authController.login);
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getCurrentUser);
router.post('/refresh', authController.refreshToken);

// Password reset routes
router.post('/forgot-password', forgotPasswordValidation, authController.requestPasswordReset);
router.post('/reset-password-token', resetPasswordWithTokenValidation, authController.resetPasswordWithToken);
router.post('/reset-password', authenticate, resetPasswordValidation, authController.resetPassword);

module.exports = router;
