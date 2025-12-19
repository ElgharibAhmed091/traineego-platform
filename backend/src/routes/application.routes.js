const express = require('express');
const router = express.Router();
const applicationController = require('../controllers/application.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireStudent, requireCompany, requireAdmin } = require('../middleware/roleAuth.middleware');
const validate = require('../middleware/validation.middleware');
const { body, param } = require('express-validator');

// Validation rules
const createApplicationValidation = [
  body('internship_id').isUUID(),
  body('cover_letter').optional().isString(),
  body('resume_url').optional().isURL(),
  validate
];

const updateStatusValidation = [
  body('status').isIn(['pending', 'under_review', 'accepted', 'rejected']),
  body('rejection_reason').optional().isString(),
  validate
];

// Routes
router.post('/', authenticate, requireStudent, createApplicationValidation, applicationController.createApplication);
router.get('/my-applications', authenticate, requireStudent, applicationController.getStudentApplications);
router.get('/stats', authenticate, applicationController.getApplicationStats);
router.get('/:id', authenticate, applicationController.getApplicationById);
router.patch('/:id/status', authenticate, requireCompany, updateStatusValidation, applicationController.updateApplicationStatus);
router.patch('/:id/withdraw', authenticate, requireStudent, applicationController.withdrawApplication);
router.get('/internship/:internshipId', authenticate, requireCompany, applicationController.getInternshipApplications);

// Admin route for manual auto-reject trigger
router.post('/auto-reject/trigger', authenticate, requireAdmin, applicationController.triggerAutoReject);

module.exports = router;
