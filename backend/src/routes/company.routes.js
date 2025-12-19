const express = require('express');
const router = express.Router();
const { controller: companyController, uploadMiddleware } = require('../controllers/company.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/roleAuth.middleware');

// Protected routes - require authentication and company role
router.get('/me', authenticate, requireRole('company'), companyController.getMyProfile);
router.put('/me', authenticate, requireRole('company'), companyController.updateMyProfile);
router.post('/me/logo', authenticate, requireRole('company'), uploadMiddleware, companyController.uploadLogo);

// Public routes
router.get('/:id', companyController.getProfileById);

module.exports = router;
