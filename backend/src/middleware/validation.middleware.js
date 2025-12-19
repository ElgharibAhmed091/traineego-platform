const { validationResult } = require('express-validator');
const { errorResponse } = require('../utils/responses');

/**
 * Middleware to handle validation errors
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return errorResponse(
      res,
      'Validation failed',
      400,
      errors.array().map(err => ({
        field: err.path || err.param,
        message: err.msg
      }))
    );
  }
  
  next();
};

module.exports = validate;
