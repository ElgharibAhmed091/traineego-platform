/**
 * Test Script: 4 Active Applications Limit
 * This script specifically tests the business rule that limits students to 4 active applications
 */

const API_URL = 'http://localhost:3000/api/v1';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

async function makeRequest(endpoint, method = 'GET', body = null, token = null) {
  const headers = {
    'Content-Type': 'application/json'
  };
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${API_URL}${endpoint}`, options);
  const data = await response.json();
  
  return {
    status: response.status,
    ok: response.ok,
    data
  };
}

async function runTest() {
  log('\n╔═══════════════════════════════════════════════════════════╗', 'cyan');
  log('║     Testing 4 Active Applications Limit Feature          ║', 'cyan');
  log('╚═══════════════════════════════════════════════════════════╝\n', 'cyan');

  let studentToken = null;
  let companyToken = null;
  let internshipIds = [];

  // Step 1: Register a test student
  log('Step 1: Creating test student account...', 'blue');
  const timestamp = Date.now();
  const studentEmail = `test.student.${timestamp}@example.com`;
  
  const registerStudent = await makeRequest('/auth/register', 'POST', {
    email: studentEmail,
    password: 'Test123!@#',
    role: 'student',
    first_name: 'Test',
    last_name: 'Student',
    university: 'Test University',
    major: 'Computer Science',
    graduation_year: 2025
  });

  if (registerStudent.ok) {
    studentToken = registerStudent.data.data.session.access_token;
    log(`✅ Student account created: ${studentEmail}`, 'green');
  } else {
    log(`❌ Failed to create student: ${registerStudent.data.message || registerStudent.data.error?.message}`, 'red');
    return;
  }

  // Step 2: Register a test company
  log('\nStep 2: Creating test company account...', 'blue');
  const companyEmail = `test.company.${timestamp}@example.com`;
  
  const registerCompany = await makeRequest('/auth/register', 'POST', {
    email: companyEmail,
    password: 'Test123!@#',
    role: 'company',
    company_name: 'Test Tech Corp',
    industry: 'Technology',
    website_url: 'https://testtech.com'
  });

  if (registerCompany.ok) {
    companyToken = registerCompany.data.data.session.access_token;
    log(`✅ Company account created: ${companyEmail}`, 'green');
  } else {
    log(`❌ Failed to create company: ${registerCompany.data.message || registerCompany.data.error?.message}`, 'red');
    return;
  }

  // Step 3: Create 5 test internships
  log('\nStep 3: Creating 5 test internships...', 'blue');
  
  for (let i = 1; i <= 5; i++) {
    const createInternship = await makeRequest('/internships', 'POST', {
      title: `Test Internship ${i}`,
      description: `This is test internship number ${i} for application limit testing`,
      location: 'Remote',
      type: 'remote',
      duration_weeks: 12,
      positions_available: 5,
      is_paid: true,
      stipend: 1000
    }, companyToken);

    if (createInternship.ok) {
      internshipIds.push(createInternship.data.data.id);
      log(`  ✅ Internship ${i} created`, 'green');
    } else {
      log(`  ❌ Failed to create internship ${i}`, 'red');
    }
  }

  if (internshipIds.length < 5) {
    log('⚠️  Not enough internships created. Need at least 5.', 'yellow');
    return;
  }

  // Step 4: Apply to internships and test the limit
  log('\n╔═══════════════════════════════════════════════════════════╗', 'cyan');
  log('║         Testing Application Limit Enforcement             ║', 'cyan');
  log('╚═══════════════════════════════════════════════════════════╝\n', 'cyan');

  let successfulApplications = 0;
  let rejectedAt = null;

  for (let i = 0; i < 5; i++) {
    log(`\nAttempt ${i + 1}: Applying to internship ${i + 1}...`, 'blue');
    
    const applyResult = await makeRequest('/applications', 'POST', {
      internship_id: internshipIds[i],
      cover_letter: `Test application ${i + 1} - Testing 4 application limit`,
      status: 'pending'
    }, studentToken);

    if (applyResult.ok) {
      successfulApplications++;
      log(`  ✅ Application ${successfulApplications}/4 created successfully`, 'green');
    } else if (applyResult.status === 409) {
      rejectedAt = i + 1;
      log(`  🎯 Application REJECTED with 409 Conflict!`, 'yellow');
      log(`  📋 Message: "${applyResult.data.message || applyResult.data.error?.message}"`, 'yellow');
      break;
    } else {
      log(`  ❌ Unexpected error: ${applyResult.data.message || applyResult.data.error?.message}`, 'red');
    }
  }

  // Step 5: Verify the results
  log('\n╔═══════════════════════════════════════════════════════════╗', 'cyan');
  log('║                    Test Results                           ║', 'cyan');
  log('╚═══════════════════════════════════════════════════════════╝\n', 'cyan');

  log(`Successful Applications: ${successfulApplications}`, 'blue');
  log(`Expected Limit: 4`, 'blue');
  log(`5th Application Status: ${rejectedAt === 5 ? 'Rejected ✅' : 'Not tested'}`, 'blue');

  if (successfulApplications === 4 && rejectedAt === 5) {
    log('\n✅ TEST PASSED: Application limit working correctly!', 'green');
    log('   - Allowed exactly 4 active applications', 'green');
    log('   - Rejected 5th application with 409 error', 'green');
  } else if (successfulApplications < 4) {
    log('\n⚠️  TEST INCOMPLETE: Only created ' + successfulApplications + ' applications', 'yellow');
  } else {
    log('\n❌ TEST FAILED: Limit not enforced correctly', 'red');
  }

  // Step 6: Test withdrawal and reapplication
  log('\n╔═══════════════════════════════════════════════════════════╗', 'cyan');
  log('║        Testing Withdrawal & Slot Liberation               ║', 'cyan');
  log('╚═══════════════════════════════════════════════════════════╝\n', 'cyan');

  // Get the applications
  const myApps = await makeRequest('/applications/my-applications', 'GET', null, studentToken);
  
  if (myApps.ok && myApps.data.data.length > 0) {
    const firstAppId = myApps.data.data[0].id;
    
    log('Step 6a: Withdrawing one application...', 'blue');
    const withdrawResult = await makeRequest(`/applications/${firstAppId}/withdraw`, 'PATCH', null, studentToken);
    
    if (withdrawResult.ok) {
      log('  ✅ Application withdrawn successfully', 'green');
      
      log('\nStep 6b: Attempting to create new application...', 'blue');
      const newAppResult = await makeRequest('/applications', 'POST', {
        internship_id: internshipIds[4], // Use the 5th internship
        cover_letter: 'New application after withdrawal',
        status: 'pending'
      }, studentToken);
      
      if (newAppResult.ok) {
        log('  ✅ New application created successfully after withdrawal!', 'green');
        log('  🎯 Slot liberation working correctly!', 'green');
      } else {
        log('  ❌ Failed to create new application: ' + newAppResult.data.message, 'red');
      }
    } else {
      log('  ❌ Failed to withdraw application', 'red');
    }
  }

  // Final statistics
  log('\n╔═══════════════════════════════════════════════════════════╗', 'cyan');
  log('║                  Final Statistics                         ║', 'cyan');
  log('╚═══════════════════════════════════════════════════════════╝\n', 'cyan');

  const stats = await makeRequest('/applications/stats', 'GET', null, studentToken);
  if (stats.ok) {
    log(`Total Applications: ${stats.data.data.total}`, 'blue');
    log(`Pending: ${stats.data.data.pending}`, 'blue');
    log(`Accepted: ${stats.data.data.accepted}`, 'blue');
    log(`Rejected: ${stats.data.data.rejected}`, 'blue');
  }

  log('\n✨ Test completed!\n', 'cyan');
}

// Run the test
runTest().catch(error => {
  log(`\n❌ Test failed with error: ${error.message}`, 'red');
  console.error(error);
  process.exit(1);
});
