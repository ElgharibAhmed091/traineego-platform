const { supabaseAdmin } = require('../config/supabase');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

/**
 * Authentication Service - Database Only (No Supabase Auth)
 */
class AuthService {
  /**
   * Generate JWT token
   */
  generateToken(userId, email, role) {
    return jwt.sign(
      { userId, email, role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );
  }

  /**
   * Register a new user (Student or Company) - Database Only
   */
  async register({ email, password, role, profileData }) {
    try {
      // Check if user already exists
      const { data: existingUser } = await supabaseAdmin
        .from('users')
        .select('id')
        .eq('email', email)
        .single();

      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Hash password
      const password_hash = await bcrypt.hash(password, 10);

      // Create user in database
      const { data: user, error: userError } = await supabaseAdmin
        .from('users')
        .insert({
          email,
          password_hash,
          role,
          email_verified: true,
          is_active: true
        })
        .select()
        .single();

      if (userError) {
        console.error('User creation error:', userError);
        throw userError;
      }

      console.log('✅ User created:', user.id);

      // Create profile based on role
      let profile;
      if (role === 'student') {
        // Insert student profile with explicit column mapping
        const { data, error } = await supabaseAdmin
          .from('students')
          .insert({
            user_id: user.id,
            first_name: profileData.first_name,
            last_name: profileData.last_name,
            university: profileData.university,
            major: profileData.major,
            graduation_year: profileData.graduation_year,
            phone: profileData.phone || null,
            gpa: profileData.gpa || null,
            linkedin_url: profileData.linkedin_url || null,
            github_url: profileData.github_url || null,
            portfolio_url: profileData.portfolio_url || null,
            bio: profileData.bio || null
          })
          .select()
          .single();

        if (error) {
          console.error('❌ Student profile creation error:', error);
          // Rollback user creation
          await supabaseAdmin.from('users').delete().eq('id', user.id);
          throw error;
        }
        profile = data;
        console.log('✅ Student profile created:', profile.id);

      } else if (role === 'company') {
        // Insert company profile with explicit column mapping
        const { data, error } = await supabaseAdmin
          .from('companies')
          .insert({
            user_id: user.id,
            company_name: profileData.company_name,
            industry: profileData.industry,
            company_size: profileData.company_size,
            website_url: profileData.website_url,
            description: profileData.description || null,
            phone: profileData.phone || null,
            address: profileData.address || null,
            city: profileData.city || null,
            country: profileData.country || null,
            contact_person_name: profileData.contact_person_name || null,
            contact_person_title: profileData.contact_person_title || null
          })
          .select()
          .single();

        if (error) {
          console.error('❌ Company profile creation error:', error);
          // Rollback user creation
          await supabaseAdmin.from('users').delete().eq('id', user.id);
          throw error;
        }
        profile = data;
        console.log('✅ Company profile created:', profile.id);
      }

      // Generate JWT token
      const access_token = this.generateToken(user.id, user.email, user.role);

      return {
        user: {
          id: user.id,
          email: user.email,
          role: user.role
        },
        profile,
        session: {
          access_token,
          token_type: 'bearer',
          expires_in: 604800, // 7 days
          refresh_token: access_token
        }
      };
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  }

  /**
   * Login user - Database Only
   */
  async login(email, password) {
    try {
      // Get user from database
      const { data: user, error: userError } = await supabaseAdmin
        .from('users')
        .select('*')
        .eq('email', email)
        .single();

      if (userError || !user) {
        throw new Error('Invalid email or password');
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password_hash);
      if (!isValidPassword) {
        throw new Error('Invalid email or password');
      }

      // Check if user is active
      if (!user.is_active) {
        throw new Error('Account is deactivated');
      }

      // Update last login
      await supabaseAdmin
        .from('users')
        .update({ last_login: new Date().toISOString() })
        .eq('id', user.id);

      // Get profile based on role
      let profile;
      if (user.role === 'student') {
        const { data } = await supabaseAdmin
          .from('students')
          .select('*')
          .eq('user_id', user.id)
          .single();
        profile = data;
      } else if (user.role === 'company') {
        const { data } = await supabaseAdmin
          .from('companies')
          .select('*')
          .eq('user_id', user.id)
          .single();
        profile = data;
      }

      // Generate JWT token
      const access_token = this.generateToken(user.id, user.email, user.role);

      return {
        user: {
          id: user.id,
          email: user.email,
          role: user.role,
          email_verified: user.email_verified
        },
        profile,
        session: {
          access_token,
          token_type: 'bearer',
          expires_in: 604800,
          refresh_token: access_token
        }
      };
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  /**
   * Logout user
   */
  async logout() {
    // For JWT-based auth, logout is handled client-side
    return true;
  }

  /**
   * Refresh token
   */
  async refreshToken(refreshToken) {
    try {
      const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET || 'your-secret-key');
      const access_token = this.generateToken(decoded.userId, decoded.email, decoded.role);
      
      return {
        access_token,
        token_type: 'bearer',
        expires_in: 604800,
        refresh_token: access_token
      };
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email) {
    try {
      // Check if user exists
      const { data: user, error } = await supabaseAdmin
        .from('users')
        .select('id, email, role')
        .eq('email', email)
        .single();

      if (error || !user) {
        // Don't reveal if email exists for security
        console.log('Password reset requested for non-existent email:', email);
        return { message: 'If an account exists with this email, you will receive a password reset link.' };
      }

      // Generate reset token (valid for 1 hour)
      const resetToken = jwt.sign(
        { userId: user.id, email: user.email, type: 'password_reset' },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '1h' }
      );

      // In production, you would:
      // 1. Store reset token in database with expiry
      // 2. Send email with reset link containing token
      // For now, we'll log it (in real app, this would be sent via email)
      const resetLink = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;
      
      console.log('===================================');
      console.log('PASSWORD RESET REQUESTED');
      console.log('Email:', email);
      console.log('Reset Link:', resetLink);
      console.log('Token (copy this):', resetToken);
      console.log('===================================');

      // Store reset token in a password_reset_tokens table (optional but recommended)
      // This allows you to invalidate tokens after use
      await supabaseAdmin
        .from('system_logs')
        .insert({
          action: 'password_reset_requested',
          entity_type: 'user',
          entity_id: user.id,
          user_id: user.id,
          details: { email, timestamp: new Date().toISOString() }
        });

      return { 
        message: 'If an account exists with this email, you will receive a password reset link.',
        // In development, include token for testing
        ...(process.env.NODE_ENV === 'development' && { resetToken, resetLink })
      };
    } catch (error) {
      console.error('Password reset request error:', error);
      throw new Error('Failed to process password reset request');
    }
  }

  /**
   * Reset password with token
   */
  async resetPasswordWithToken(token, newPassword) {
    try {
      // Verify token
      let decoded;
      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
      } catch (error) {
        throw new Error('Invalid or expired reset token');
      }

      // Check token type
      if (decoded.type !== 'password_reset') {
        throw new Error('Invalid token type');
      }

      // Hash new password
      const password_hash = await bcrypt.hash(newPassword, 10);

      // Update password in database
      const { error } = await supabaseAdmin
        .from('users')
        .update({ 
          password_hash,
          updated_at: new Date().toISOString()
        })
        .eq('id', decoded.userId);

      if (error) {
        console.error('Password update error:', error);
        throw error;
      }

      // Log password reset
      await supabaseAdmin
        .from('system_logs')
        .insert({
          action: 'password_reset_completed',
          entity_type: 'user',
          entity_id: decoded.userId,
          user_id: decoded.userId,
          details: { email: decoded.email, timestamp: new Date().toISOString() }
        });

      console.log('✅ Password reset successful for user:', decoded.email);

      return { message: 'Password has been reset successfully' };
    } catch (error) {
      console.error('Password reset error:', error);
      throw error;
    }
  }

  /**
   * Reset password (authenticated user changing their own password)
   */
  async resetPassword(userId, newPassword) {
    try {
      // Hash new password
      const password_hash = await bcrypt.hash(newPassword, 10);

      // Update password in database
      const { error } = await supabaseAdmin
        .from('users')
        .update({ 
          password_hash,
          updated_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) {
        console.error('Password update error:', error);
        throw error;
      }

      console.log('✅ Password changed successfully for user:', userId);

      return { message: 'Password has been changed successfully' };
    } catch (error) {
      console.error('Password change error:', error);
      throw error;
    }
  }
}

module.exports = new AuthService();
