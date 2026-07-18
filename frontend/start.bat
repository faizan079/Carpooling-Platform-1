@echo off
cd /d "%~dp0"
echo ========================================
echo   Carpool Platform Frontend
echo ========================================
echo.

REM Kill any process using port 3033
echo Cleaning up port 3033...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3033') do (
    taskkill /F /PID %%a 2>nul
)

REM Install dependencies (if needed)
echo Installing dependencies...
call npm install

REM Start frontend server
echo.
echo Starting frontend server...
echo Frontend will be available at: http://localhost:3033
echo.
call npm run dev -- -p 3033
