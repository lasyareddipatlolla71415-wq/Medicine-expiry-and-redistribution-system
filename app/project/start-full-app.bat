@echo off
echo ========================================
echo    MedGuardians Full Application Startup
echo ========================================
echo.

echo Starting Backend Server...
cd /d "%~dp0server"
start "MedGuardians API" cmd /k "node setup-and-start.js"

echo Waiting for backend to initialize...
timeout /t 5 /nobreak > nul

echo Starting Frontend Development Server...
cd /d "%~dp0"
start "MedGuardians Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo Both servers are starting up!
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo ========================================
echo.
echo Press any key to exit...
pause > nul