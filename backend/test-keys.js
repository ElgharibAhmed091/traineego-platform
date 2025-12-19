require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

console.log('\n🔍 Testing Supabase Configuration...\n');

console.log('Environment Variables:');
console.log('- SUPABASE_URL:', process.env.SUPABASE_URL ? '✅ Set' : '❌ Missing');
console.log('- SUPABASE_ANON_KEY:', process.env.SUPABASE_ANON_KEY ? '✅ Set' : '❌ Missing');
console.log('- SUPABASE_SERVICE_ROLE_KEY:', process.env.SUPABASE_SERVICE_ROLE_KEY ? '✅ Set' : '❌ Missing');

console.log('\n📡 Testing Database Connection...\n');

// Test with service role key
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

async function testConnection() {
  try {
    // Test 1: Try to query skills table (public data)
    console.log('Test 1: Querying skills table...');
    const { data: skills, error: skillsError } = await supabaseAdmin
      .from('skills')
      .select('*')
      .limit(1);
    
    if (skillsError) {
      console.log('❌ Skills query failed:', skillsError.message);
    } else {
      console.log('✅ Skills query succeeded! Found', skills?.length || 0, 'records');
    }

    // Test 2: Try to query users table (requires admin access)
    console.log('\nTest 2: Querying users table...');
    const { data: users, error: usersError } = await supabaseAdmin
      .from('users')
      .select('count')
      .limit(1);
    
    if (usersError) {
      console.log('❌ Users query failed:', usersError.message);
      console.log('   This suggests the SERVICE_ROLE_KEY is invalid or missing');
    } else {
      console.log('✅ Users query succeeded! Service role key is working');
    }

    // Test 3: Try to insert a test user
    console.log('\nTest 3: Testing user insertion...');
    const testUserId = '00000000-0000-0000-0000-000000000001';
    const { data: insertData, error: insertError } = await supabaseAdmin
      .from('users')
      .insert({
        id: testUserId,
        email: `test-${Date.now()}@example.com`,
        password_hash: '$2a$10$test',
        role: 'student',
        email_verified: true
      })
      .select();
    
    if (insertError) {
      console.log('❌ Insert failed:', insertError.message);
      
      if (insertError.message.includes('Invalid API key')) {
        console.log('\n⚠️  PROBLEM IDENTIFIED:');
        console.log('   The SERVICE_ROLE_KEY in your .env file is invalid!');
        console.log('   Please check your Supabase project settings and update it.');
      }
    } else {
      console.log('✅ Insert succeeded! Database write access confirmed');
      
      // Clean up test user
      await supabaseAdmin
        .from('users')
        .delete()
        .eq('id', testUserId);
      console.log('✅ Test user cleaned up');
    }

  } catch (error) {
    console.log('❌ Test failed with error:', error.message);
  }
}

testConnection().then(() => {
  console.log('\n✨ Test complete!\n');
});
