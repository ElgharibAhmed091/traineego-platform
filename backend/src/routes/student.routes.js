const express = require('express');
const router = express.Router();
const { controller: studentController, uploadMiddleware } = require('../controllers/student.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/roleAuth.middleware');

// Protected routes - require authentication and student role
router.get('/me', authenticate, requireRole('student'), studentController.getMyProfile);
router.put('/me', authenticate, requireRole('student'), studentController.updateMyProfile);

// Skills management
router.get('/me/skills', authenticate, requireRole('student'), studentController.getMySkills);
router.post('/me/skills', authenticate, requireRole('student'), studentController.addSkill);
router.delete('/me/skills/:id', authenticate, requireRole('student'), studentController.deleteSkill);

// Resume management
router.post('/me/resume', authenticate, requireRole('student'), uploadMiddleware, studentController.uploadResume);
router.delete('/me/resume', authenticate, requireRole('student'), studentController.deleteResume);

// Public routes
router.get('/:id', studentController.getProfileById);

module.exports = router;
