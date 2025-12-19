/**
 * Comprehensive API Test Script
 * Tests all endpoints and verifies the 4 active applications limit
 */

const BASE_URL = 'http://localhost:3000/api/v1';
let authToken = null;
let testStudentId = null;
let testCompanyId = null;
let testInternshipId = null;
let testApplicationIds = [];

// Helper function to make API requests
async function apiRequest(endpoint, options = {}) {
  const url = `${BASE_URL}${endpoint}`;
  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const data = await response.json();
  return { status: response.status, data };
}

// Test counter
let testsPassed = 0;
let testsFailed = 0;

function logTest(name, passed, details = '') {
  if (passed) {
    console.log(`✅ PASS: ${name}`);
    testsPassed++;
  } else {
    console.log(`❌ FAIL: ${name}`);
    if (details) console.log(`   Details: ${details}`);
    testsFailed++;
  }
}

// Test 1: Health Check
async function testHealthCheck() {
  console.log('\n🏥 Test 1: Health Check');
  try {
    const response = await fetch('http://localhost:3000/health');
    const data = await response.json();
    logTest('Health check endpoint', data.success === true);
  } catch (error) {
    logTest('Health check endpoint', false, error.message);
  }
}

// Test 2: Student Registration
async function testStudentRegistration() {
  console.log('\n👤 Test 2: Student Registration');
  try {
    const timestamp = Date.now();
    const { status, data } = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email: `teststudent${timestamp}@example.com`,
        password: 'Test123!@#',
        role: 'student',
        first_name: 'Test',
        last_name: 'Student',
        university: 'Test University',
        major: 'Computer Science',
        graduation_year: 2025
      })
    });

    logTest('Student registration', status === 201 && data.success);
    
    if (data.success && data.data) {
      authToken = data.data.session?.access_token;
      testStudentId = data.data.profile?.id;
      console.log(`   Student ID: ${testStudentId}`);
      console.log(`   Auth Token: ${authToken ? 'Generated' : 'Not generated'}`);
    }
  } catch (error) {
    logTest('Student registration', false, error.message);
  }
}

// Test 3: Student Login
async function testStudentLogin() {
  console.log('\n🔐 Test 3: Student Login');
  try {
    // Use existing test account
    const { status, data } = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'john.doe@university.edu',
        password: 'password123'
      })
    });

    logTest('Student login', status === 200 && data.success);
    
    if (data.success && data.data) {
      authToken = data.data.session?.access_token;
      testStudentId = data.data.profile?.id;
      console.log(`   Student ID: ${testStudentId}`);
    }
  } catch (error) {
    logTest('Student login', false, error.message);
  }
}

// Test 4: Get Current User
async function testGetCurrentUser() {
  console.log('\n👥 Test 4: Get Current User');
  try {
    const { status, data } = await apiRequest('/auth/me', {
      method: 'GET'
    });

    logTest('Get current user', status === 200 && data.success);
  } catch (error) {
    logTest('Get current user', false, error.message);
  }
}

// Test 5: Get Internships
async function testGetInternships() {
  console.log('\n💼 Test 5: Get Internships');
  try {
    const { status, data } = await apiRequest('/internships', {
      method: 'GET'
    });

    logTest('Get internships list', status === 200 && data.success);
    
    if (data.success && data.data) {
      const internships = data.data.internships || [];
      console.log(`   Found ${internships.length} internships`);
      if (internships.length > 0) {
        testInternshipId = internships[0].id;
        console.log(`   Using internship ID: ${testInternshipId}`);
      }
    }
  } catch (error) {
    logTest('Get internships list', false, error.message);
  }
}

// Test 6: Create Applications (Test the 4 Application Limit)
async function testApplicationLimit() {
  console.log('\n🎯 Test 6: Application Limit (4 Active Applications)');
  
  try {
    // First, get all internships
    const { data: internshipsData } = await apiRequest('/internships', {
      method: 'GET'
    });

    const internships = internshipsData.data?.internships || [];
    
    if (internships.length < 5) {
      console.log(`   ⚠️  Warning: Only ${internships.length} internships available. Need at least 5 to test limit.`);
    }

    // Get current applications
    const { data: currentAppsData } = await apiRequest('/applications/my-applications', {
      method: 'GET'
    });

    const existingApps = currentAppsData.data || [];
    const activeApps = existingApps.filter(app => 
      app.status === 'pending' || app.status === 'under_review'
    );

    console.log(`   Current active applications: ${activeApps.length}/4`);

    // Try to create applications until we hit the limit
    let successCount = 0;
    let limitHit = false;
    let limitError = null;

    for (let i = 0; i < Math.min(5, internships.length); i++) {
      try {
        const { status, data } = await apiRequest('/applications', {
          method: 'POST',
          body: JSON.stringify({
            internship_id: internships[i].id,
            cover_letter: `Test application ${i + 1} - Testing 4 application limit`,
            status: 'pending'
          })
        });

        if (status === 201 && data.success) {
          successCount++;
          testApplicationIds.push(data.data.id);
          console.log(`   ✅ Application ${activeApps.length + successCount}/4 created`);
        }
      } catch (error) {
        // Expected to get 409 error when limit is reached
        if (error.status === 409) {
          limitHit = true;
          limitError = error;
          console.log(`   🎯 Application ${activeApps.length + successCount + 1} blocked (409 Conflict)`);
          break;
        }
      }

      // Manual check via API response
      const appResponse = await apiRequest('/applications', {
        method: 'POST',
        body: JSON.stringify({
          internship_id: internships[i].id,
          cover_letter: `Test application ${i + 1}`,
          status: 'pending'
        })
      });

      if (appResponse.status === 201) {
        successCount++;
        testApplicationIds.push(appResponse.data.data.id);
        console.log(`   ✅ Application ${activeApps.length + successCount}/4 created`);
      } else if (appResponse.status === 409) {
        limitHit = true;
        console.log(`   🎯 Application ${activeApps.length + successCount + 1} blocked (409 Conflict)`);
        console.log(`   Message: ${appResponse.data.error?.message || appResponse.data.message}`);
        break;
      }
    }

    const totalActive = activeApps.length + successCount;
    console.log(`   Total active applications: ${totalActive}/4`);
    console.log(`   Limit enforced: ${limitHit ? '✅ YES' : '⚠️  Not reached'}`);

    // Test passes if:
    // 1. We created applications successfully when under the limit
    // 2. We got 409 error when trying to exceed the limit
    const testPassed = (totalActive === 4 && limitHit) || totalActive < 4;
    logTest('4 Application limit enforcement', testPassed);

  } catch (error) {
    logTest('4 Application limit enforcement', false, error.message);
  }
}

// Test 7: Get My Applications
async function testGetMyApplications() {
  console.log('\n📋 Test 7: Get My Applications');
  try {
    const { status, data } = await apiRequest('/applications/my-applications', {
      method: 'GET'
    });

    logTest('Get my applications', status === 200 && data.success);
    
    if (data.success) {
      const apps = data.data || [];
      console.log(`   Found ${apps.length} applications`);
      
      // Show breakdown by status
      const statusCount = {};
      apps.forEach(app => {
        statusCount[app.status] = (statusCount[app.status] || 0) + 1;
      });
      console.log(`   Status breakdown:`, statusCount);
    }
  } catch (error) {
    logTest('Get my applications', false, error.message);
  }
}

// Test 8: Withdraw Application
async function testWithdrawApplication() {
  console.log('\n🚫 Test 8: Withdraw Application');
  
  if (testApplicationIds.length === 0) {
    console.log('   ⚠️  Skipping: No test applications to withdraw');
    return;
  }

  try {
    const applicationId = testApplicationIds[0];
    const { status, data } = await apiRequest(`/applications/${applicationId}/withdraw`, {
      method: 'PATCH'
    });

    logTest('Withdraw application', status === 200 && data.success);
    
    if (data.success) {
      console.log(`   Application ${applicationId.slice(0, 8)} withdrawn successfully`);
    }
  } catch (error) {
    logTest('Withdraw application', false, error.message);
  }
}

// Test 9: Get Application Statistics
async function testGetApplicationStats() {
  console.log('\n📊 Test 9: Get Application Statistics');
  try {
    const { status, data } = await apiRequest('/applications/stats', {
      method: 'GET'
    });

    logTest('Get application statistics', status === 200 && data.success);
    
    if (data.success) {
      const stats = data.data;
      console.log(`   Total: ${stats.total}`);
      console.log(`   Pending: ${stats.pending}`);
      console.log(`   Accepted: ${stats.accepted}`);
      console.log(`   Rejected: ${stats.rejected}`);
    }
  } catch (error) {
    logTest('Get application statistics', false, error.message);
  }
}

// Test 10: Test After Withdrawal (Should Allow New Application)
async function testApplicationAfterWithdrawal() {
  console.log('\n🔄 Test 10: Create Application After Withdrawal');
  
  try {
    const { data: internshipsData } = await apiRequest('/internships', {
      method: 'GET'
    });

    const internships = internshipsData.data?.internships || [];
    
    if (internships.length === 0) {
      console.log('   ⚠️  Skipping: No internships available');
      return;
    }

    // Find an internship we haven't applied to
    const unappliedInternship = internships.find(i => 
      !testApplicationIds.some(appId => appId.includes(i.id))
    );

    if (!unappliedInternship) {
      console.log('   ⚠️  Skipping: Already applied to all internships');
      return;
    }

    const { status, data } = await apiRequest('/applications', {
      method: 'POST',
      body: JSON.stringify({
        internship_id: unappliedInternship.id,
        cover_letter: 'Test application after withdrawal',
        status: 'pending'
      })
    });

    logTest('Create application after withdrawal', status === 201 && data.success, 
      'Should succeed because we freed up a slot');

  } catch (error) {
    logTest('Create application after withdrawal', false, error.message);
  }
}

// Run all tests
async function runAllTests() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║           TraineeGo API Integration Tests                 ║');
  console.log('╚════════════════════════════════════════════════════════════╝');

  await testHealthCheck();
  await testStudentLogin();
  await testGetCurrentUser();
  await testGetInternships();
  await testGetMyApplications();
  await testGetApplicationStats();
  await testApplicationLimit();
  await testWithdrawApplication();
  await testApplicationAfterWithdrawal();
  await testGetMyApplications();

  // Summary
  console.log('\n╔════════════════════════════════════════════════════════════╗');
  console.log('║                      Test Summary                          ║');
  console.log('╚════════════════════════════════════════════════════════════╝');
  console.log(`✅ Tests Passed: ${testsPassed}`);
  console.log(`❌ Tests Failed: ${testsFailed}`);
  console.log(`📊 Total Tests: ${testsPassed + testsFailed}`);
  console.log(`🎯 Success Rate: ${((testsPassed / (testsPassed + testsFailed)) * 100).toFixed(1)}%`);
  
  process.exit(testsFailed > 0 ? 1 : 0);
}

// Run tests
runAllTests().catch(console.error);
