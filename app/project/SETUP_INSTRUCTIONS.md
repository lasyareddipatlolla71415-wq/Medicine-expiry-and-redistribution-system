# MedGuardians Setup Instructions

## Quick Start

### Option 1: Use the Startup Script (Recommended)
1. Double-click `start-dev.bat` to start all services automatically

### Option 2: Manual Setup

#### Prerequisites
1. **MongoDB**: Install and ensure it's running on `mongodb://localhost:27017`
2. **Node.js**: Version 16 or higher

#### Step 1: Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd server
npm install
cd ..
```

#### Step 2: Start Services

**Terminal 1 - Backend Server:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend Development Server:**
```bash
npm run dev
```

#### Step 3: Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Troubleshooting Login/Signin Issues

### Common Issues:

1. **"Cannot connect to server" error**
   - Ensure backend server is running on port 5000
   - Check if MongoDB is running

2. **"Server is not running" error**
   - Start the backend server: `cd server && npm run dev`

3. **Database connection errors**
   - Install MongoDB if not installed
   - Start MongoDB service
   - Ensure MongoDB is running on default port 27017

### Environment Variables
The backend uses these environment variables (already configured in server/.env):
- `PORT=5000`
- `MONGODB_URI=mongodb://localhost:27017/medguardians`
- `JWT_SECRET=your_jwt_secret_key_here_make_it_long_and_secure`

## Testing Authentication

1. **Sign Up**: Create a new account with any email/password
2. **Sign In**: Use the same credentials to log in
3. **Dashboard**: You should be redirected to the dashboard after successful authentication

## API Endpoints

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user (requires token)