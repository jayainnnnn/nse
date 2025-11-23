@echo off
echo ============================================================
echo Installing Trading Application Dependencies
echo ============================================================
echo.

echo [1/2] Installing backend dependencies...
cd backend
call npm install
if errorlevel 1 (
    echo [ERROR] Backend installation failed!
    pause
    exit /b 1
)
echo [SUCCESS] Backend dependencies installed!
echo.

echo [2/2] Installing frontend dependencies...
cd ..\frontend
call npm install
if errorlevel 1 (
    echo [ERROR] Frontend installation failed!
    pause
    exit /b 1
)
echo [SUCCESS] Frontend dependencies installed!
echo.

cd ..

echo ============================================================
echo Installation Complete!
echo ============================================================
echo.
echo Next steps:
echo 1. Create backend\.env file with your Kite API credentials
echo 2. Run start.bat to launch the application
echo.
echo See QUICKSTART_GUIDE.md for detailed instructions
echo.
pause
