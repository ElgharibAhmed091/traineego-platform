const { supabaseAdmin } = require('../config/supabase');

/**
 * Internship Service
 */
class InternshipService {
  /**
   * Create a new internship
   */
  async createInternship(companyId, internshipData) {
    const { data: internship, error } = await supabaseAdmin
      .from('internships')
      .insert({
        company_id: companyId,
        ...internshipData
      })
      .select()
      .single();

    if (error) throw error;

    return internship;
  }

  /**
   * Get internship by ID
   */
  async getInternshipById(internshipId) {
    const { data: internship, error } = await supabaseAdmin
      .from('internships')
      .select(`
        *,
        company:companies(*),
        required_skills:internship_skills(skill:skills(*))
      `)
      .eq('id', internshipId)
      .single();

    if (error) throw error;
    if (!internship) throw new Error('Internship not found');

    // Transform required_skills from nested objects to array of skill names
    if (internship.required_skills && Array.isArray(internship.required_skills)) {
      internship.required_skills = internship.required_skills.map(item => 
        item.skill?.name || item.skill
      ).filter(Boolean);
    }

    return internship;
  }

  /**
   * Get all internships with filters
   */
  async getInternships(filters = {}, pagination = {}) {
    let query = supabaseAdmin
      .from('internships')
      .select(`
        *,
        company:companies(*),
        required_skills:internship_skills(skill:skills(*))
      `, { count: 'exact' })
      .eq('is_active', true);

    // Apply filters
    if (filters.location) {
      query = query.ilike('location', `%${filters.location}%`);
    }

    if (filters.type) {
      query = query.eq('type', filters.type);
    }

    if (filters.duration_min) {
      query = query.gte('duration_weeks', filters.duration_min);
    }

    if (filters.duration_max) {
      query = query.lte('duration_weeks', filters.duration_max);
    }

    if (filters.is_paid !== undefined) {
      query = query.eq('is_paid', filters.is_paid);
    }

    if (filters.search) {
      query = query.or(`title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`);
    }

    // Apply pagination
    const page = pagination.page || 1;
    const limit = pagination.limit || 10;
    const offset = (page - 1) * limit;

    query = query.range(offset, offset + limit - 1);

    // Apply sorting
    query = query.order('created_at', { ascending: false });

    const { data: internships, error, count } = await query;

    if (error) throw error;

    // Transform required_skills for all internships
    if (internships && Array.isArray(internships)) {
      internships.forEach(internship => {
        if (internship.required_skills && Array.isArray(internship.required_skills)) {
          internship.required_skills = internship.required_skills.map(item => 
            item.skill?.name || item.skill
          ).filter(Boolean);
        }
      });
    }

    return {
      internships,
      total: count,
      page,
      totalPages: Math.ceil(count / limit)
    };
  }

  /**
   * Get internships posted by a company
   */
  async getCompanyInternships(companyId) {
    const { data: internships, error } = await supabaseAdmin
      .from('internships')
      .select(`
        *,
        required_skills:internship_skills(skill:skills(*))
      `)
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Transform required_skills for all internships
    if (internships && Array.isArray(internships)) {
      internships.forEach(internship => {
        if (internship.required_skills && Array.isArray(internship.required_skills)) {
          internship.required_skills = internship.required_skills.map(item => 
            item.skill?.name || item.skill
          ).filter(Boolean);
        }
      });
    }

    return internships;
  }

  /**
   * Update internship
   */
  async updateInternship(internshipId, companyId, updateData) {
    // Verify ownership
    const { data: internship } = await supabaseAdmin
      .from('internships')
      .select('company_id')
      .eq('id', internshipId)
      .single();

    if (!internship || internship.company_id !== companyId) {
      throw new Error('Unauthorized');
    }

    const { data, error } = await supabaseAdmin
      .from('internships')
      .update(updateData)
      .eq('id', internshipId)
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  /**
   * Delete/deactivate internship
   */
  async deleteInternship(internshipId, companyId) {
    // Verify ownership
    const { data: internship } = await supabaseAdmin
      .from('internships')
      .select('company_id')
      .eq('id', internshipId)
      .single();

    if (!internship || internship.company_id !== companyId) {
      throw new Error('Unauthorized');
    }

    const { data, error } = await supabaseAdmin
      .from('internships')
      .update({ is_active: false })
      .eq('id', internshipId)
      .select()
      .single();

    if (error) throw error;

    return data;
  }

  /**
   * Add required skills to internship
   */
  async addRequiredSkills(internshipId, skillIds) {
    const skills = skillIds.map(skillId => ({
      internship_id: internshipId,
      skill_id: skillId
    }));

    const { error } = await supabaseAdmin
      .from('internship_skills')
      .insert(skills);

    if (error) throw error;

    return true;
  }

  /**
   * Get or create skills by names
   */
  async getOrCreateSkills(skillNames) {
    const skillIds = [];

    for (const skillName of skillNames) {
      // Check if skill exists
      const { data: existingSkill } = await supabaseAdmin
        .from('skills')
        .select('id')
        .eq('name', skillName)
        .single();

      if (existingSkill) {
        skillIds.push(existingSkill.id);
      } else {
        // Create new skill
        const { data: newSkill, error } = await supabaseAdmin
          .from('skills')
          .insert({ name: skillName, category: 'General' })
          .select('id')
          .single();

        if (error) throw error;
        skillIds.push(newSkill.id);
      }
    }

    return skillIds;
  }

  /**
   * Update internship skills
   */
  async updateInternshipSkills(internshipId, skillNames) {
    // Delete existing skills
    await supabaseAdmin
      .from('internship_skills')
      .delete()
      .eq('internship_id', internshipId);

    if (skillNames && skillNames.length > 0) {
      // Get or create skills
      const skillIds = await this.getOrCreateSkills(skillNames);

      // Link skills to internship
      await this.addRequiredSkills(internshipId, skillIds);
    }

    return true;
  }

  /**
   * Get internship statistics
   */
  async getInternshipStats(companyId) {
    // Get total internships
    const { count: total_internships } = await supabaseAdmin
      .from('internships')
      .select('*', { count: 'exact', head: true })
      .eq('company_id', companyId);

    // Get active internships
    const { count: active_internships } = await supabaseAdmin
      .from('internships')
      .select('*', { count: 'exact', head: true })
      .eq('company_id', companyId)
      .eq('is_active', true);

    // Get all internship IDs for this company
    const { data: internships } = await supabaseAdmin
      .from('internships')
      .select('id')
      .eq('company_id', companyId);

    const internshipIds = internships?.map(i => i.id) || [];

    // Get total applications
    let total_applicants = 0;
    let pending_applications = 0;
    let new_applicants_this_week = 0;

    if (internshipIds.length > 0) {
      // Total applicants
      const { count: totalApps } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .in('internship_id', internshipIds);
      total_applicants = totalApps || 0;

      // Pending applications
      const { count: pendingApps } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .in('internship_id', internshipIds)
        .eq('status', 'pending');
      pending_applications = pendingApps || 0;

      // New applicants this week (last 7 days)
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

      const { count: newApps } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .in('internship_id', internshipIds)
        .gte('applied_at', oneWeekAgo.toISOString());
      new_applicants_this_week = newApps || 0;
    }

    return {
      total_internships: total_internships || 0,
      active_internships: active_internships || 0,
      total_applicants: total_applicants || 0,
      pending_applications: pending_applications || 0,
      new_applicants_this_week: new_applicants_this_week || 0
    };
  }
}

module.exports = new InternshipService();
