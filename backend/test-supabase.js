require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

console.log('🔍 Testing Supabase Connection...\n');

// Test with anon key
const supabaseAnon = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// Test with service role key
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

async function testConnection() {
  try {
    // Test anon client
    console.log('Testing ANON key...');
    const { data: anonData, error: anonError } = await supabaseAnon
      .from('skills')
      .select('count')
      .limit(1);
    
    if (anonError) {
      console.log('❌ Anon key failed:', anonError.message);
    } else {
      console.log('✅ Anon key works!');
    }

    // Test service role key
    console.log('\nTesting SERVICE ROLE key...');
    const { data: adminData, error: adminError } = await supabaseAdmin
      .from('users')
      .select('count')
      .limit(1);
    
    if (adminError) {
      console.log('❌ Service role key failed:', adminError.message);
    } else {
      console.log('✅ Service role key works!');
    }

    // Test auth signup with anon key
    console.log('\nTesting Auth Signup...');
    const { data: authData, error: authError } = await supabaseAnon.auth.signUp({
      email: `test${Date.now()}@example.com`,
      password: 'TestPass123'
    });

    if (authError) {
      console.log('❌ Auth signup failed:', authError.message);
    } else {
      console.log('✅ Auth signup works!');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testConnection();
