@echo off
echo ========================================
echo   Coder Buddy - Starting Application
echo ========================================
echo.

REM Check if virtual environment is activated
if not defined VIRTUAL_ENV (
    echo Activating virtual environment...
    call .venv\Scripts\activate.bat
)

echo.
echo Starting Backend Server...
echo Server will run on http://localhost:5000
echo.

start "Coder Buddy Backend" python server.py

timeout /t 3 /nobreak >nul

echo.
echo Opening Frontend in Browser...
start "" "frontend\index.html"

echo.
echo ========================================
echo   Application Started Successfully!
echo ========================================
echo.
echo Backend: http://localhost:5000
echo Frontend: Open in your browser
echo.
echo Press Ctrl+C in the server window to stop
echo ========================================
