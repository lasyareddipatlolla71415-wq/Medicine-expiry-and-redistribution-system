@echo off
echo Starting MedGuardians Login Fix...
echo.

echo 1. Starting Backend Server...
cd /d "d:\SOCIAL IMMERSIVE LEARNING\project\app\project\server"
start "Backend Server" cmd /k "npm install && npm start"

echo 2. Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo 3. Starting Frontend...
cd /d "d:\SOCIAL IMMERSIVE LEARNING\project\app\project"
start "Frontend" cmd /k "npm install && npm run dev"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Press any key to exit...
pause > nul