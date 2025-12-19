# 📚 TraineeGo - Complete Code Understanding Guide

## 🎯 Project Overview

**TraineeGo** is a full-stack internship management platform that connects students with companies. The application consists of:

- **Frontend**: Interactive HTML pages using Tailwind CSS
- **Backend**: Node.js/Express REST API
- **Database**: PostgreSQL (via Supabase)
- **Authentication**: JWT-based custom auth (no Supabase Auth)

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         FRONTEND                             │
│  (HTML + Tailwind CSS + Vanilla JavaScript)                 │
│                                                              │
│  • Student Portal (13 pages)                                │
│  • Company Portal (11 pages)                                │
│  • Shared Screens (3 pages)                                 │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   │ HTTP/JSON (api-config.js)
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                      BACKEND API                             │
│              (Node.js + Express)                             │
│                                                              │
│  Routes → Controllers → Services → Database                 │
│                                                              │
│  • Authentication (JWT)                                      │
│  • CRUD Operations                                           │
│  • Business Logic                                            │
│  • Cron Jobs (Auto-rejection)                               │
└──────────────────┬──────────────────────────────────────────┘
                   │
                   │ Supabase Client
                   ▼
┌─────────────────────────────────────────────────────────────┐
│                   DATABASE (PostgreSQL)                      │
│                      via Supabase                            │
│                                                              │
│  • 15+ Tables                                                │
│  • Row Level Security (RLS)                                  │
│  • Triggers & Constraints                                    │
│  • Business Rules Enforcement                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 📂 Project Structure

```
TEST ٤/
├── 📄 index.html                    # Main navigation hub
│
├── 📁 Students/                     # Student Portal (13 files)
│   ├── Student Landing Page.html
│   ├── Student Login.html
│   ├── Student Registration.html   # 3-step wizard
│   ├── Student Dashboard.html
│   ├── Browes Internships.html
│   ├── Internship Details.html
│   ├── Apply to Internship.html
│   ├── My Applications Page.html
│   ├── Student Profile.html
│   └── ...
│
├── 📁 Company/                      # Company Portal (11 files)
│   ├── Company Login.html
│   ├── Company Registrations.html  # 3-step wizard
│   ├── Company Dashboard.html
│   ├── Create Internship.html
│   ├── Edit Internship.html
│   ├── My Internships Pages.html
│   ├── Applications Management.html
│   ├── Company Applicant Review.html
│   ├── Company Profile Page.html
│   └── ...
│
├── 📁 Shared Screens/               # Shared Pages (3 files)
│   ├── Forgot Password Page.html
│   ├── Reset Password Page.html
│   └── 404 Not Found Page.html
│
├── 📄 api-config.js                 # Frontend API client & helpers
│
├── 📁 backend/                      # Backend API
│   ├── 📄 package.json
│   ├── 📄 .env                      # Environment variables
│   │
│   └── 📁 src/
│       ├── 📄 server.js             # Main app entry point
│       │
│       ├── 📁 config/               # Configuration
│       │   ├── database.js
│       │   └── supabase.js          # Supabase clients
│       │
│       ├── 📁 routes/               # API Routes
│       │   ├── auth.routes.js
│       │   ├── internship.routes.js
│       │   ├── application.routes.js
│       │   ├── company.routes.js
│       │   └── student.routes.js
│       │
│       ├── 📁 controllers/          # Request handlers
│       │   ├── auth.controller.js
│       │   ├── internship.controller.js
│       │   ├── application.controller.js
│       │   ├── company.controller.js
│       │   └── student.controller.js
│       │
│       ├── 📁 services/             # Business logic
│       │   ├── auth.service.js
│       │   ├── internship.service.js
│       │   └── application.service.js
│       │
│       ├── 📁 middleware/           # Express middleware
│       │   ├── auth.middleware.js   # JWT verification
│       │   ├── roleAuth.middleware.js
│       │   └── validation.middleware.js
│       │
│       ├── 📁 cron/                 # Scheduled jobs
│       │   └── index.js             # Auto-reject old apps
│       │
│       ├── 📁 utils/                # Utilities
│       │   ├── responses.js
│       │   └── applicationAge.js
│       │
│       └── 📁 db/                   # Database
│           ├── 📁 migrations/       # Schema definitions
│           │   ├── 001_initial_schema.sql
│           │   └── 008_add_resume_filename.sql
│           └── 📁 seeds/            # Test data
│               └── 001_seed_data.sql
│
└── 📄 README.md                     # Documentation
```

---

## 🗄️ Database Schema

### **Core Tables**

#### **1. `users`** - Base authentication table
- **Primary Key**: `id` (UUID)
- **Fields**: `email`, `password_hash`, `role`, `is_active`, `email_verified`, `last_login`
- **Roles**: `student` | `company` | `admin`
- **Note**: Custom password storage (no Supabase Auth)

#### **2. `students`** - Student profiles
- **Primary Key**: `id` (UUID)
- **Foreign Key**: `user_id` → `users.id` (CASCADE DELETE)
- **Fields**: `first_name`, `last_name`, `university`, `major`, `graduation_year`, `gpa`, `bio`, `resume_url`, `linkedin_url`, `github_url`, `portfolio_url`

#### **3. `companies`** - Company profiles
- **Primary Key**: `id` (UUID)
- **Foreign Key**: `user_id` → `users.id` (CASCADE DELETE)
- **Fields**: `company_name`, `industry`, `company_size`, `website_url`, `logo_url`, `description`, `contact_person_name`, `is_verified`

#### **4. `internships`** - Job postings
- **Primary Key**: `id` (UUID)
- **Foreign Key**: `company_id` → `companies.id` (CASCADE DELETE)
- **Fields**: `title`, `description`, `requirements`, `responsibilities`, `location`, `internship_type` (remote/on-site/hybrid), `duration_months`, `stipend_amount`, `application_deadline`, `start_date`, `is_active`, `positions_available`, `positions_filled`, `views_count`

#### **5. `applications`** - Student applications
- **Primary Key**: `id` (UUID)
- **Foreign Keys**: 
  - `student_id` → `students.id` (CASCADE DELETE)
  - `internship_id` → `internships.id` (CASCADE DELETE)
- **Status**: `pending` | `under_review` | `accepted` | `rejected` | `auto_rejected` | `withdrawn`
- **Fields**: `cover_letter`, `resume_url`, `applied_at`, `reviewed_at`, `reviewed_by`, `rejection_reason`
- **Constraint**: `UNIQUE(student_id, internship_id)` - Can't apply twice

---

### **Supporting Tables**

- **`skills`** - Master skill list
- **`student_skills`** - Many-to-many: Students ↔ Skills
- **`internship_skills`** - Many-to-many: Internships ↔ Skills
- **`education_history`** - Student education records
- **`work_experience`** - Student work history
- **`saved_internships`** - Bookmarked internships
- **`notifications`** - In-app notifications
- **`messages`** - Direct messaging between users
- **`application_status_history`** - Audit trail for status changes
- **`system_logs`** - System activity logs

---

## 🔐 Authentication System

### **Flow**

1. **Registration** (`POST /api/v1/auth/register`)
   - User submits email, password, role, and profile data
   - Backend hashes password with bcrypt (10 salt rounds)
   - Creates record in `users` table
   - Creates profile in `students` or `companies` table
   - Returns JWT token (7-day expiry)

2. **Login** (`POST /api/v1/auth/login`)
   - User submits email and password
   - Backend verifies password with bcrypt
   - Updates `last_login` timestamp
   - Returns JWT token + user profile

3. **Protected Routes**
   - Client sends token in `Authorization: Bearer <token>` header
   - Middleware (`auth.middleware.js`) verifies JWT
   - Extracts `userId`, `email`, `role` from token
   - Attaches to `req.user`

4. **Role-Based Access**
   - `roleAuth.middleware.js` checks user role
   - Example: Only companies can create internships
   - Example: Only students can apply to internships

---

## 🚀 Backend API Structure

### **Server Setup** (`server.js`)

```javascript
Express App
├── Middleware
│   ├── helmet (security headers)
│   ├── cors (allow all origins for file://)
│   ├── express.json (parse JSON bodies)
│   └── Request logging
│
├── Routes
│   ├── /api/v1/auth          → Authentication
│   ├── /api/v1/internships   → Internships CRUD
│   ├── /api/v1/applications  → Applications CRUD
│   ├── /api/v1/companies     → Company profiles
│   └── /api/v1/students      → Student profiles
│
├── Error Handlers
│   ├── 404 handler
│   └── Global error handler
│
└── Cron Jobs
    ├── Auto-reject (midnight daily)
    └── Warning notifications (9 AM daily)
```

---

### **Route → Controller → Service Pattern**

**Example: Creating an Application**

```
1. Route (application.routes.js)
   POST /api/v1/applications
   ├── authenticate middleware (verify JWT)
   ├── requireRole('student') middleware
   └── applicationController.createApplication

2. Controller (application.controller.js)
   ├── Extract data from req.body
   ├── Get studentId from req.user
   └── Call applicationService.createApplication()

3. Service (application.service.js)
   ├── Check business rules (max 4 active apps)
   ├── Validate internship is available
   ├── Insert into database
   ├── Create notification for company
   └── Return enriched application data
```

---

## 📋 Key Business Rules

### **1. Maximum 4 Active Applications Per Student**

**Definition:**
- **Active** = `status IN ('pending', 'under_review')`
- **Completed** = `status IN ('accepted', 'rejected', 'auto_rejected', 'withdrawn')`

**Enforcement:**
- **Service Layer** (`application.service.js:12-26`)
  ```javascript
  const activeApps = await supabaseAdmin
    .from('applications')
    .select('id')
    .eq('student_id', studentId)
    .in('status', ['pending', 'under_review']);
  
  if (activeApps.length >= 4) {
    throw new Error('Maximum 4 active applications');
  }
  ```

- **Database Layer** (Trigger: `check_max_active_applications`)
  - Enforced on INSERT and UPDATE operations
  - Raises exception if limit would be exceeded
  - Located in `001_initial_schema.sql:396-447`

**Why Both?**
- Service layer: Returns user-friendly error (HTTP 409)
- Database layer: Final safeguard against race conditions

---

### **2. Auto-Rejection After 14 Days**

**Rule:** Applications with status `pending` are automatically rejected after 14 days.

**Implementation:**

1. **Cron Job** (`cron/index.js`)
   - Runs daily at midnight (`0 0 * * *`)
   - Calls `applicationService.autoRejectOldApplications()`

2. **Service Method** (`application.service.js:236-271`)
   ```javascript
   const fourteenDaysAgo = new Date();
   fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);
   
   const oldApps = await supabaseAdmin
     .from('applications')
     .select('*')
     .eq('status', 'pending')
     .lt('applied_at', fourteenDaysAgo.toISOString());
   
   // Update status to 'auto_rejected' and notify student
   ```

3. **Warning Notifications** (Days 10 & 12)
   - Companies receive warnings before auto-rejection
   - Sent at 9 AM daily (`0 9 * * *`)

---

### **3. Unique Application Per Internship**

**Constraint:** `UNIQUE(student_id, internship_id)`

A student can only apply once to the same internship. Attempting to apply again will result in a database error.

---

### **4. Position Tracking**

- `positions_available`: Total slots
- `positions_filled`: Accepted applicants
- Applications blocked when `positions_filled >= positions_available`

---

## 🎨 Frontend Architecture

### **Technology Stack**

- **HTML5**: Semantic markup
- **Tailwind CSS**: Utility-first styling (CDN)
- **Vanilla JavaScript**: No frameworks
- **Google Fonts**: Inter & Poppins
- **Material Icons**: Icon library

---

### **API Client** (`api-config.js`)

**Class: `APIClient`**

```javascript
const api = new APIClient();

// Authentication
await api.login(email, password);
await api.registerStudent(data);
await api.registerCompany(data);
await api.logout();

// Internships
await api.getInternships(filters);
await api.getInternshipById(id);
await api.createInternship(data);      // Company only
await api.updateInternship(id, data);  // Company only
await api.getMyInternships();          // Company only

// Applications
await api.createApplication(data);     // Student only
await api.getMyApplications(filters);  // Student only
await api.getInternshipApplications(internshipId); // Company only
await api.updateApplicationStatus(id, status, rejectionReason);
await api.withdrawApplication(id);     // Student only

// Helper Methods
api.isAuthenticated();
api.getUser();
api.setToken(token);
api.removeToken();
```

**Features:**
- Automatic JWT token management (localStorage)
- User data persistence
- Centralized error handling
- HTTP methods: GET, POST, PATCH, DELETE

---

### **Page Structure**

Each HTML page follows this pattern:

```html
<!DOCTYPE html>
<html>
<head>
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Google Fonts -->
  <link href="..." rel="stylesheet">
  <!-- Tailwind Config -->
  <script>
    tailwind.config = {
      theme: {
        extend: {
          colors: { "primary": "#ff6a00" }
        }
      }
    }
  </script>
</head>
<body>
  <!-- Header/Navigation -->
  <!-- Main Content -->
  <!-- Footer -->
  
  <!-- API Client -->
  <script src="../api-config.js"></script>
  <!-- Page-specific JavaScript -->
  <script>
    // Check auth
    if (!api.isAuthenticated()) {
      window.location.href = '/Students/Student Login.html';
    }
    
    // Fetch data
    async function loadData() {
      const data = await api.getInternships();
      renderInternships(data);
    }
  </script>
</body>
</html>
```

---

## 🔄 User Flows

### **Student Journey**

1. **Landing** → Sign Up → Dashboard
2. **Browse Internships** → View Details → Apply
3. **My Applications** → Track Status
4. **Profile** → Edit Info → Save

### **Company Journey**

1. **Login** → Dashboard
2. **Create Internship** → Publish
3. **Manage Internships** → Edit/Archive
4. **Review Applications** → Accept/Reject

---

## 🛠️ Key Files Deep Dive

### **1. `backend/src/server.js`**
- Express app setup
- Middleware configuration
- Route mounting
- Error handling
- Cron job initialization
- Server startup

### **2. `backend/src/services/auth.service.js`**
- `register()`: Create user + profile, return JWT
- `login()`: Verify password, return JWT + profile
- `resetPasswordWithToken()`: Password recovery
- `generateToken()`: JWT creation (7-day expiry)

### **3. `backend/src/services/application.service.js`**
- `createApplication()`: Enforce business rules, create app
- `updateApplicationStatus()`: Change status, notify student
- `autoRejectOldApplications()`: Cron job logic
- `sendWarningNotifications()`: Alert companies
- `enrichApplicationWithAge()`: Calculate application age

### **4. `backend/src/config/supabase.js`**
- `supabase`: Client for auth operations (anon key)
- `supabaseAdmin`: Client for privileged ops (service role key, bypasses RLS)

### **5. `api-config.js`**
- `APIClient`: Frontend HTTP client
- Token management (localStorage)
- Error handling with redirects
- Helper functions: `requireAuth()`, `requireRole()`

### **6. `backend/src/db/migrations/001_initial_schema.sql`**
- Complete database schema
- All tables, indexes, triggers
- Row Level Security (RLS) policies
- Business rule triggers

---

## 📊 Database Triggers

### **1. `update_updated_at_column()`**
- Automatically updates `updated_at` timestamp on row update
- Applied to: `users`, `students`, `companies`, `internships`, `applications`, etc.

### **2. `track_application_status_change()`**
- Logs all status changes to `application_status_history`
- Captures: old status, new status, changed by, timestamp

### **3. `check_max_active_applications()`**
- Enforces max 4 active applications rule
- Runs on INSERT and UPDATE of `applications` table
- Raises exception if limit exceeded

---

## 🔒 Security Features

1. **Password Hashing**: bcrypt with 10 salt rounds
2. **JWT Tokens**: 7-day expiry, signed with secret
3. **Row Level Security (RLS)**: Database-level access control
4. **CORS**: Configured to allow file:// for local dev
5. **Helmet**: Security headers
6. **Input Validation**: express-validator middleware
7. **SQL Injection Protection**: Supabase parameterized queries

---

## 🎯 API Endpoints Summary

### **Authentication** (`/api/v1/auth`)
- `POST /register` - Register student or company
- `POST /login` - Login and get JWT
- `POST /logout` - Logout (client-side token removal)
- `POST /forgot-password` - Request password reset
- `POST /reset-password` - Reset password with token

### **Internships** (`/api/v1/internships`)
- `GET /` - List all internships (with filters)
- `GET /:id` - Get internship details
- `POST /` - Create internship [Company only]
- `PATCH /:id` - Update internship [Company only]
- `DELETE /:id` - Delete internship [Company only]
- `GET /my-internships` - Company's internships [Company only]
- `GET /stats` - Internship statistics [Company only]

### **Applications** (`/api/v1/applications`)
- `GET /` - List applications
- `GET /:id` - Get application details
- `POST /` - Create application [Student only]
- `GET /my-applications` - Student's applications [Student only]
- `GET /internship/:id` - Applications for internship [Company only]
- `PATCH /:id/status` - Update status [Company only]
- `PATCH /:id/withdraw` - Withdraw application [Student only]
- `GET /stats` - Application statistics

### **Students** (`/api/v1/students`)
- `GET /profile` - Get student profile
- `PATCH /profile` - Update student profile
- `GET /:id` - Get student by ID (public)

### **Companies** (`/api/v1/companies`)
- `GET /profile` - Get company profile
- `PATCH /profile` - Update company profile
- `GET /:id` - Get company by ID (public)

---

## 🎨 Design System

### **Colors**
- **Primary**: `#ff6a00` (TraineeGo Orange)
- **Background Light**: `#F9FAFB`
- **Background Dark**: `#111827`
- **Text Primary**: `#1F2937`
- **Borders**: `#E5E7EB`

### **Typography**
- **Headings**: Poppins (600, 700)
- **Body**: Inter (400, 500, 600, 700)

### **Components**
- Rounded corners: 8px - 16px radius
- Soft shadows for elevation
- 200ms transitions
- Material Icons

---

## 🧪 Testing the Application

### **1. Start Backend**
```bash
cd backend
npm install
npm start
# Server runs on http://localhost:3000
```

### **2. Open Frontend**
```bash
# Option 1: Main hub
open index.html

# Option 2: Student portal
open Students/Student\ Landing\ Page.html

# Option 3: Company portal
open Company/Company\ Login.html
```

### **3. Test User Flows**

**Student Registration:**
1. Go to Student Registration
2. Fill Step 1: Email & Password
3. Fill Step 2: Personal Info
4. Fill Step 3: Academic Info
5. Submit → Auto-login → Dashboard

**Apply to Internship:**
1. Browse Internships
2. Click "View Details"
3. Fill application form
4. Submit → See success modal
5. Check "My Applications"

**Company Create Internship:**
1. Login as company
2. Dashboard → "Post New Internship"
3. Fill internship details
4. Submit → Auto-redirect to "My Internships"

---

## 🐛 Common Issues & Solutions

### **Issue: CORS Error**
**Solution:** Backend has `cors({ origin: true })` to allow file:// URLs

### **Issue: 401 Unauthorized**
**Solution:** Check if token exists in localStorage and is valid

### **Issue: 409 Max Applications**
**Solution:** Student has 4 active applications. Withdraw one first.

### **Issue: Database Connection Failed**
**Solution:** Check `.env` file has correct Supabase credentials

### **Issue: Trigger Error on Application**
**Solution:** Database trigger is enforcing the max 4 rule. Check active count.

---

## 📊 Database Relationships Diagram

```
users (1) ──── (1) students
  │               │
  │               ├── (M) applications
  │               ├── (M) student_skills
  │               ├── (M) education_history
  │               ├── (M) work_experience
  │               └── (M) saved_internships
  │
  └── (1) companies
          │
          └── (M) internships
                  │
                  ├── (M) applications
                  └── (M) internship_skills

skills (M) ──── (M) students (via student_skills)
skills (M) ──── (M) internships (via internship_skills)
```

---

## 🎓 Code Patterns & Best Practices

### **1. Async/Await**
All database operations use async/await for clean error handling.

### **2. Try/Catch Blocks**
Services wrap operations in try/catch to handle errors gracefully.

### **3. Controller Thin, Service Fat**
- Controllers: Extract data, call service, send response
- Services: Business logic, database operations, validation

### **4. Centralized Error Handling**
Express global error handler catches all errors and formats responses.

### **5. Environment Variables**
Sensitive data (API keys, secrets) stored in `.env`

### **6. Database Transactions**
Critical operations (like user creation + profile) could use transactions (not implemented yet).

### **7. Logging**
Console logs for debugging, ready for production logger (Winston, Pino).

---

## 🚀 Future Enhancements

1. **Real-time Notifications** (WebSockets or Supabase Realtime)
2. **File Upload** (Resume, logo via Supabase Storage)
3. **Email Notifications** (SendGrid, AWS SES)
4. **Advanced Search** (Full-text search, filters)
5. **Messaging System** (In-app chat)
6. **Analytics Dashboard** (Charts, graphs)
7. **Unit Tests** (Jest, Mocha)
8. **API Documentation** (Swagger/OpenAPI)
9. **Rate Limiting** (express-rate-limit)
10. **Redis Caching** (Speed up queries)

---

## 📝 Summary

- **Purpose**: Internship platform connecting students and companies
- **Tech**: Node.js, Express, PostgreSQL (Supabase), HTML, Tailwind CSS
- **Auth**: Custom JWT-based authentication
- **Key Rules**: 
  - Max 4 active applications per student
  - Auto-reject after 14 days
  - Unique application constraint
- **Architecture**: RESTful API with Route → Controller → Service pattern
- **Database**: 15+ tables with triggers, RLS, and business rules
- **Frontend**: 27 interactive HTML pages with API integration

---

## 📞 Need Help?

Refer to:
- `README.md` - Project overview and setup
- `INTEGRATION_GUIDE.md` - API integration guide
- `HANDOFF_DOCUMENT.md` - Deployment and handoff
- `backend/src/db/migrations/001_initial_schema.sql` - Complete database schema

---

**Happy Coding! 🚀**
