const authService = require('../services/auth.service');
const { successResponse, errorResponse } = require('../utils/responses');

/**
 * Authentication Controller
 */
class AuthController {
  /**
   * Register a new user
   */
  async register(req, res) {
    try {
      const { email, password, role } = req.body;
      
      let profileData = {};
      
      // Map student-specific fields
      if (role === 'student') {
        profileData = {
          first_name: req.body.first_name,
          last_name: req.body.last_name,
          university: req.body.university,
          major: req.body.major,
          graduation_year: req.body.graduation_year,
          phone: req.body.phone || null,
          gpa: req.body.gpa || null,
          linkedin_url: req.body.linkedin_url || null,
          github_url: req.body.github_url || null,
          portfolio_url: req.body.portfolio_url || null,
          bio: req.body.bio || null
        };
      } 
      // Map company-specific fields
      else if (role === 'company') {
        profileData = {
          company_name: req.body.company_name,
          industry: req.body.industry,
          company_size: req.body.company_size,
          website_url: req.body.website_url,
          description: req.body.description || null,
          phone: req.body.phone || null,
          address: req.body.address || null,
          city: req.body.city || null,
          country: req.body.country || null,
          contact_person_name: req.body.contact_person_name || null,
          contact_person_title: req.body.contact_person_title || null
        };
      }
      
      const result = await authService.register({
        email,
        password,
        role,
        profileData
      });
      
      return successResponse(res, 'Registration successful', result, 201);
    } catch (error) {
      console.error('Registration controller error:', error);
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Login user
   */
  async login(req, res) {
    try {
      const { email, password } = req.body;

      const result = await authService.login(email, password);

      return successResponse(res, 'Login successful', result);
    } catch (error) {
      return errorResponse(res, error.message, 401);
    }
  }

  /**
   * Logout user
   */
  async logout(req, res) {
    try {
      await authService.logout();
      return successResponse(res, 'Logout successful');
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Get current user
   */
  async getCurrentUser(req, res) {
    try {
      return successResponse(res, 'User retrieved', req.user);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(req, res) {
    try {
      const { refresh_token } = req.body;

      const session = await authService.refreshToken(refresh_token);

      return successResponse(res, 'Token refreshed', { session });
    } catch (error) {
      return errorResponse(res, error.message, 401);
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(req, res) {
    try {
      const { email } = req.body;
      const result = await authService.requestPasswordReset(email);
      return successResponse(res, result.message, result);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Reset password with token (no authentication required)
   */
  async resetPasswordWithToken(req, res) {
    try {
      const { token, password } = req.body;
      const result = await authService.resetPasswordWithToken(token, password);
      return successResponse(res, result.message);
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Reset password (authenticated user)
   */
  async resetPassword(req, res) {
    try {
      const { password } = req.body;
      await authService.resetPassword(req.user.id, password);
      return successResponse(res, 'Password reset successful');
    } catch (error) {
      return errorResponse(res, error.message, 400);
    }
  }
}

module.exports = new AuthController();
