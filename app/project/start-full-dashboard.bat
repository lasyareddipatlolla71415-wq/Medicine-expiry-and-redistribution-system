@echo off
echo ========================================
echo    MedGuardians Full Dashboard Startup
echo ========================================
echo.

echo 🔧 Checking system requirements...
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js is available
echo.

echo 📦 Installing dependencies...
cd /d "d:\SOCIAL IMMERSIVE LEARNING\project\app\project"
call npm install
if errorlevel 1 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully
echo.

echo 🔗 Testing Supabase connection...
node test-supabase-connection.js
if errorlevel 1 (
    echo ❌ Supabase connection failed
    echo Please check your .env file and internet connection
    pause
    exit /b 1
)

echo ✅ Supabase connection successful
echo.

echo 🚀 Starting the full-featured dashboard...
echo.
echo Dashboard will be available at: http://localhost:5173
echo.
echo Features included:
echo ✅ User Authentication & Profiles
echo ✅ Medicine Donation & Requests
echo ✅ Real-time Notifications
echo ✅ Analytics Dashboard
echo ✅ GPS Tracking & Tablet Finder
echo ✅ Expiry Alerts & Recycling
echo ✅ Impact Scoring & Gamification
echo ✅ Mobile-responsive Design
echo.

start "MedGuardians Dashboard" cmd /k "npm run dev"

echo.
echo 🎉 Dashboard is starting up...
echo Press any key to open browser automatically...
pause >nul

timeout /t 3 /nobreak >nul
start http://localhost:5173

echo.
echo Dashboard is now running!
echo Press any key to exit this window...
pause >nul