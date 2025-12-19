const applicationService = require('../services/application.service');
const { successResponse, errorResponse } = require('../utils/responses');

/**
 * Application Controller
 */
class ApplicationController {
  /**
   * Create a new application
   */
  async createApplication(req, res) {
    try {
      const studentId = req.user.profileId; // Student ID from auth middleware
      const application = await applicationService.createApplication(studentId, req.body);

      return successResponse(res, 'Application submitted successfully', application, 201);
    } catch (error) {
      // Handle max active applications error with 409 Conflict
      if (error.statusCode === 409 || error.code === 'MAX_ACTIVE_APPLICATIONS') {
        return errorResponse(res, error.message, 409);
      }
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Get application by ID
   */
  async getApplicationById(req, res) {
    try {
      const { id } = req.params;
      const application = await applicationService.getApplicationById(id);

      // Authorization check
      if (req.user.role === 'student' && application.student_id !== req.user.profileId) {
        return errorResponse(res, 'Unauthorized', 403);
      }

      if (req.user.role === 'company' && application.internship.company_id !== req.user.profileId) {
        return errorResponse(res, 'Unauthorized', 403);
      }

      return successResponse(res, 'Application retrieved', application);
    } catch (error) {
      return errorResponse(res, error.message, 404);
    }
  }

  /**
   * Get student's applications
   */
  async getStudentApplications(req, res) {
    try {
      const studentId = req.user.profileId;
      const filters = req.query;

      const applications = await applicationService.getStudentApplications(studentId, filters);

      return successResponse(res, 'Applications retrieved', applications);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Get applications for an internship
   */
  async getInternshipApplications(req, res) {
    try {
      const { internshipId } = req.params;
      const filters = req.query;

      const applications = await applicationService.getInternshipApplications(internshipId, filters);

      return successResponse(res, 'Applications retrieved', applications);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Update application status
   */
  async updateApplicationStatus(req, res) {
    try {
      const { id } = req.params;
      const { status, rejection_reason } = req.body;
      const reviewedBy = req.user.id; // Use user.id, not profileId (reviewed_by references users table)

      const application = await applicationService.updateApplicationStatus(
        id,
        status,
        reviewedBy,
        rejection_reason
      );

      return successResponse(res, 'Application status updated', application);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Withdraw application
   */
  async withdrawApplication(req, res) {
    try {
      const { id } = req.params;
      const studentId = req.user.profileId;

      const application = await applicationService.withdrawApplication(id, studentId);

      return successResponse(res, 'Application withdrawn', application);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Get application statistics
   */
  async getApplicationStats(req, res) {
    try {
      const stats = await applicationService.getApplicationStats(req.user.id, req.user.role);

      return successResponse(res, 'Statistics retrieved', stats);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Manual trigger for auto-reject (Admin only)
   */
  async triggerAutoReject(req, res) {
    try {
      const rejectedCount = await applicationService.autoRejectOldApplications();

      return successResponse(res, 'Auto-reject completed', { rejectedCount });
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }
}

module.exports = new ApplicationController();
