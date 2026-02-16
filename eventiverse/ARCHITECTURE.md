# EVENTIVERSE - System Architecture

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT SIDE                              │
│                      (React Frontend)                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              React Components (11 Pages)                 │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐   │  │
│  │  │   Auth      │  │  Dashboards  │  │    Events    │   │  │
│  │  ├──────────────┤  ├──────────────┤  ├──────────────┤   │  │
│  │  │Login        │  │Student       │  │Create       │   │  │
│  │  │Register     │  │Faculty       │  │Browse       │   │  │
│  │  │Verify Email │  │Admin         │  │My Events    │   │  │
│  │  └──────────────┘  └──────────────┘  └──────────────┘   │  │
│  │                                                          │  │
│  │  ┌──────────────┐  ┌──────────────┐                     │  │
│  │  │  Approvals  │  │  User Mgmt   │  (3 Components)     │  │
│  │  ├──────────────┤  ├──────────────┤                     │  │
│  │  │Faculty      │  │Admin Only    │                     │  │
│  │  │Approve      │  │User Table    │  + Navbar           │  │
│  │  │Events       │  │              │  + Sidebar          │  │
│  │  └──────────────┘  └──────────────┘  + Chatbot         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ▼                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │           State Management (Context API)                 │  │
│  │  ┌────────────────────┐  ┌────────────────────┐          │  │
│  │  │   AuthContext      │  │   EventContext     │          │  │
│  │  ├────────────────────┤  ├────────────────────┤          │  │
│  │  │ user               │  │ events             │          │  │
│  │  │ token              │  │ selectedEvent      │          │  │
│  │  │ loading            │  │ myEvents           │          │  │
│  │  │ login/logout       │  │ loading state      │          │  │
│  │  └────────────────────┘  └────────────────────┘          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ▼                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         API Service Layer (Axios)                        │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │ authAPI      eventAPI      registrationAPI        │  │  │
│  │  │ attendanceAPI feedbackAPI  reportAPI      userAPI │  │  │
│  │  │ chatbotAPI   (40 endpoints total)                │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
                              │
                    HTTP/REST │ JSON
                              │
┌─────────────────────────────────────────────────────────────────┐
│                       SERVER SIDE                               │
│                  (Express.js Backend)                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Express.js Server on Port 5000                   │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Middleware Stack                                 │  │  │
│  │  │  ├─ CORS Middleware                              │  │  │
│  │  │  ├─ Body Parser                                  │  │  │
│  │  │  ├─ JWT Verification Middleware                 │  │  │
│  │  │  └─ Role-Based Authorization Middleware         │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                          │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  API Routes (8 Route Files)                       │  │  │
│  │  │  ├─ /api/auth          (4 endpoints)            │  │  │
│  │  │  ├─ /api/events        (6 endpoints)            │  │  │
│  │  │  ├─ /api/registrations (4 endpoints)            │  │  │
│  │  │  ├─ /api/attendance    (2 endpoints)            │  │  │
│  │  │  ├─ /api/feedback      (2 endpoints)            │  │  │
│  │  │  ├─ /api/reports       (3 endpoints)            │  │  │
│  │  │  ├─ /api/users         (3 endpoints)            │  │  │
│  │  │  └─ /api/chat          (1 endpoint)             │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                          ▼                               │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Controllers (8 Files)                            │  │  │
│  │  │  Processing business logic & validated requests   │  │  │
│  │  │  ├─ authController       ├─ eventController      │  │  │
│  │  │  ├─ registrationController                       │  │  │
│  │  │  ├─ attendanceController ├─ feedbackController   │  │  │
│  │  │  ├─ reportController     ├─ userController       │  │  │
│  │  │  └─ chatbotController                            │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                          ▼                               │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Data Models (6 Collections)                      │  │  │
│  │  │  Using Mongoose ODM for MongoDB                  │  │  │
│  │  │  ├─ User Model      ├─ Event Model              │  │  │
│  │  │  ├─ Registration    ├─ Attendance               │  │  │
│  │  │  ├─ Feedback        └─ Report                   │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                              ▼                                  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │    Database Layer (MongoDB on MongoDB Atlas)            │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Collections:                                     │  │  │
│  │  │  ├─ users              (150+ documents)          │  │  │
│  │  │  ├─ events             (50+ documents)           │  │  │
│  │  │  ├─ registrations      (500+ documents)          │  │  │
│  │  │  ├─ attendance         (400+ documents)          │  │  │
│  │  │  ├─ feedback           (300+ documents)          │  │  │
│  │  │  └─ reports            (100+ documents)          │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

---

## 🔄 Data Flow Diagram

### 1. User Registration Flow

```
User Input (Email, Password)
    ↓
Frontend: Register Component
    ↓ (POST /api/auth/register)
Backend: authController.register()
    ↓
Validation & Email Verification
    ↓
MongoDB: User Document Created (emailVerified = false)
    ↓
Email Sent with Verification Token
    ↓
User Clicks Verification Link
    ↓ (POST /api/auth/verify-email)
Backend: authController.verifyEmail()
    ↓
MongoDB: Update emailVerified = true
    ↓
✓ Account Activated, Ready to Login
```

### 2. Event Creation & Approval Flow

```
Student Creates Event
    ↓ (POST /api/events)
Backend: eventController.createEvent()
    ↓
MongoDB: Event Document (status = "pending")
    ↓
Notification to Faculty Mentor
    ↓
Faculty Reviews Event
    ↓ (PUT /api/events/:id/approval)
Backend: eventController.approveEvent()
    ↓
MongoDB: Event (status = "approved")
    ↓
Event Visible to All Students
    ↓
Students Register → Attendance → Feedback → Reports
```

### 3. Full Event Lifecycle

```
PENDING → APPROVED → REGISTRATION → EVENT DAY → COMPLETED
   ↓          ↓            ↓           ↓
Faculty   Students    QR Codes    Feedback
Approves  Register    Scanning    & Reports
```

---

## 🔐 Authentication & Authorization Flow

```
┌─────────────────────────────────────┐
│  1. User Submits Credentials        │
│     (Email + Password)              │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  2. Backend Validation               │
│     - Email format check            │
│     - College domain check          │
│     - Password hash comparison      │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  3. Generate JWT Token              │
│     - User ID + Role in Payload     │
│     - Sign with JWT_SECRET          │
│     - 7 day expiration              │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  4. Store Token in Frontend         │
│     - localStorage.setItem()        │
│     - axios defaults header         │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  5. All Subsequent Requests         │
│     - Authorization: Bearer <token> │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  6. Backend Middleware Checks       │
│     - Verify JWT signature          │
│     - Check token expiration        │
│     - Extract user role             │
└──────────────┬──────────────────────┘
               ↓
┌─────────────────────────────────────┐
│  7. Role-Based Authorization        │
│     - Check allowed roles           │
│     - Grant/Deny access             │
└─────────────────────────────────────┘
```

---

## 📊 Database Schema Overview

```
USERS
├── _id: ObjectId
├── name: String
├── email: String (unique, @college.edu)
├── password: String (bcrypt hashed)
├── role: Enum["student", "faculty", "admin"]
├── emailVerified: Boolean
├── department: String
├── phone: String
├── QRCode: String
├── profileImage: String
└── timestamps

EVENTS
├── _id: ObjectId
├── title: String
├── description: String
├── eventType: Enum["workshop", "seminar", "fest", "hackathon"]
├── creator: ObjectId (ref: User)
├── facultyMentor: ObjectId (ref: User)
├── coordinators: [ObjectId] (ref: User)
├── date: Date
├── time: String
├── venue: String
├── posterImage: String
├── websiteContent: String
├── agenda: String
├── rules: String
├── status: Enum["pending", "approved", "rejected", "completed"]
├── approvalComments: String
├── registrationCount: Number
├── attendanceCount: Number
├── averageRating: Number
└── timestamps

REGISTRATIONS
├── _id: ObjectId
├── student: ObjectId (ref: User)
├── event: ObjectId (ref: Event)
├── status: Enum["registered", "attended", "cancelled"]
├── QRCode: String (unique per student)
└── timestamps

ATTENDANCE
├── _id: ObjectId
├── event: ObjectId (ref: Event)
├── student: ObjectId (ref: User)
├── checkedInAt: Date
├── QRCodeData: String
└── timestamps

FEEDBACK
├── _id: ObjectId
├── event: ObjectId (ref: Event)
├── student: ObjectId (ref: User)
├── rating: Number (1-5)
├── comments: String
├── suggestions: String
└── timestamps

REPORTS
├── _id: ObjectId
├── event: ObjectId (ref: Event)
├── creator: ObjectId (ref: User)
├── reportType: Enum["auto", "manual"]
├── totalRegistrations: Number
├── attendanceCount: Number
├── averageRating: Number
├── summary: String
├── outcome: String
├── learnings: String
├── pdfUrl: String
└── timestamps
```

---

## 🎯 Component Hierarchy

```
App.js
├── AuthProvider (Context)
│   └── EventProvider (Context)
│       └── MainApp
│           ├── Navbar
│           ├── Sidebar
│           ├── Routes
│           │   ├── Login
│           │   ├── Register
│           │   ├── VerifyEmail
│           │   ├── StudentDashboard
│           │   ├── FacultyDashboard
│           │   ├── AdminDashboard
│           │   ├── CreateEvent
│           │   ├── EventsList
│           │   ├── MyEvents
│           │   ├── EventApprovals
│           │   └── UserManagement
│           └── Chatbot
```

---

## 🚀 Deployment Architecture

```
┌─────────────────────────────────────────────────────────┐
│           Production Environment                        │
├─────────────────────────────────────────────────────────┤
│                                                         │
│  Frontend Deployment (Vercel/Netlify)                  │
│  ├── Build: npm run build                             │
│  ├── Deploy /build folder                             │
│  └── Set REACT_APP_API_URL to production backend      │
│                                                         │
│  Backend Deployment (Heroku/Railway)                  │
│  ├── Push code to GitHub                              │
│  ├── Connect to deployment service                    │
│  ├── Set environment variables                        │
│  └── Auto-deploy on push                              │
│                                                         │
│  Database (MongoDB Atlas)                              │
│  ├── Production cluster                                │
│  ├── Backup enabled                                    │
│  ├── IP whitelist configured                           │
│  └── Connection string in backend .env                 │
│                                                         │
└─────────────────────────────────────────────────────────┘
```

---

## 📈 Scalability Considerations

```
Current Setup (MVP)
├── Single MongoDB cluster
├── Single Express server
├── React SPA on static hosting
└── Suitable for: 1000+ concurrent users

Future Enhancements
├── Database Replication & Sharding
├── Load Balancing (multiple servers)
├── Caching Layer (Redis)
├── CDN for static assets
├── API Gateway
├── Message Queue (for notifications)
└── Suitable for: 100,000+ concurrent users
```

---

## 🔒 Security Layers

```
Frontend
├── Input validation on forms
├── XSS protection (React auto-escape)
├── CSRF tokens (if needed)
└── Secure token storage

Backend
├── JWT verification on protected routes
├── Role-based middleware checks
├── Input sanitization
├── Password hashing (bcrypt)
├── CORS configuration
├── Rate limiting (future)
└── SSL/TLS (production)

Database
├── Authentication required
├── IP whitelist (MongoDB Atlas)
├── No sensitive data in logs
└── Regular backups
```

---

**System Architecture Complete! Ready for Development 🚀**
