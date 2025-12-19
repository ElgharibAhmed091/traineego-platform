const { supabaseAdmin } = require('./src/config/supabase');

async function runMigration() {
  console.log('🔧 Adding resume_filename column to students table...');

  try {
    const { data, error } = await supabaseAdmin.rpc('exec_sql', {
      sql: 'ALTER TABLE students ADD COLUMN IF NOT EXISTS resume_filename VARCHAR(255);'
    });

    if (error) {
      // If RPC doesn't exist, try direct query
      console.log('Trying alternative method...');
      const result = await supabaseAdmin.from('students').select('resume_filename').limit(1);
      if (result.error && result.error.code === 'PGRST204') {
        console.log('✅ Column needs to be added via Supabase SQL Editor');
        console.log('\nPlease run this SQL in your Supabase SQL Editor:');
        console.log('ALTER TABLE students ADD COLUMN IF NOT EXISTS resume_filename VARCHAR(255);');
        return;
      }
    }

    console.log('✅ Migration completed successfully!');
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.log('\n📝 Please add the column manually via Supabase Dashboard:');
    console.log('1. Go to Supabase Dashboard > SQL Editor');
    console.log('2. Run this SQL:');
    console.log('   ALTER TABLE students ADD COLUMN IF NOT EXISTS resume_filename VARCHAR(255);');
  }
}

runMigration();
