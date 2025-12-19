const internshipService = require('../services/internship.service');
const { successResponse, errorResponse } = require('../utils/responses');

/**
 * Internship Controller
 */
class InternshipController {
  /**
   * Create a new internship
   */
  async createInternship(req, res) {
    try {
      const companyId = req.user.profileId;
      const { skills, ...internshipData } = req.body;
      
      const internship = await internshipService.createInternship(companyId, internshipData);
      
      // Handle skills if provided
      if (skills && Array.isArray(skills) && skills.length > 0) {
        await internshipService.updateInternshipSkills(internship.id, skills);
      }
      
      return successResponse(res, 'Internship created successfully', internship, 201);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Get internship by ID
   */
  async getInternshipById(req, res) {
    try {
      const { id } = req.params;
      const internship = await internshipService.getInternshipById(id);

      return successResponse(res, 'Internship retrieved', internship);
    } catch (error) {
      return errorResponse(res, error.message, 404);
    }
  }

  /**
   * Get all internships with filters
   */
  async getInternships(req, res) {
    try {
      const filters = {
        location: req.query.location,
        internship_type: req.query.internship_type || req.query.type,
        duration_min: req.query.duration_min,
        duration_max: req.query.duration_max,
        is_paid: req.query.is_paid,
        search: req.query.search || req.query.q
      };

      const pagination = {
        page: parseInt(req.query.page) || 1,
        limit: parseInt(req.query.limit) || parseInt(req.query.pageSize) || 12
      };

      const result = await internshipService.getInternships(filters, pagination);

      // Return consistent format with 'data' wrapper
      return successResponse(res, 'Internships retrieved', {
        internships: result.internships || [],
        total: result.total || 0,
        page: result.page || 1,
        totalPages: result.totalPages || 0
      });
    } catch (error) {
      console.error('Get internships error:', error);
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Get company's internships
   */
  async getCompanyInternships(req, res) {
    try {
      const companyId = req.user.profileId;
      const internships = await internshipService.getCompanyInternships(companyId);

      return successResponse(res, 'Company internships retrieved', internships);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Update internship
   */
  async updateInternship(req, res) {
    try {
      const { id } = req.params;
      const companyId = req.user.profileId;
      const { skills, ...updateData } = req.body;
      
      const internship = await internshipService.updateInternship(id, companyId, updateData);
      
      // Handle skills update if provided
      if (skills !== undefined) {
        await internshipService.updateInternshipSkills(id, skills || []);
      }
      
      return successResponse(res, 'Internship updated successfully', internship);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Delete internship
   */
  async deleteInternship(req, res) {
    try {
      const { id } = req.params;
      const companyId = req.user.profileId;

      await internshipService.deleteInternship(id, companyId);

      return successResponse(res, 'Internship deleted successfully');
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Get internship statistics
   */
  async getInternshipStats(req, res) {
    try {
      const companyId = req.user.profileId;
      const stats = await internshipService.getInternshipStats(companyId);

      return successResponse(res, 'Statistics retrieved', stats);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }
}

module.exports = new InternshipController();
