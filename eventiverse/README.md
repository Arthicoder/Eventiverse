# EVENTIVERSE - College Event Lifecycle Management System

A comprehensive, modern web-based platform for managing college events using the MERN stack (MongoDB, Express, React, Node.js).

## 🎯 Features

### Authentication & Authorization

- College email-based signup (domain: @college.edu)
- Email verification with OTP/Tokens
- Role-based access control (Student, Faculty, Admin)
- JWT-based session management

### Student Features

- Create and propose events with faculty mentor approval
- Browse and register for approved events
- View personal event registrations
- QR code-based attendance marking
- Submit feedback and ratings
- Download event reports

### Faculty Features

- Approve or reject event proposals
- Create and manage events
- View event attendance and registrations
- Track student participation
- Generate reports

### Admin Features

- Complete system overview
- User management and monitoring
- Event analytics and dashboard
- System health monitoring
- All event approvals and management

### Core Features

- **Event Lifecycle Management**: creation → approval → promotion → registration → attendance → reporting
- **QR-based Attendance**: Eliminate manual attendance errors
- **Smart Feedback System**: Collect post-event feedback from attendees
- **Report Generation**: Auto and manual report generation with detailed analytics
- **AI Chatbot**: Natural language queries about events
- **Modern UI**: Responsive, animated interface with Tailwind CSS and Framer Motion

## 🛠️ Tech Stack

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - Database
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **QRCode** - QR code generation
- **Nodemailer** - Email verification

### Frontend

- **React** - UI library
- **React Router** - Navigation
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **Recharts** - Charts and analytics

## 📁 Project Structure

```
eventiverse/
├── backend/
│   ├── models/              # MongoDB schemas
│   │   ├── User.js
│   │   ├── Event.js
│   │   ├── Registration.js
│   │   ├── Attendance.js
│   │   ├── Feedback.js
│   │   └── Report.js
│   ├── controllers/         # Business logic
│   │   ├── authController.js
│   │   ├── eventController.js
│   │   ├── registrationController.js
│   │   ├── attendanceController.js
│   │   ├── feedbackController.js
│   │   ├── reportController.js
│   │   ├── userController.js
│   │   └── chatbotController.js
│   ├── routes/              # API endpoints
│   ├── middleware/          # Auth, validation, etc.
│   ├── config/              # Configuration files
│   ├── server.js            # Main server file
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   │   ├── Navbar.js
│   │   │   ├── Sidebar.js
│   │   │   └── Chatbot.js
│   │   ├── pages/           # Page components
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   ├── StudentDashboard.js
│   │   │   ├── FacultyDashboard.js
│   │   │   ├── AdminDashboard.js
│   │   │   ├── CreateEvent.js
│   │   │   ├── EventsList.js
│   │   │   └── MyEvents.js
│   │   ├── context/         # Context API
│   │   │   ├── AuthContext.js
│   │   │   └── EventContext.js
│   │   ├── api/             # API calls
│   │   │   └── axiosConfig.js
│   │   ├── App.js
│   │   ├── index.js
│   │   └── index.css
│   ├── public/
│   │   └── index.html
│   ├── tailwind.config.js
│   ├── package.json
│   └── .env.example
│
└── README.md
```

## 🚀 Installation & Setup

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB Atlas account (or local MongoDB)

### Backend Setup

1. Navigate to backend directory:

```bash
cd eventiverse/backend
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env` file:

```bash
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret
```

4. Start the server:

```bash
npm run dev  # Development with nodemon
npm start   # Production
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to frontend directory:

```bash
cd eventiverse/frontend
```

2. Install dependencies:

```bash
npm install
```

3. Create `.env` file:

```bash
cp .env.example .env
```

4. Start the development server:

```bash
npm start
```

The frontend will open on `http://localhost:3000`

## 📝 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/verify-email` - Email verification
- `POST /api/auth/login` - User login
- `GET /api/auth/logout` - User logout

### Event Endpoints

- `GET /api/events` - Get all approved events
- `POST /api/events` - Create new event
- `GET /api/events/:id` - Get event details
- `PUT /api/events/:id/approval` - Approve/reject event
- `DELETE /api/events/:id` - Delete event

### Registration Endpoints

- `POST /api/registrations` - Register for event
- `GET /api/registrations/my-events` - Get user's events
- `DELETE /api/registrations/:id` - Cancel registration
- `GET /api/registrations/event/:eventId` - Get event registrations

### Attendance Endpoints

- `POST /api/attendance` - Mark attendance via QR
- `GET /api/attendance/:eventId` - Get event attendance

### Feedback Endpoints

- `POST /api/feedback` - Submit feedback
- `GET /api/feedback/:eventId` - Get event feedback

### Report Endpoints

- `POST /api/reports/auto` - Generate auto report
- `POST /api/reports/manual` - Generate manual report
- `GET /api/reports/event/:eventId` - Get event reports

### User Endpoints

- `GET /api/users` - Get all users (admin only)
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile

### Chatbot Endpoint

- `POST /api/chat` - Chat with assistant

## 🔐 Security Features

- Email verification before account activation
- Password hashing with bcryptjs
- JWT-based authentication
- Role-based middleware protection
- CORS configuration
- Input validation

## 🎨 UI/UX Highlights

- **Responsive Design**: Mobile, tablet, and desktop optimized
- **Smooth Animations**: Framer Motion for transitions
- **Modern Color Scheme**: Blue-based gradient theme
- **Interactive Cards**: Hover effects and micro-interactions
- **Loading States**: Skeleton loaders and spinners
- **Toast Notifications**: Real-time feedback
- **Accessibility**: Semantic HTML and ARIA labels

## 📊 Data Models

### User

- Email (unique, college domain only)
- Name, Password (hashed)
- Role (student/faculty/admin)
- Email verification status
- QR Code
- Department, Phone

### Event

- Title, Description, Event Type
- Creator (Student/Faculty)
- Date, Time, Venue
- Faculty Mentor
- Status (pending/approved/rejected/completed)
- Poster, Agenda, Rules
- Registration and Attendance counts

### Registration

- Student ID
- Event ID
- Registration status
- QR Code linked

### Attendance

- Event ID, Student ID
- Check-in time
- QR Code data

### Feedback

- Event ID, Student ID
- Rating (1-5)
- Comments, Suggestions

### Report

- Event ID, Creator ID
- Type (auto/manual)
- Statistics and custom comments

## 🎓 Usage Examples

### Student Workflow

1. Register with college email
2. Verify email
3. Login to dashboard
4. Create an event proposal (needs faculty approval)
5. Browse and register for other events
6. Attend events and get marked via QR
7. Submit feedback
8. Download event reports

### Faculty Workflow

1. Login with faculty credentials
2. View pending event approvals
3. Approve or reject proposals
4. Create faculty-sponsored events
5. Monitor event attendance
6. Generate reports

### Admin Workflow

1. Login with admin credentials
2. View all users and events
3. Monitor system analytics
4. Manage user accounts
5. View performance metrics

## 🐛 Troubleshooting

### MongoDB Connection Error

- Ensure MongoDB URI is correct in `.env`
- Check firewall settings
- Verify IP whitelist in MongoDB Atlas

### CORS Error

- Check `cors` configuration in `server.js`
- Verify frontend URL matches `FRONTEND_URL` in backend `.env`

### Email Verification Not Working

- Configure SMTP credentials in `.env`
- Check email service provider settings
- Verify sender email is allowed

## 🚀 Deployment

### Backend (Heroku/Railway)

1. Set environment variables
2. Push code to repository
3. Connect repository to hosting service
4. Deploy

### Frontend (Vercel/Netlify)

1. Build: `npm run build`
2. Deploy the `build` folder
3. Set API URL in environment variables

## 📞 Support

For issues or questions, please create an issue in the repository or contact the development team.

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Built with modern web technologies
- Inspired by real-world event management needs
- Designed for college and university communities

---

**Happy Event Managing! 🎉**
