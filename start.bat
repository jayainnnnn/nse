@echo off
REM Start script for Trading Portfolio Management System
REM This script will start both backend and frontend servers

echo ============================================================
echo Starting Trading Portfolio Management System
echo ============================================================
echo.
echo ✓ Kite API Key: psh8upjjdhvmfqan
echo ✓ Credentials auto-loaded from backend\.env
echo.

REM Check if node_modules exist
if not exist "backend\node_modules" (
    echo [ERROR] Backend dependencies not installed!
    echo Please run: cd backend && npm install
    pause
    exit /b 1
)

if not exist "frontend\node_modules" (
    echo [ERROR] Frontend dependencies not installed!
    echo Please run: cd frontend && npm install
    pause
    exit /b 1
)

REM Kill any existing node processes to free up ports
echo [INFO] Stopping any existing Node.js processes...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo [INFO] Starting backend server on http://localhost:5000
echo [INFO] Starting frontend on http://localhost:3000
echo.
echo Press Ctrl+C in the terminal windows to stop the servers
echo.

REM Start backend in a new window
start "Trading Backend - Port 5000" cmd /k "cd backend && npm start"

REM Wait a moment for backend to start
timeout /t 5 /nobreak >nul

REM Start frontend in a new window
start "Trading Frontend - Port 3000" cmd /k "cd frontend && npm start"

echo.
echo ============================================================
echo Servers are starting...
echo ============================================================
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000 (will open automatically)
echo.
echo Check the separate terminal windows for logs
echo Close those windows or press Ctrl+C in them to stop servers
echo.
pause
