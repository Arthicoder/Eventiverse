# EVENTIVERSE Quick Start Terminal Commands

## Backend Setup (Copy & Paste These Commands)

```bash
# Navigate to backend directory
cd eventiverse/backend

# Install dependencies
npm install

# Copy environment file
copy .env.example .env

# Start development server
npm run dev
```

## Frontend Setup (Copy & Paste These Commands)

Open a new terminal and run:

```bash
# Navigate to frontend directory
cd eventiverse/frontend

# Install dependencies
npm install

# Copy environment file
copy .env.example .env

# Start development server
npm start
```

## Full Automated Setup Script

### For Windows (PowerShell or CMD)

```batch
@echo off
REM Navigate to eventiverse directory
cd eventiverse

REM Backend setup
cd backend
copy .env.example .env
npm install
echo Backend setup complete!

REM Frontend setup
cd ../frontend
copy .env.example .env
npm install
echo Frontend setup complete!

cd ../..
echo ============================================
echo Setup complete!
echo Run these commands in separate terminals:
echo 1. cd eventiverse/backend && npm run dev
echo 2. cd eventiverse/frontend && npm start
echo ============================================
```

### For Mac/Linux (Bash)

```bash
#!/bin/bash

# Navigate to eventiverse
cd eventiverse

# Backend setup
cd backend
cp .env.example .env
npm install
echo "Backend setup complete!"

# Frontend setup
cd ../frontend
cp .env.example .env
npm install
echo "Frontend setup complete!"

cd ../..
echo "=========================================="
echo "Setup complete!"
echo "Run these commands in separate terminals:"
echo "1. cd eventiverse/backend && npm run dev"
echo "2. cd eventiverse/frontend && npm start"
echo "=========================================="
```

## Required Environment Variables

### Backend .env

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/eventiverse
JWT_SECRET=your_secret_key_32_chars_minimum_1234567890ab
JWT_EXPIRE=7d
FRONTEND_URL=http://localhost:3000
```

### Frontend .env

```
REACT_APP_API_URL=http://localhost:5000/api
```

## Testing Commands

Once running, test the APIs:

```bash
# Get all events
curl http://localhost:5000/api/events

# Check if backend is running
curl http://localhost:5000/api/events -v
```

## Troubleshooting Commands

```bash
# Kill process on port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Kill process on port 5000 (Mac/Linux)
lsof -i :5000
kill -9 <PID>

# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

## Access Points

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Login: http://localhost:3000/login
- Register: http://localhost:3000/register

---

**🚀 Ready to launch? Copy-paste the commands above to get started!**
