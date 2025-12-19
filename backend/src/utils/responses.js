/**
 * Standardized API response utilities
 */

const successResponse = (res, message = 'Success', data = null, statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

const errorResponse = (res, message = 'An error occurred', statusCode = 500, details = null) => {
  return res.status(statusCode).json({
    success: false,
    error: {
      code: `ERROR_${statusCode}`,
      message,
      details
    }
  });
};

const paginatedResponse = (res, data, pagination, message = 'Success') => {
  return res.status(200).json({
    success: true,
    data,
    pagination,
    message
  });
};

module.exports = {
  successResponse,
  errorResponse,
  paginatedResponse
};
