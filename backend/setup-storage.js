const { supabaseAdmin } = require('./src/config/supabase');

async function setupStorage() {
  console.log('🔧 Setting up Supabase Storage buckets...');

  try {
    // Create student-assets bucket
    const { data: studentBucket, error: studentError } = await supabaseAdmin.storage
      .createBucket('student-assets', {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        ]
      });

    if (studentError && studentError.message !== 'Bucket already exists') {
      console.error('❌ Error creating student-assets bucket:', studentError);
    } else {
      console.log('✅ student-assets bucket created/verified');
    }

    // Create company-assets bucket
    const { data: companyBucket, error: companyError } = await supabaseAdmin.storage
      .createBucket('company-assets', {
        public: true,
        fileSizeLimit: 2097152, // 2MB
        allowedMimeTypes: [
          'image/jpeg',
          'image/png',
          'image/jpg',
          'image/webp'
        ]
      });

    if (companyError && companyError.message !== 'Bucket already exists') {
      console.error('❌ Error creating company-assets bucket:', companyError);
    } else {
      console.log('✅ company-assets bucket created/verified');
    }

    console.log('\n✨ Storage setup complete!');
  } catch (error) {
    console.error('❌ Setup failed:', error);
    process.exit(1);
  }
}

setupStorage();
