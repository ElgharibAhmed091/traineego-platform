const express = require('express');
const router = express.Router();
const internshipController = require('../controllers/internship.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { requireCompany } = require('../middleware/roleAuth.middleware');
const validate = require('../middleware/validation.middleware');
const { body } = require('express-validator');

// Validation rules
const createInternshipValidation = [
  body('title').notEmpty().trim().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('internship_type').isIn(['remote', 'on-site', 'hybrid']).withMessage('Type must be remote, on-site, or hybrid'),
  body('duration_months').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Duration must be a positive number'),
  body('stipend_amount').optional({ nullable: true }).isNumeric().withMessage('Stipend must be a number'),
  body('stipend_currency').optional({ nullable: true }).isString(),
  body('application_deadline').optional({ nullable: true }).isDate().withMessage('Invalid deadline date'),
  body('positions_available').optional({ nullable: true }).isInt({ min: 1 }).withMessage('Positions must be at least 1'),
  body('requirements').optional({ nullable: true }).isString(),
  body('responsibilities').optional({ nullable: true }).isString(),
  body('start_date').optional({ nullable: true }).isDate(),
  body('is_active').optional({ nullable: true }).isBoolean(),
  validate
];

// Routes
router.get('/', internshipController.getInternships);
router.get('/my-internships', authenticate, requireCompany, internshipController.getCompanyInternships);
router.get('/stats', authenticate, requireCompany, internshipController.getInternshipStats);
router.get('/:id', internshipController.getInternshipById);
router.post('/', authenticate, requireCompany, createInternshipValidation, internshipController.createInternship);
router.patch('/:id', authenticate, requireCompany, internshipController.updateInternship);
router.delete('/:id', authenticate, requireCompany, internshipController.deleteInternship);

module.exports = router;
