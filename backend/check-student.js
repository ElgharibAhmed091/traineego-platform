const { supabaseAdmin } = require('./src/config/supabase');

async function checkStudent() {
  console.log('Checking for student account: fusionagency2025@gmail.com');
  
  // Check users table
  const { data: user, error: userError } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('email', 'fusionagency2025@gmail.com')
    .single();
  
  if (userError) {
    console.log('❌ User not found:', userError.message);
    return;
  }
  
  console.log('✅ User found:', {
    id: user.id,
    email: user.email,
    role: user.role,
    is_active: user.is_active
  });
  
  // Check students table
  if (user.role === 'student') {
    const { data: student, error: studentError } = await supabaseAdmin
      .from('students')
      .select('*')
      .eq('user_id', user.id)
      .single();
    
    if (studentError) {
      console.log('⚠️  Student profile not found:', studentError.message);
    } else {
      console.log('✅ Student profile found:', {
        id: student.id,
        first_name: student.first_name,
        last_name: student.last_name,
        university: student.university
      });
    }
  }
}

checkStudent()
  .then(() => process.exit(0))
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
