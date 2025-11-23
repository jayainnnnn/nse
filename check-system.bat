@echo off
echo ============================================================
echo Trading App - System Check
echo ============================================================
echo.

echo [1/6] Checking Python installation...
python --version 2>nul
if errorlevel 1 (
    echo [X] Python not found! Please install Python 3.7+
    echo     Download from: https://www.python.org/downloads/
    goto :error
) else (
    echo [OK] Python is installed
)
echo.

echo [2/6] Checking Python packages...
python -c "import kiteconnect" 2>nul
if errorlevel 1 (
    echo [!] kiteconnect not installed
    echo     Installing required packages...
    pip install kiteconnect pandas
) else (
    echo [OK] kiteconnect installed
)
echo.

echo [3/6] Checking Node.js installation...
node --version 2>nul
if errorlevel 1 (
    echo [X] Node.js not found! Please install Node.js
    echo     Download from: https://nodejs.org/
    goto :error
) else (
    echo [OK] Node.js is installed
)
echo.

echo [4/6] Checking backend dependencies...
if not exist "backend\node_modules" (
    echo [!] Backend node_modules not found
    echo     Run: cd backend && npm install
    goto :error
) else (
    echo [OK] Backend dependencies installed
)
echo.

echo [5/6] Checking frontend dependencies...
if not exist "frontend\node_modules" (
    echo [!] Frontend node_modules not found
    echo     Run: cd frontend && npm install
    goto :error
) else (
    echo [OK] Frontend dependencies installed
)
echo.

echo [6/6] Checking configuration files...
if not exist "backend\.env" (
    echo [!] backend\.env not found
    echo     Creating .env file with your credentials...
    (
        echo KITE_API_KEY=psh8upjjdhvmfqan
        echo KITE_API_SECRET=eew6bqyh6n6ud4nm81i4z6g4lwjuguo0
        echo KITE_ACCESS_TOKEN=P66Lfzw606bE83Gqx6tXz3dzH8LjZL9j
        echo PORT=5000
        echo NODE_ENV=development
    ) > backend\.env
    echo [OK] Created backend\.env
) else (
    echo [OK] backend\.env exists
)

if not exist "strategy_data.csv" (
    echo [!] strategy_data.csv not found
    goto :error
) else (
    echo [OK] strategy_data.csv exists
)
echo.

echo ============================================================
echo [SUCCESS] All checks passed!
echo ============================================================
echo.
echo You can now start the application with: start.bat
echo.
pause
exit /b 0

:error
echo.
echo ============================================================
echo [ERROR] Some checks failed!
echo ============================================================
echo.
echo Please fix the issues above before starting the application.
echo.
pause
exit /b 1
