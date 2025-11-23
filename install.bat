@echo off
REM Installation script for Trading Portfolio Management System
REM This script will set up both backend and frontend

echo ============================================================
echo Trading Portfolio Management System - Installation
echo ============================================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    echo.
    pause
    exit /b 1
)

echo [1/4] Node.js detected...
node --version
echo.

REM Install backend dependencies
echo [2/4] Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install backend dependencies!
    cd ..
    pause
    exit /b 1
)
cd ..
echo [SUCCESS] Backend dependencies installed!
echo.

REM Install frontend dependencies
echo [3/4] Installing frontend dependencies...
cd frontend
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install frontend dependencies!
    cd ..
    pause
    exit /b 1
)
cd ..
echo [SUCCESS] Frontend dependencies installed!
echo.

REM Check if strategy_data.xlsx exists
echo [4/4] Checking for strategy data...
if not exist "strategy_data.xlsx" (
    echo Strategy data not found. Creating sample data...
    call node create_sample_strategy.js
    if %errorlevel% neq 0 (
        echo [WARNING] Could not create sample strategy data
        echo You can create it manually later by running:
        echo   node create_sample_strategy.js
    ) else (
        echo [SUCCESS] Sample strategy data created!
    )
) else (
    echo [SUCCESS] Strategy data already exists!
)
echo.

echo ============================================================
echo Installation Complete!
echo ============================================================
echo.
echo To start the application:
echo.
echo Option 1 - Use the start script:
echo   start.bat
echo.
echo Option 2 - Start manually:
echo   1. Open terminal and run: cd backend ^&^& npm start
echo   2. Open another terminal and run: cd frontend ^&^& npm start
echo   3. Open browser to http://localhost:3000
echo.
pause
