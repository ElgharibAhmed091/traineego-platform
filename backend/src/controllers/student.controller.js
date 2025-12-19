const { successResponse, errorResponse } = require('../utils/responses');
const { supabase, supabaseAdmin } = require('../config/supabase');
const multer = require('multer');
const path = require('path');

// Configure multer for resume upload
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = file.mimetype === 'application/pdf' || 
                     file.mimetype === 'application/msword' ||
                     file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF, DOC, and DOCX files are allowed'));
    }
  }
});

/**
 * Calculate profile completion percentage
 */
function calculateProfileCompletion(profile, skills, hasResume) {
  let completed = 0;
  const total = 10;
  
  // Personal info (4 points)
  if (profile.first_name) completed++;
  if (profile.last_name) completed++;
  if (profile.phone) completed++;
  if (profile.linkedin_url || profile.github_url) completed++;
  
  // Academic info (3 points)
  if (profile.university) completed++;
  if (profile.major) completed++;
  if (profile.graduation_year) completed++;
  
  // Skills (2 points)
  if (skills && skills.length > 0) completed++;
  if (skills && skills.length >= 3) completed++;
  
  // Resume (1 point)
  if (hasResume) completed++;
  
  return Math.round((completed / total) * 100);
}

/**
 * Student Controller
 */
class StudentController {
  /**
   * Get student profile (current user) with completion
   */
  async getMyProfile(req, res) {
    try {
      const userId = req.user.id;

      const { data: profile, error } = await supabaseAdmin
        .from('students')
        .select('*')
        .eq('user_id', userId)
        .single();

      if (error) throw error;

      if (!profile) {
        return errorResponse(res, 'Student profile not found', 404);
      }

      // Get skills
      const { data: skills } = await supabaseAdmin
        .from('student_skills')
        .select('*')
        .eq('student_id', profile.id);

      // Check for resume
      const hasResume = !!profile.resume_url;

      // Calculate completion
      const profileCompletion = calculateProfileCompletion(profile, skills || [], hasResume);

      return successResponse(res, 'Student profile retrieved', {
        ...profile,
        skills: skills || [],
        profile_completion: profileCompletion
      });
    } catch (error) {
      console.error('Get student profile error:', error);
      return errorResponse(res, error.message, 500);
    }
  }

  /**
   * Update student profile (current user)
   */
  async updateMyProfile(req, res) {
    try {
      const userId = req.user.id;
      const updateData = { ...req.body };

      // Remove fields that shouldn't be updated directly
      delete updateData.id;
      delete updateData.user_id;
      delete updateData.created_at;
      delete updateData.skills;
      delete updateData.profile_completion;

      const { data: profile, error } = await supabaseAdmin
        .from('students')
        .update(updateData)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;

      return successResponse(res, 'Student profile updated successfully', profile);
    } catch (error) {
      console.error('Update student profile error:', error);
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Get student skills
   */
  async getMySkills(req, res) {
    try {
      const userId = req.user.id;
      const profileId = req.user.profileId;
      
      // Join with skills table to get skill names
      const { data: skills, error } = await supabaseAdmin
        .from('student_skills')
        .select(`
          id,
          skill_id,
          proficiency_level,
          created_at,
          skills:skill_id (
            id,
            name,
            category
          )
        `)
        .eq('student_id', profileId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Transform to simpler format for frontend
      const transformedSkills = (skills || []).map(s => ({
        id: s.id,
        skill_id: s.skill_id,
        skill_name: s.skills?.name || 'Unknown',
        proficiency_level: s.proficiency_level,
        created_at: s.created_at
      }));
      
      return successResponse(res, 'Skills retrieved', transformedSkills);
    } catch (error) {
      console.error('Get skills error:', error);
      return errorResponse(res, error.message, 500);
    }
  }

  /**
   * Add a skill
   */
  async addSkill(req, res) {
    try {
      const userId = req.user.id;
      const profileId = req.user.profileId;
      const { skill_name } = req.body;
      
      if (!skill_name || skill_name.trim().length === 0) {
        return errorResponse(res, 'Skill name is required', 400);
      }
      
      const trimmedSkillName = skill_name.trim();
      
      // Step 1: Find or create the skill in skills table
      let skillId;
      
      // Check if skill exists
      const { data: existingSkill } = await supabaseAdmin
        .from('skills')
        .select('id, name')
        .ilike('name', trimmedSkillName)
        .maybeSingle();
      
      if (existingSkill) {
        skillId = existingSkill.id;
      } else {
        // Create new skill
        const { data: newSkill, error: skillError } = await supabaseAdmin
          .from('skills')
          .insert({
            name: trimmedSkillName,
            category: 'general'
          })
          .select()
          .single();
        
        if (skillError) throw skillError;
        skillId = newSkill.id;
      }
      
      // Step 2: Check if student already has this skill
      const { data: existingLink } = await supabaseAdmin
        .from('student_skills')
        .select('*')
        .eq('student_id', profileId)
        .eq('skill_id', skillId)
        .maybeSingle();
      
      if (existingLink) {
        return errorResponse(res, 'Skill already exists', 409);
      }
      
      // Step 3: Link skill to student
      const { data: studentSkill, error: linkError } = await supabaseAdmin
        .from('student_skills')
        .insert({
          student_id: profileId,
          skill_id: skillId
        })
        .select(`
          id,
          skill_id,
          proficiency_level,
          created_at,
          skills:skill_id (
            id,
            name,
            category
          )
        `)
        .single();
      
      if (linkError) throw linkError;
      
      // Transform response
      const result = {
        id: studentSkill.id,
        skill_id: studentSkill.skill_id,
        skill_name: studentSkill.skills?.name || trimmedSkillName,
        proficiency_level: studentSkill.proficiency_level,
        created_at: studentSkill.created_at
      };
      
      return successResponse(res, 'Skill added successfully', result);
    } catch (error) {
      console.error('Add skill error:', error);
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Delete a skill
   */
  async deleteSkill(req, res) {
    try {
      const userId = req.user.id;
      const profileId = req.user.profileId;
      const { id } = req.params;
      
      const { error } = await supabaseAdmin
        .from('student_skills')
        .delete()
        .eq('id', id)
        .eq('student_id', profileId);
      
      if (error) throw error;
      
      return successResponse(res, 'Skill deleted successfully');
    } catch (error) {
      console.error('Delete skill error:', error);
      return errorResponse(res, error.message, 400);
    }
  }

  /**
   * Upload resume
   */
  async uploadResume(req, res) {
    try {
      const userId = req.user.id;
      const profileId = req.user.profileId;

      if (!req.file) {
        return errorResponse(res, 'No file uploaded', 400);
      }

      // Generate unique filename
      const fileExt = path.extname(req.file.originalname);
      const fileName = `resume-${profileId}-${Date.now()}${fileExt}`;
      const filePath = `resumes/${fileName}`;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
        .from('student-assets')
        .upload(filePath, req.file.buffer, {
          contentType: req.file.mimetype,
          upsert: false
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        throw new Error('Failed to upload resume');
      }

      // Get public URL
      const { data: urlData } = supabaseAdmin.storage
        .from('student-assets')
        .getPublicUrl(filePath);

      const resumeUrl = urlData.publicUrl;

      // Update student profile with resume URL
      const { data: profile, error: updateError } = await supabaseAdmin
        .from('students')
        .update({ 
          resume_url: resumeUrl
        })
        .eq('user_id', userId)
        .select()
        .single();

      if (updateError) throw updateError;

      return successResponse(res, 'Resume uploaded successfully', {
        resume_url: resumeUrl,
        resume_filename: req.file.originalname
      });
    } catch (error) {
      console.error('Upload resume error:', error);
      return errorResponse(res, error.message, 500);
    }
  }

  /**
   * Delete resume
   */
  async deleteResume(req, res) {
    try {
      const userId = req.user.id;

      // Get current resume URL to delete from storage
      const { data: profile } = await supabaseAdmin
        .from('students')
        .select('resume_url')
        .eq('user_id', userId)
        .single();

      if (profile && profile.resume_url) {
        // Extract file path from URL
        const urlParts = profile.resume_url.split('/');
        const filePath = `resumes/${urlParts[urlParts.length - 1]}`;

        // Delete from storage
        await supabaseAdmin.storage
          .from('student-assets')
          .remove([filePath]);
      }

      // Update profile to remove resume URL
      const { error } = await supabaseAdmin
        .from('students')
        .update({ 
          resume_url: null
        })
        .eq('user_id', userId);

      if (error) throw error;

      return successResponse(res, 'Resume deleted successfully');
    } catch (error) {
      console.error('Delete resume error:', error);
      return errorResponse(res, error.message, 500);
    }
  }

  /**
   * Get student profile by ID (public)
   */
  async getProfileById(req, res) {
    try {
      const { id } = req.params;

      const { data: profile, error } = await supabaseAdmin
        .from('students')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;

      if (!profile) {
        return errorResponse(res, 'Student profile not found', 404);
      }

      return successResponse(res, 'Student profile retrieved', profile);
    } catch (error) {
      console.error('Get student profile by ID error:', error);
      return errorResponse(res, error.message, 500);
    }
  }
}

// Export both controller and upload middleware
module.exports = {
  controller: new StudentController(),
  uploadMiddleware: upload.single('resume')
};
