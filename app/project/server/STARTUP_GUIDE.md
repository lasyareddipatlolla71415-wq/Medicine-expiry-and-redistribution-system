# MedGuardians Backend Startup Guide

## Prerequisites
1. **Node.js** (v14 or higher)
2. **MongoDB** running on `mongodb://localhost:27017`

## Quick Start

### 1. Install Dependencies
```bash
cd server
npm install
```

### 2. Environment Setup
The `.env` file is already configured with:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/medguardians
JWT_SECRET=your_jwt_secret_key_here_make_it_long_and_secure
NODE_ENV=development
```

### 3. Start MongoDB
Make sure MongoDB is running:
```bash
# Windows
net start MongoDB

# macOS/Linux
sudo systemctl start mongod
# or
mongod
```

### 4. Test Database Connection
```bash
npm run test-db
```

### 5. Start the Server
```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

The server will start on `http://localhost:5000`

## API Testing

### Health Check
```bash
curl http://localhost:5000/api/health
```

### Register a User
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "role": "donor"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

## Database Collections
The following collections will be created automatically:
- `users` - User accounts
- `medicines` - Medicine donations
- `requests` - Medicine requests
- `notifications` - User notifications

## Troubleshooting

### MongoDB Connection Issues
1. Ensure MongoDB is running
2. Check if port 27017 is available
3. Verify MongoDB service status

### Port Already in Use
If port 5000 is busy, change `PORT` in `.env` file

### JWT Token Issues
Update `JWT_SECRET` in `.env` with a secure random string

## Available Scripts
- `npm start` - Start production server
- `npm run dev` - Start development server with auto-reload
- `npm run test-db` - Test MongoDB connection
- `npm run test-api` - Run API tests