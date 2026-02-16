# EVENTIVERSE - Setup & Installation Guide

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** (comes with Node.js)
- **MongoDB Atlas Account** - [Create free account](https://www.mongodb.com/cloud/atlas)
- **Git** (optional) - [Download](https://git-scm.com/)

## 🔧 Environment Variables Setup

### Backend Configuration

1. Navigate to `backend` folder:

```bash
cd eventiverse/backend
```

2. Create `.env` file from the example:

```bash
cp .env.example .env
```

3. Edit `.env` with your actual values:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/eventiverse

# JWT Configuration
JWT_SECRET=your_secret_key_here_min_32_characters
JWT_EXPIRE=7d

# Email Configuration (optional, for email verification)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

### Frontend Configuration

1. Navigate to `frontend` folder:

```bash
cd eventiverse/frontend
```

2. Create `.env` file:

```bash
cp .env.example .env
```

3. Edit `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 🗄️ MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free cluster
3. Create a database user (username & password)
4. Whitelist your IP address
5. Get the connection string (replace with your credentials):

```
mongodb+srv://username:password@cluster-name.mongodb.net/eventiverse
```

## 🚀 Quick Start

### Option 1: Development Mode (Recommended)

#### Terminal 1 - Backend

```bash
# Navigate to backend
cd eventiverse/backend

# Install dependencies
npm install

# Start development server with auto-reload
npm run dev
```

Expected output:

```
Server running on port 5000
MongoDB connected
```

#### Terminal 2 - Frontend

```bash
# Navigate to frontend
cd eventiverse/frontend

# Install dependencies
npm install

# Start development server
npm start
```

This will automatically open `http://localhost:3000` in your browser.

### Option 2: Production Mode

#### Build Backend

```bash
cd eventiverse/backend
npm install
npm start
```

#### Build Frontend

```bash
cd eventiverse/frontend
npm install
npm run build
```

The `build` folder is ready for deployment.

## 📝 Test User Credentials

You can use these credentials during development:

### Student Account

- Email: `student@college.edu`
- Password: `password123`

### Faculty Account

- Email: `faculty@college.edu`
- Password: `password123`

### Admin Account

- Email: `admin@college.edu`
- Password: `password123`

**Note**: Create these accounts via the signup form with proper email verification in development.

## 🧪 Testing the System

### 1. Sign Up as Student

1. Click "Sign Up"
2. Fill in:
   - Name: `John Student`
   - Email: `john@college.edu`
   - Password: `password123`
   - Role: `Student`
3. Click "Sign Up"
4. Verify email using the token (check console in development)

### 2. Create an Event (Student)

1. Go to Dashboard
2. Click "Create Event"
3. Fill in event details
4. Submit for approval

### 3. Approve Event (Faculty)

1. Sign up as faculty
2. Go to "Approvals" section
3. Approve the event created by student

### 4. Register for Event (Student)

1. Go to "Browse Events"
2. Click "Register" on an approved event
3. View in "My Events"

### 5. Mark Attendance (QR Based)

1. Event creator clicks "Mark Attendance"
2. Scan QR codes of registered students

### 6. Submit Feedback

1. Attendee goes to "My Events"
2. Click "Feedback" on completed event
3. Submit rating and comments

## 🐛 Common Issues & Solutions

### MongoDB Connection Error

**Error**: `MongooseError: Cannot connect to MongoDB`

**Solution**:

- Check MongoDB URI in `.env`
- Verify username and password are correct
- Add your IP to MongoDB Atlas whitelist
- Ensure cluster is running

### Port Already in Use

**Error**: `Error: listen EADDRINUSE: address already in use :::5000`

**Solution**:

```bash
# Find and kill process using port 5000
# On Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# On Mac/Linux:
lsof -i :5000
kill -9 <PID>
```

### CORS Error

**Error**: `Access to XMLHttpRequest blocked by CORS policy`

**Solution**:

- Check `FRONTEND_URL` in backend `.env`
- Verify `REACT_APP_API_URL` in frontend `.env`
- Ensure both match your local setup

### Dependencies Issue

**Error**: `Module not found` or `npm ERR!`

**Solution**:

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Email Verification Not Working

**Error**: Email not received

**Solution**:

- In development, check console logs for verification token
- Manually verify email via verification page
- For real deployment, configure SMTP credentials

## 📦 Project Structure Verification

After setup, verify the structure:

```
eventiverse/
├── backend/
│   ├── node_modules/
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   ├── package.json
│   └── .env
│
├── frontend/
│   ├── node_modules/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── api/
│   │   ├── App.js
│   │   └── index.js
│   ├── package.json
│   └── .env
│
└── README.md
```

## 🚀 Deployment Checklist

### Before Deploying

- [ ] Test all features locally
- [ ] Set up production MongoDB database
- [ ] Generate secure JWT secret
- [ ] Configure email service
- [ ] Update API URLs to production
- [ ] Test authentication flow
- [ ] Test event creation and approval workflow
- [ ] Verify QR code functionality
- [ ] Test report generation

### Backend Deployment (Heroku/Railway)

1. Push code to GitHub
2. Connect GitHub to Heroku/Railway
3. Set environment variables
4. Deploy

### Frontend Deployment (Vercel/Netlify)

1. Create account on platform
2. Connect GitHub repository
3. Set `REACT_APP_API_URL` to production backend URL
4. Deploy

## 📚 Additional Resources

- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [MongoDB Documentation](https://docs.mongodb.com/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)
- [Framer Motion Documentation](https://www.framer.com/motion/)

## 💬 Support & Help

If you encounter issues:

1. Check the `🐛 Common Issues & Solutions` section
2. Review error logs in terminal/console
3. Check MongoDB Atlas status
4. Verify all credentials in `.env` files
5. Clear browser cache and hard reload

## ✅ Verification Steps

To verify everything is working:

1. **Backend Running**: Visit `http://localhost:5000/api/events` in browser
   - Should show JSON response (may be empty)

2. **Frontend Running**: Visit `http://localhost:3000`
   - Should see login page

3. **Database Connected**: Try signing up
   - Should create user in MongoDB

4. **API Communication**: After login, browse events
   - Should fetch events from backend

---

**🎉 You're all set! Happy coding!**
