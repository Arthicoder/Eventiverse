# API Documentation - EVENTIVERSE

## Base URL

```
http://localhost:5000/api
```

## Authentication

Most endpoints require JWT token in Authorization header:

```
Authorization: Bearer <token>
```

---

## 🔐 Authentication Endpoints

### Register User

```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Student",
  "email": "john@college.edu",
  "password": "password123",
  "role": "student"  // student, faculty, admin
}

Response: 201 Created
{
  "success": true,
  "message": "User registered. Please check your email to verify.",
  "user": {
    "id": "user_id",
    "name": "John Student",
    "email": "john@college.edu",
    "role": "student"
  }
}
```

### Verify Email

```http
POST /auth/verify-email
Content-Type: application/json

{
  "token": "verification_token_from_email"
}

Response: 200 OK
{
  "success": true,
  "message": "Email verified successfully"
}
```

### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@college.edu",
  "password": "password123"
}

Response: 200 OK
{
  "success": true,
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Student",
    "email": "john@college.edu",
    "role": "student"
  }
}
```

### Logout

```http
GET /auth/logout
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 📅 Event Endpoints

### Get All Events

```http
GET /events?status=approved&eventType=workshop&sortBy=date
Authorization: Bearer <token>

Parameters:
- status: pending, approved, rejected, completed (optional)
- eventType: workshop, seminar, fest, hackathon (optional)
- sortBy: date (optional)

Response: 200 OK
{
  "success": true,
  "count": 5,
  "events": [
    {
      "_id": "event_id",
      "title": "React Workshop",
      "eventType": "workshop",
      "date": "2026-02-20",
      "time": "10:00 AM",
      "venue": "Lab A",
      "description": "Learn React fundamentals",
      "status": "approved",
      "registrationCount": 45,
      "attendanceCount": 42,
      "averageRating": 4.5
    }
  ]
}
```

### Get Event Details

```http
GET /events/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "event": { ... }
}
```

### Create Event

```http
POST /events
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "React Workshop",
  "eventType": "workshop",
  "date": "2026-02-20",
  "time": "10:00 AM",
  "venue": "Lab A",
  "description": "Learn React fundamentals",
  "facultyMentor": "mentor@college.edu",
  "coordinators": ["coord1@college.edu"]
}

Response: 201 Created
{
  "success": true,
  "message": "Event created successfully",
  "event": { ... }
}
```

### Approve/Reject Event

```http
PUT /events/:id/approval
Authorization: Bearer <token>  (Faculty/Admin only)
Content-Type: application/json

{
  "status": "approved",  // or "rejected"
  "approvalComments": "Great event proposal!"
}

Response: 200 OK
{
  "success": true,
  "message": "Event approved successfully",
  "event": { ... }
}
```

### Update Event Content

```http
PUT /events/:id/content
Authorization: Bearer <token>
Content-Type: application/json

{
  "posterImage": "https://...",
  "websiteContent": "Event description for website",
  "agenda": "9:00 - Registration\n10:00 - Workshop starts",
  "rules": "1. Be on time\n2. Bring laptop"
}

Response: 200 OK
{
  "success": true,
  "message": "Event content updated",
  "event": { ... }
}
```

### Delete Event

```http
DELETE /events/:id
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Event deleted successfully"
}
```

---

## 📝 Registration Endpoints

### Register for Event

```http
POST /registrations
Authorization: Bearer <token>
Content-Type: application/json

{
  "eventId": "event_id"
}

Response: 201 Created
{
  "success": true,
  "message": "Registered successfully",
  "registration": {
    "_id": "reg_id",
    "event": "event_id",
    "student": "student_id",
    "status": "registered",
    "registrationDate": "2026-02-10"
  }
}
```

### Get My Events

```http
GET /registrations/my-events
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "count": 3,
  "registrations": [
    {
      "_id": "reg_id",
      "event": { ... },
      "status": "registered",
      "registrationDate": "2026-02-10"
    }
  ]
}
```

### Cancel Registration

```http
DELETE /registrations/:registrationId
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Registration cancelled"
}
```

### Get Event Registrations

```http
GET /registrations/event/:eventId
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "count": 45,
  "registrations": [ ... ]
}
```

---

## ✅ Attendance Endpoints

### Mark Attendance

```http
POST /attendance
Authorization: Bearer <token>
Content-Type: application/json

{
  "eventId": "event_id",
  "studentId": "student_id",
  "QRCodeData": "qr_code_data"
}

Response: 201 Created
{
  "success": true,
  "message": "Attendance marked",
  "attendance": { ... }
}
```

### Get Event Attendance

```http
GET /attendance/:eventId
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "count": 42,
  "attendance": [
    {
      "_id": "att_id",
      "student": { "name": "John", "email": "john@college.edu" },
      "checkedInAt": "2026-02-20T10:15:00Z"
    }
  ]
}
```

---

## ⭐ Feedback Endpoints

### Submit Feedback

```http
POST /feedback
Authorization: Bearer <token>
Content-Type: application/json

{
  "eventId": "event_id",
  "rating": 5,
  "comments": "Great workshop!",
  "suggestions": "More hands-on coding exercises"
}

Response: 201 Created
{
  "success": true,
  "message": "Feedback submitted",
  "feedback": { ... }
}
```

### Get Event Feedback

```http
GET /feedback/:eventId
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "count": 35,
  "feedback": [
    {
      "_id": "fb_id",
      "student": { "name": "John" },
      "rating": 5,
      "comments": "Great workshop!"
    }
  ]
}
```

---

## 📊 Report Endpoints

### Generate Auto Report

```http
POST /reports/auto
Authorization: Bearer <token>
Content-Type: application/json

{
  "eventId": "event_id"
}

Response: 201 Created
{
  "success": true,
  "message": "Auto report generated",
  "report": {
    "_id": "report_id",
    "event": "event_id",
    "reportType": "auto",
    "totalRegistrations": 45,
    "attendanceCount": 42,
    "averageFeeding": 4.5
  }
}
```

### Generate Manual Report

```http
POST /reports/manual
Authorization: Bearer <token>
Content-Type: application/json

{
  "eventId": "event_id",
  "summary": "Workshop was successful",
  "outcome": "Achieved all learning objectives",
  "learnings": "Students improved their React skills"
}

Response: 201 Created
{
  "success": true,
  "message": "Manual report generated",
  "report": { ... }
}
```

### Get Event Reports

```http
GET /reports/event/:eventId
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "count": 2,
  "reports": [ ... ]
}
```

---

## 👥 User Endpoints

### Get All Users (Admin Only)

```http
GET /users?role=student
Authorization: Bearer <token>  (Admin only)

Parameters:
- role: student, faculty, admin (optional)

Response: 200 OK
{
  "success": true,
  "count": 150,
  "users": [
    {
      "_id": "user_id",
      "name": "John Student",
      "email": "john@college.edu",
      "role": "student",
      "emailVerified": true,
      "department": "CSE"
    }
  ]
}
```

### Get User Profile

```http
GET /users/:userId
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "user": { ... }
}
```

### Update User Profile

```http
PUT /users/:userId
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Student Updated",
  "phone": "9876543210",
  "department": "CSE",
  "profileImage": "https://..."
}

Response: 200 OK
{
  "success": true,
  "message": "Profile updated",
  "user": { ... }
}
```

---

## 🤖 Chatbot Endpoint

### Chat with Assistant

```http
POST /chat
Authorization: Bearer <token>
Content-Type: application/json

{
  "query": "What are upcoming events?"
}

Response: 200 OK
{
  "success": true,
  "response": "Upcoming Events:\n- React Workshop on 2/20/2026\n- AI Seminar on 2/22/2026"
}
```

Supported queries:

- "What are upcoming events?"
- "Show my registered events"
- "Am I registered for [Event Name]?"
- "What time is [Event Name]?"

---

## Error Responses

All endpoints may return errors in this format:

```json
{
  "success": false,
  "message": "Error description"
}
```

### Common Error Codes

- **400 Bad Request** - Invalid input or missing required fields
- **401 Unauthorized** - Not authenticated or invalid token
- **403 Forbidden** - Not authorized for this action
- **404 Not Found** - Resource not found
- **500 Internal Server Error** - Server error

---

## Rate Limiting

Currently no rate limiting is implemented. For production, consider adding:

- 100 requests per hour for anonymous users
- 1000 requests per hour for authenticated users

---

## Webhooks (Future Feature)

Planned webhook events:

- `event.created` - When event is created
- `event.approved` - When event is approved
- `event.started` - When event starts
- `event.completed` - When event completes
- `user.registered` - When user registers for event

---

**Last Updated**: February 2026
**API Version**: 1.0.0
