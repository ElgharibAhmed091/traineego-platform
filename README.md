# 🚀 TraineeGo - Interactive Prototype

## 📋 Project Overview

**TraineeGo** is a complete, fully interactive prototype for an internship platform connecting students with companies. This prototype features two distinct user portals with seamless navigation flows, interactive elements, and presentation-ready design.

---

## 🎯 Features Implemented

### ✅ Complete Navigation System
- **Student Portal**: 8 fully linked pages with complete user journey
- **Company Portal**: 6 fully linked pages for internship management
- **Shared Screens**: Authentication and error pages
- **Interactive Hub**: Central navigation index for easy access

### ✅ Interactive Elements
- ✓ Hover states on all buttons, cards, and links
- ✓ Focus states on form inputs
- ✓ Application submission modal with success animation
- ✓ Clickable breadcrumbs navigation
- ✓ Smooth page transitions
- ✓ Card hover effects with shadow animations
- ✓ Tab-based filtering (My Applications)
- ✓ Pagination controls
- ✓ Profile avatar navigation

### ✅ Realistic User Flows
- ✓ Student application workflow (Browse → View → Apply → Track)
- ✓ Company internship management (Create → Manage → Review)
- ✓ Authentication flows (Login → Registration → Password Reset)
- ✓ Dashboard analytics and activity feeds

---

## 📂 Project Structure

```
TraineeGo/
├── index.html                          # Main navigation hub
├── Students/
│   ├── Student Landing Page.html       # Public homepage
│   ├── Student Login.html              # Student authentication
│   ├── Student Registration.html       # Account creation
│   ├── Student Dashboard.html          # Student home with stats
│   ├── Browes Internships.html         # Browse/search internships
│   ├── Apply to Internship.html        # Application form
│   ├── My Applications Page.html       # Track applications
│   └── Student Profile.html            # Profile management
├── Company/
│   ├── Company Login.html              # Company authentication
│   ├── Company Registrations.html      # Company signup
│   ├── Company Dashboard.html          # Company home with metrics
│   ├── Create Internship.html          # Post new internship
│   ├── My Internships Pages.html       # Manage postings
│   ├── Applications Management.html    # Review applicants
│   └── Company Profile Page.html       # Company profile
└── Shared Screens/
    ├── Forgot Password Page.html       # Password recovery
    ├── Reset Password Page.html        # Password reset
    └── 404 Not Found Page.html         # Error page
```

---

## 🎨 Design System

### Colors
- **Primary**: `#ff6a00` (TraineeGo Orange)
- **Background Light**: `#F9FAFB`
- **Background Dark**: `#111827`
- **Text Primary**: `#1F2937`
- **Borders**: `#E5E7EB`

### Typography
- **Headings**: Poppins (600, 700)
- **Body**: Inter (400, 500, 600, 700)

### Components
- Rounded corners with 8px-16px radius
- Soft shadows for elevation
- Smooth 200ms transitions
- Material Icons for consistency

---

## 🔄 User Flows

### **Student Journey**

#### 1️⃣ Discovery & Registration
```
Landing Page → Sign Up → Student Dashboard
```

#### 2️⃣ Finding Internships
```
Dashboard → Browse Internships → Internship Details → Apply
```

#### 3️⃣ Application Tracking
```
Apply → Confirmation Modal → My Applications → Track Status
```

#### 4️⃣ Profile Management
```
Dashboard → Profile → Edit Information → Save
```

---

### **Company Journey**

#### 1️⃣ Company Setup
```
Company Login → Company Dashboard
```

#### 2️⃣ Posting Internships
```
Dashboard → Create Internship → Form Completion → Publish
```

#### 3️⃣ Managing Applications
```
Dashboard → Applications Management → Review Candidate → Take Action
```

#### 4️⃣ Internship Management
```
Dashboard → My Internships → Edit/Archive Posting
```

---

## 🚦 How to Use This Prototype

### **Option 1: Start from Hub**
1. Open `index.html` in your browser
2. Click any card to explore different user flows
3. Navigate through the complete journey

### **Option 2: Start from Landing Page**
1. Open `Students/Student Landing Page.html`
2. Follow the natural user journey
3. Click buttons and links to navigate

### **Option 3: Direct Access**
- **Student Login**: `Students/Student Login.html`
- **Company Login**: `Company/Company Login.html`
- **Browse Internships**: `Students/Browes Internships.html`

---

## 🎭 Interactive Demonstrations

### **Application Flow Demo**
1. Start at `Students/Browes Internships.html`
2. Click "View Details" on any internship card
3. Fill out the application form
4. Click "Submit Application"
5. **See the modal animation** ✨
6. Choose to view applications or browse more

### **Dashboard Demo**
1. Open `Students/Student Dashboard.html`
2. View live statistics cards
3. See activity timeline
4. Click "Find Internships" to browse

### **Company Management Demo**
1. Open `Company/Company Dashboard.html`
2. View applicant metrics
3. Click "Post a New Internship"
4. Navigate to application management

---

## 💡 Key Interactive Features

### **Modal Interactions**
- Application confirmation modal with success state
- Smooth fade-in animations
- Click outside to close
- Clear call-to-action buttons

### **Form Interactions**
- Focus states with primary color rings
- Placeholder text styling
- File upload areas with drag-and-drop UI
- Password visibility toggles
- Validation indicators

### **Navigation**
- Active state highlighting
- Breadcrumb trails
- Sidebar navigation with hover effects
- Profile avatar dropdowns
- Footer quick links

### **Card Interactions**
- Hover shadow elevation
- Title color transitions
- Button state changes
- Tag/badge displays

---

## 🎬 Presentation Tips

### **For Client Demos**
1. **Start with the Hub** (`index.html`) to show complete scope
2. **Walk through Student Flow** from landing to application
3. **Show Modal Interaction** when submitting application
4. **Demonstrate Company Portal** for posting and management
5. **Highlight Responsive Design** by resizing browser

### **Key Talking Points**
- ✅ Complete end-to-end user journeys
- ✅ Realistic data and content
- ✅ Professional UI/UX design
- ✅ Interactive animations and transitions
- ✅ Fully clickable prototype (no dead ends)
- ✅ Presentation-ready design

---

## 🔧 Technical Details

### **Technologies Used**
- **HTML5**: Semantic markup
- **Tailwind CSS**: Utility-first styling
- **JavaScript**: Interactive functionality
- **Google Fonts**: Poppins & Inter
- **Material Icons**: Consistent iconography

### **Browser Compatibility**
- ✅ Chrome/Edge (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Mobile browsers

### **Performance**
- CDN-hosted resources for fast loading
- Optimized images via Google Cloud
- Minimal JavaScript for smooth performance

---

## 📱 Responsive Design

The prototype is fully responsive with breakpoints:
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

All pages adapt gracefully to different screen sizes with:
- Collapsible navigation menus
- Stacked card layouts on mobile
- Touch-friendly button sizes
- Readable typography at all sizes

---

## 🎨 Customization Guide

### **Changing Colors**
Edit the Tailwind config in each HTML file:
```javascript
colors: {
  "primary": "#ff6a00",  // Your brand color
  "background-light": "#F9FAFB",
  // ...more colors
}
```

### **Updating Content**
All text content is in plain HTML and easily editable:
- Company names
- Internship descriptions
- Statistics and metrics
- User testimonials

### **Adding Pages**
1. Copy an existing page as template
2. Update navigation links
3. Add entry in `index.html` hub
4. Maintain consistent styling

---

## 📊 Analytics & Metrics Display

### **Student Dashboard**
- Active Applications count
- Pending Reviews
- Accepted Offers (highlighted)
- Rejected Applications
- Activity timeline with icons
- Recommended internships feed

### **Company Dashboard**
- Active Internships count
- Total Applicants
- New Applicants this week
- Unread Messages
- Recent applications table
- Quick action buttons

---

## Business Rules

### Application Limits

**Maximum Active Applications per Student: 4**

Each student can apply to a maximum of 4 internships at the same time. This limit applies only to "active" applications.

- **Active applications** = applications with status:
  - `pending`
  - `under_review`

- **Completed/closed applications** (do NOT count toward the limit):
  - `accepted`
  - `rejected`
  - `auto_rejected`
  - `withdrawn`

#### Enforcement

This business rule is enforced at two levels:

1. **Database Level** (Primary enforcement):
   - Postgres trigger function `check_max_active_applications()` validates on INSERT/UPDATE
   - Raises exception if limit would be exceeded
   - Located in: `backend/src/db/migrations/001_initial_schema.sql`

2. **API Level** (User-friendly validation):
   - Service layer checks active applications count before creating new application
   - Returns HTTP 409 Conflict with clear error message
   - Located in: `backend/src/services/application.service.js`

#### API Error Response

When a student attempts to apply with 4 active applications:

```json
{
  "success": false,
  "message": "You have reached the maximum of 4 active applications",
  "statusCode": 409
}
```

#### How Students Can Free Up Slots

Students can free up application slots by:
1. Withdrawing pending applications
2. Waiting for companies to accept/reject their applications
3. Waiting for auto-rejection after 14 days

---

## Auto-Rejection Rule

Applications with `pending` status are automatically rejected after 14 days with status `auto_rejected`.

---

## Setup Instructions

### Database Setup

1. Copy the contents of `backend/src/db/migrations/001_initial_schema.sql`
2. Run it in your Supabase SQL Editor
3. Optionally run `backend/src/db/seeds/001_seed_data.sql` for test data

### Backend Setup

```bash
cd backend
npm install
npm start
```

### Environment Variables

Create a `.env` file in the `backend` directory:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
JWT_SECRET=your_jwt_secret
PORT=3000
```

---

## API Documentation

See the OpenAPI specification for complete API documentation.

### Key Endpoints

- `POST /api/v1/applications` - Apply to internship (may return 409 if max active applications reached)
- `GET /api/v1/applications/student/:studentId` - Get student's applications
- `PATCH /api/v1/applications/:id/status` - Update application status (company)
- `PATCH /api/v1/applications/:id/withdraw` - Withdraw application (student)

---

## 🎯 Next Steps (For Development)

When moving to production, consider:

1. **Backend Integration**
   - Connect to REST API
   - Implement authentication
   - Real-time data updates

2. **Enhanced Features**
   - Search functionality
   - Advanced filters
   - Messaging system
   - File upload handling
   - Email notifications

3. **Database Design**
   - User management
   - Application tracking
   - Company profiles
   - Analytics storage

4. **Security**
   - JWT authentication
   - Password encryption
   - HTTPS/SSL
   - Input validation

---

## 📞 Support & Feedback

This prototype is ready for:
- ✅ Client presentations
- ✅ User testing sessions
- ✅ Stakeholder reviews
- ✅ Design handoff to developers

---

## 📄 License & Credits

**TraineeGo Interactive Prototype**
- Design System: Tailwind CSS
- Icons: Material Symbols
- Fonts: Google Fonts (Poppins & Inter)
- Images: Google AIDA Public Assets

---

## 🚀 Quick Start Commands

```bash
# Open the main navigation hub
open index.html

# Or start from student landing page
open Students/Student\ Landing\ Page.html

# Or start from company portal
open Company/Company\ Login.html
```

---

## ✨ Summary

This prototype delivers a **complete, interactive experience** showcasing:
- 📱 Full student and company portals
- 🔄 Connected navigation flows
- ✅ Interactive UI elements
- 🎨 Professional design system
- 📊 Realistic data and content
- 🎭 Presentation-ready demonstrations

**Perfect for client presentations, user testing, and development handoff!**

---

© 2024 TraineeGo - Built with ❤️ for demonstration purposes
