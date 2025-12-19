const { errorResponse } = require('../utils/responses');

/**
 * Middleware to check if user has required role
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, 'Authentication required', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return errorResponse(res, 'Insufficient permissions', 403);
    }

    next();
  };
};

/**
 * Middleware to check if user is a student
 */
const requireStudent = requireRole('student');

/**
 * Middleware to check if user is a company
 */
const requireCompany = requireRole('company');

/**
 * Middleware to check if user is an admin
 */
const requireAdmin = requireRole('admin');

module.exports = {
  requireRole,
  requireStudent,
  requireCompany,
  requireAdmin
};
