require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

const EMAIL = 'fusionagency2025@gmail.com';
const NEW_PASSWORD = 'TestPass123';

async function resetUserPassword() {
  console.log('\n🔧 Resetting user password...\n');

  try {
    // Check if user exists
    const { data: user, error: userError } = await supabaseAdmin
      .from('users')
      .select('id, email, role')
      .eq('email', EMAIL)
      .single();

    if (userError || !user) {
      console.log('❌ User not found');
      console.log('Creating new user...');
      
      // Create new user
      const password_hash = await bcrypt.hash(NEW_PASSWORD, 10);
      const { data: newUser, error: createError } = await supabaseAdmin
        .from('users')
        .insert({
          email: EMAIL,
          password_hash,
          role: 'student',
          email_verified: true,
          is_active: true
        })
        .select()
        .single();

      if (createError) {
        console.error('❌ Failed to create user:', createError.message);
        return;
      }

      // Create student profile
      const { error: studentError } = await supabaseAdmin
        .from('students')
        .insert({
          user_id: newUser.id,
          first_name: 'Test',
          last_name: 'Student',
          university: 'Test University',
          major: 'Computer Science',
          graduation_year: 2025
        });

      if (studentError) {
        console.error('❌ Failed to create student profile:', studentError.message);
        return;
      }

      console.log('✅ New user created successfully!');
      console.log(`   Email: ${EMAIL}`);
      console.log(`   Password: ${NEW_PASSWORD}`);
      console.log(`   Role: student`);
      return;
    }

    console.log('✅ User found!');
    console.log(`   ID: ${user.id}`);
    console.log(`   Email: ${user.email}`);
    console.log(`   Role: ${user.role}`);

    // Hash the new password
    const password_hash = await bcrypt.hash(NEW_PASSWORD, 10);

    // Update the password
    const { error: updateError } = await supabaseAdmin
      .from('users')
      .update({ password_hash })
      .eq('id', user.id);

    if (updateError) {
      console.error('❌ Failed to update password:', updateError.message);
      return;
    }

    console.log('\n✅ Password reset successfully!');
    console.log(`   Email: ${EMAIL}`);
    console.log(`   New Password: ${NEW_PASSWORD}`);
    console.log('\nYou can now login with these credentials.');

  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

resetUserPassword();
