@echo off
echo ========================================
echo    MedGuardians Application Startup
echo ========================================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js is installed
echo.

:: Install frontend dependencies
echo 📦 Installing frontend dependencies...
call npm install
if errorlevel 1 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)

:: Install server dependencies
echo 📦 Installing server dependencies...
cd server
call npm install
if errorlevel 1 (
    echo ❌ Failed to install server dependencies
    pause
    exit /b 1
)

:: Test MongoDB connection
echo 🔍 Testing MongoDB connection...
node test-mongodb.js
if errorlevel 1 (
    echo.
    echo ❌ MongoDB connection failed!
    echo.
    echo 📋 MongoDB Setup Instructions:
    echo 1. Download MongoDB Community Server from: https://www.mongodb.com/try/download/community
    echo 2. Install MongoDB with default settings
    echo 3. Start MongoDB service:
    echo    - Run "net start MongoDB" as administrator
    echo    - Or start MongoDB Compass and connect to localhost:27017
    echo 4. Run this script again
    echo.
    pause
    exit /b 1
)

echo ✅ MongoDB connection successful
echo.

:: Start the application
echo 🚀 Starting MedGuardians Application...
echo.
echo Backend will start on: http://localhost:5000
echo Frontend will start on: http://localhost:3000
echo.

:: Start backend server in background
start "MedGuardians Backend" cmd /k "node server.js"

:: Wait a moment for backend to start
timeout /t 3 /nobreak >nul

:: Go back to project root and start frontend
cd ..
start "MedGuardians Frontend" cmd /k "npm run dev"

echo.
echo ✅ Application started successfully!
echo.
echo 🌐 Open your browser and go to: http://localhost:3000
echo 📡 API Health Check: http://localhost:5000/api/health
echo.
echo Press any key to close this window...
pause >nul