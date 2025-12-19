const { successResponse, errorResponse } = require('../utils/responses');
const { supabase, supabaseAdmin } = require('../config/supabase');
const multer = require('multer');
const path = require('path');

// Configure multer for file upload
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PNG, JPG, and GIF images are allowed'));
    }
  }
});

/**
 * Company Controller
 */
class CompanyController {
  /**
   * Get company profile (current user)
   */
  async getMyProfile(req, res) {
    try {
      const userId = req.user.id;

      const { data: profile, error } = await supabase
        .from('companies')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;

      if (!profile) {
        return errorResponse(res, 'Company profile not found', 404);
      }

      return successResponse(res, 'Company profile retrieved', profile);
    } catch (error) {
      console.error('Get company profile error:', error);
      return errorResponse(res, error.message, 500);
    }
  }

  /**
   * Update company profile (current user)
   */
  async updateMyProfile(req, res) {
    try {
      const userId = req.user.id;
      const updateData = { ...req.body };

      // Remove fields that shouldn't be updated directly
      delete updateData.id;
      delete updateData.user_id;
      delete updateData.created_at;

      // Validate required fields
      if (updateData.company_name && updateData.company_name.trim().length === 0) {
        return errorResponse(res, 'Company name is required', 400);
      }

      const { data: profile, error } = await supabase
        .from('companies')
        .update(updateData)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      return successResponse(res, 'Company profile updated successfully', profile);
    } catch (error) {
      console.error('Update company profile error:', error);
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Upload company logo
   */
  async uploadLogo(req, res) {
    try {
      const userId = req.user.id;
      const profileId = req.user.profileId;

      if (!req.file) {
        return errorResponse(res, 'No file uploaded', 400);
      }

      // Generate unique filename
      const fileExt = path.extname(req.file.originalname);
      const fileName = `company-${profileId}-${Date.now()}${fileExt}`;
      const filePath = `logos/${fileName}`;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
        .from('company-assets')
        .upload(filePath, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw new Error('Failed to upload logo');
      }

      // Get public URL
      const { data: urlData } = supabaseAdmin.storage
        .from('company-assets')
        .getPublicUrl(filePath);

      const logoUrl = urlData.publicUrl;

      // Update company profile with logo URL
      const { data: profile, error: updateError } = await supabase
        .from('companies')
        .update({ logo_url: logoUrl })
        .eq('user_id', userId)
        .select()
        .single();

      if (updateError) throw updateError;

      return successResponse(res, 'Logo uploaded successfully', {
        logo_url: logoUrl,
        profile: profile
      });
    } catch (error) {
      console.error('Upload logo error:', error);
      return errorResponse(res, error.message, 500);
    }
  }

  /**
   * Get company profile by ID (public)
   */
  async getProfileById(req, res) {
    try {
      const { id } = req.params;

      const { data: profile, error } = await supabase
        .from('companies')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (!profile) {
        return errorResponse(res, 'Company profile not found', 404);
      }

      return successResponse(res, 'Company profile retrieved', profile);
    } catch (error) {
      console.error('Get company profile by ID error:', error);
      return errorResponse(res, error.message, 500);
    }
  }
}

// Export both the controller and upload middleware
module.exports = {
  controller: new CompanyController(),
  uploadMiddleware: upload.single('logo')
};
