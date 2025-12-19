const { supabaseAdmin } = require('../config/supabase');
const { enrichApplicationWithAge, calculateApplicationAge } = require('../utils/applicationAge');

/**
 * Application Service
 */
class ApplicationService {
  /**
   * Create a new application
   */
  async createApplication(studentId, applicationData) {
    // Check active applications count (Business Rule: Max 4 active applications)
    const { data: activeApps, error: countError } = await supabaseAdmin
      .from('applications')
      .select('id', { count: 'exact', head: false })
      .eq('student_id', studentId)
      .in('status', ['pending', 'under_review']);

    if (countError) throw countError;

    if (activeApps && activeApps.length >= 4) {
      const error = new Error('You have reached the maximum of 4 active applications');
      error.statusCode = 409; // Conflict
      error.code = 'MAX_ACTIVE_APPLICATIONS';
      throw error;
    }

    // Check if student already applied
    const { data: existing } = await supabaseAdmin
      .from('applications')
      .select('id')
      .eq('student_id', studentId)
      .eq('internship_id', applicationData.internship_id)
      .single();

    if (existing) {
      throw new Error('You have already applied to this internship');
    }

    // Check if internship is still active
    const { data: internship } = await supabaseAdmin
      .from('internships')
      .select('is_active, positions_available, positions_filled, company_id')
      .eq('id', applicationData.internship_id)
      .single();

    if (!internship || !internship.is_active) {
      throw new Error('Internship is no longer available');
    }

    if (internship.positions_filled >= internship.positions_available) {
      throw new Error('All positions have been filled');
    }

    // Create application (database trigger will enforce as final validation)
    const { data: application, error } = await supabaseAdmin
      .from('applications')
      .insert({
        student_id: studentId,
        ...applicationData
      })
      .select()
      .single();

    if (error) {
      // Handle database-level constraint violation
      if (error.message && error.message.includes('maximum of 4 active applications')) {
        const customError = new Error('You have reached the maximum of 4 active applications');
        customError.statusCode = 409;
        customError.code = 'MAX_ACTIVE_APPLICATIONS';
        throw customError;
      }
      throw error;
    }

    // Create notification for company
    await supabaseAdmin.from('notifications').insert({
      user_id: (await supabaseAdmin.from('companies').select('user_id').eq('id', internship.company_id).single()).data.user_id,
      type: 'new_application',
      title: 'New Application Received',
      message: `You have received a new application for your internship`,
      link: `/applications/${application.id}`
    });

    return enrichApplicationWithAge(application);
  }

  /**
   * Get application by ID
   */
  async getApplicationById(applicationId) {
    const { data: application, error } = await supabaseAdmin
      .from('applications')
      .select(`
        *,
        student:students(*),
        internship:internships(*, company:companies(*))
      `)
      .eq('id', applicationId)
      .single();

    if (error) throw error;
    if (!application) throw new Error('Application not found');

    return enrichApplicationWithAge(application);
  }

  /**
   * Get all applications for a student
   */
  async getStudentApplications(studentId, filters = {}) {
    let query = supabaseAdmin
      .from('applications')
      .select(`
        *,
        internship:internships(*, company:companies(*))
      `)
      .eq('student_id', studentId);

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    query = query.order('applied_at', { ascending: false });

    const { data: applications, error } = await query;

    if (error) throw error;

    return applications.map(app => enrichApplicationWithAge(app));
  }

  /**
   * Get all applications for an internship
   */
  async getInternshipApplications(internshipId, filters = {}) {
    let query = supabaseAdmin
      .from('applications')
      .select(`
        *,
        student:students(*)
      `)
      .eq('internship_id', internshipId);

    if (filters.status) {
      query = query.eq('status', filters.status);
    }

    query = query.order('applied_at', { ascending: false });

    const { data: applications, error } = await query;

    if (error) throw error;

    return applications.map(app => enrichApplicationWithAge(app));
  }

  /**
   * Update application status
   */
  async updateApplicationStatus(applicationId, status, reviewedBy, rejectionReason = null) {
    const updateData = {
      status,
      reviewed_at: new Date().toISOString(),
      reviewed_by: reviewedBy
    };

    if (rejectionReason) {
      updateData.rejection_reason = rejectionReason;
    }

    const { data: application, error } = await supabaseAdmin
      .from('applications')
      .update(updateData)
      .eq('id', applicationId)
      .select()
      .single();

    if (error) throw error;

    // Create notification for student
    const { data: appData } = await supabaseAdmin
      .from('applications')
      .select('student:students(user_id), internship:internships(title)')
      .eq('id', applicationId)
      .single();

    await supabaseAdmin.from('notifications').insert({
      user_id: appData.student.user_id,
      type: 'application_status',
      title: 'Application Status Updated',
      message: `Your application for "${appData.internship.title}" has been ${status}`,
      link: `/applications/${applicationId}`
    });

    return enrichApplicationWithAge(application);
  }

  /**
   * Withdraw application
   */
  async withdrawApplication(applicationId, studentId) {
    const { data: application } = await supabaseAdmin
      .from('applications')
      .select('student_id, status')
      .eq('id', applicationId)
      .single();

    if (!application) {
      throw new Error('Application not found');
    }

    if (application.student_id !== studentId) {
      throw new Error('Unauthorized');
    }

    if (['accepted', 'rejected', 'auto_rejected'].includes(application.status)) {
      throw new Error('Cannot withdraw this application');
    }

    const { data, error } = await supabaseAdmin
      .from('applications')
      .update({ status: 'withdrawn' })
      .eq('id', applicationId)
      .select()
      .single();

    if (error) throw error;

    return enrichApplicationWithAge(data);
  }

  /**
   * Auto-reject applications older than 14 days
   */
  async autoRejectOldApplications() {
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

    const { data: applications, error } = await supabaseAdmin
      .from('applications')
      .select('*, student:students(user_id), internship:internships(title)')
      .eq('status', 'pending')
      .lt('applied_at', fourteenDaysAgo.toISOString());

    if (error) throw error;

    const rejectedCount = applications.length;

    for (const app of applications) {
      await supabaseAdmin
        .from('applications')
        .update({
          status: 'auto_rejected',
          reviewed_at: new Date().toISOString(),
          rejection_reason: 'Automatically rejected after 14 days of no response'
        })
        .eq('id', app.id);

      // Send notification to student
      await supabaseAdmin.from('notifications').insert({
        user_id: app.student.user_id,
        type: 'application_status',
        title: 'Application Auto-rejected',
        message: `Your application for "${app.internship.title}" was automatically rejected after 14 days`,
        link: `/applications/${app.id}`
      });
    }

    return rejectedCount;
  }

  /**
   * Send warning notifications for applications approaching auto-reject
   */
  async sendWarningNotifications() {
    const { data: applications, error } = await supabaseAdmin
      .from('applications')
      .select('*, student:students(user_id), internship:internships(title, company:companies(user_id))')
      .eq('status', 'pending');

    if (error) throw error;

    let warningsSent = 0;

    for (const app of applications) {
      const age = calculateApplicationAge(app.applied_at);
      
      // Send warning to company at 10 days (critical status)
      if (age === 10) {
        await supabaseAdmin.from('notifications').insert({
          user_id: app.internship.company.user_id,
          type: 'application_warning',
          title: 'Urgent: Application Pending',
          message: `Application will be auto-rejected in 4 days. Please review soon.`,
          link: `/applications/${app.id}`
        });
        warningsSent++;
      }
      
      // Send warning at 12 days
      if (age === 12) {
        await supabaseAdmin.from('notifications').insert({
          user_id: app.internship.company.user_id,
          type: 'application_warning',
          title: 'Critical: Application Expiring Soon',
          message: `Application will be auto-rejected in 2 days!`,
          link: `/applications/${app.id}`
        });
        warningsSent++;
      }
    }

    return warningsSent;
  }

  /**
   * Get application statistics
   */
  async getApplicationStats(userId, role) {
    if (role === 'student') {
      const { data: student } = await supabaseAdmin
        .from('students')
        .select('id')
        .eq('user_id', userId)
        .single();

      const { count: total } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', student.id);

      const { count: pending } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', student.id)
        .eq('status', 'pending');

      const { count: accepted } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', student.id)
        .eq('status', 'accepted');

      const { count: rejected } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', student.id)
        .in('status', ['rejected', 'auto_rejected']);

      return { total, pending, accepted, rejected };
    } else if (role === 'company') {
      const { data: company } = await supabaseAdmin
        .from('companies')
        .select('id')
        .eq('user_id', userId)
        .single();

      const { data: internships } = await supabaseAdmin
        .from('internships')
        .select('id')
        .eq('company_id', company.id);

      const internshipIds = internships.map(i => i.id);

      const { count: total } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .in('internship_id', internshipIds);

      const { count: pending } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .in('internship_id', internshipIds)
        .eq('status', 'pending');

      const { count: underReview } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .in('internship_id', internshipIds)
        .eq('status', 'under_review');

      const { count: accepted } = await supabaseAdmin
        .from('applications')
        .select('*', { count: 'exact', head: true })
        .in('internship_id', internshipIds)
        .eq('status', 'accepted');

      return { total, pending, underReview, accepted };
    }
  }
}

module.exports = new ApplicationService();
