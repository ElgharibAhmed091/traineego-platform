const { supabaseAdmin } = require('../config/supabase');
const jwt = require('jsonwebtoken');

/**
 * Middleware to verify JWT token
 */
const authenticate = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');

    console.log('🔐 Auth Middleware - Token:', token ? token.substring(0, 20) + '...' : 'MISSING');

    if (!token) {
      console.log('❌ No token provided');
      return res.status(401).json({
        success: false,
        error: {
          code: 'ERROR_401',
          message: 'Authentication required'
        }
      });
    }

    // Verify JWT token
    console.log('🔑 Verifying JWT...');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    console.log('✅ JWT decoded:', { userId: decoded.userId, email: decoded.email, role: decoded.role });

    // Get user from database using supabaseAdmin to bypass RLS
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .select('*')
      .eq('id', decoded.userId)
      .single();

    if (error || !user) {
      console.log('❌ User not found in database:', error);
      return res.status(401).json({
        success: false,
        error: {
          code: 'ERROR_401',
          message: 'Invalid token'
        }
      });
    }

    console.log('✅ User found:', { id: user.id, email: user.email, role: user.role });

    if (!user.is_active) {
      console.log('❌ User account is deactivated');
      return res.status(401).json({
        success: false,
        error: {
          code: 'ERROR_401',
          message: 'Account is deactivated'
        }
      });
    }

    // Get profile ID based on user role
    let profileId = null;
    if (user.role === 'student') {
      const { data: profile } = await supabaseAdmin
        .from('students')
        .select('id')
        .eq('user_id', user.id)
        .single();
      profileId = profile?.id;
      console.log('📚 Student profile ID:', profileId);
    } else if (user.role === 'company') {
      const { data: profile } = await supabaseAdmin
        .from('companies')
        .select('id')
        .eq('user_id', user.id)
        .single();
      profileId = profile?.id;
      console.log('🏢 Company profile ID:', profileId);
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      profileId: profileId
    };

    console.log('✅ Auth successful, user attached to request');
    next();
  } catch (error) {
    console.error('❌ Authentication error:', error.message);
    console.error('Error name:', error.name);
    
    if (error.name === 'JsonWebTokenError') {
      console.error('JWT Error: Malformed token');
    } else if (error.name === 'TokenExpiredError') {
      console.error('JWT Error: Token expired');
    }
    
    return res.status(401).json({
      success: false,
      error: {
        code: 'ERROR_401',
        message: 'Invalid or expired token'
      }
    });
  }
};

module.exports = { authenticate };
