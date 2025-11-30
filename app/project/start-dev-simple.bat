@echo off
echo Starting MedGuardians Development Environment...
echo.

echo Starting Mock Backend Server...
start "Backend" cmd /k "cd server && node mock-server.js"
timeout /t 3

echo Starting Frontend Development Server...
start "Frontend" cmd /k "npm run dev"

echo.
echo All services started!
echo Frontend: http://localhost:3000
echo Backend: http://localhost:5000
echo.
pause