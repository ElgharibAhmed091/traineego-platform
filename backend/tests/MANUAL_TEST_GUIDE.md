# Manual API Testing Guide

## Backend Server is Running ✅
Server is running on: http://localhost:3000

## Quick API Tests

### 1. Health Check
```bash
curl http://localhost:3000/health
```
Expected: `{"success":true,"message":"Server is running"}`

### 2. Register a Student
```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser001@example.com",
    "password": "Password123",
    "role": "student",
    "first_name": "John",
    "last_name": "Doe",
    "university": "MIT",
    "major": "Computer Science",
    "graduation_year": 2025
  }'
```

### 3. Login
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "testuser001@example.com",
    "password": "Password123"
  }'
```
Save the `access_token` from the response.

### 4. Get Internships
```bash
curl http://localhost:3000/api/v1/internships
```

### 5. Test Application Limit

After logging in, use the token to create applications. Replace `YOUR_TOKEN` with actual token:

```bash
# Application 1
curl -X POST http://localhost:3000/api/v1/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "internship_id": "INTERNSHIP_ID_HERE",
    "cover_letter": "Test application 1"
  }'

# Repeat for applications 2, 3, 4
# The 5th application should return 409 Conflict error
```

## Frontend Testing

Open the test page in your browser:
```bash
open test-api.html
```

Or navigate to: `file:///Users/bkr/Desktop/TEST/test-api.html`

## Testing the 4 Application Limit

1. Register/Login as a student
2. Apply to 4 different internships
3. Try to apply to a 5th internship - should get error: "You have reached the maximum of 4 active applications"
4. Withdraw one application
5. You should now be able to apply to another internship

## API Endpoints Summary

### Authentication
- POST `/api/v1/auth/register` - Register new user
- POST `/api/v1/auth/login` - Login
- POST `/api/v1/auth/logout` - Logout
- GET `/api/v1/auth/me` - Get current user

### Internships
- GET `/api/v1/internships` - List all internships
- GET `/api/v1/internships/:id` - Get internship details
- POST `/api/v1/internships` - Create internship (Company only)
- PATCH `/api/v1/internships/:id` - Update internship (Company only)
- DELETE `/api/v1/internships/:id` - Delete internship (Company only)

### Applications
- POST `/api/v1/applications` - Create application (Student only)
- GET `/api/v1/applications/my-applications` - Get my applications
- GET `/api/v1/applications/:id` - Get application details
- PATCH `/api/v1/applications/:id/status` - Update application status (Company only)
- PATCH `/api/v1/applications/:id/withdraw` - Withdraw application (Student only)
- GET `/api/v1/applications/stats` - Get application statistics

## Expected Behavior

✅ Students can create up to 4 active applications
❌ 5th application should be rejected with 409 status code
✅ After withdrawal, student can create a new application
✅ Accepted/rejected applications don't count toward the limit (only pending/under_review)
