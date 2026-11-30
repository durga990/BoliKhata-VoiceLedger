@echo off
TITLE BoliKhata - Voice-First Digital Ledger
echo =====================================================================
echo           BOLIKHATA - VOICE-FIRST DIGITAL LEDGER
echo       "Awaaz Hi Khata Hai - Digital BahiKhata for Kirana Stores"
echo =====================================================================
echo.
echo Starting Backend and Frontend services...
echo.

:: Check Node
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found in your system PATH!
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

:: Start Backend in new window
echo [1/2] Launching BoliKhata Backend API on http://localhost:5000 ...
start "BoliKhata Backend Server" cmd /k "cd backend && npm start"

:: Wait 2 seconds
timeout /t 2 /nobreak >nul

:: Start Frontend in new window
echo [2/2] Launching BoliKhata React Frontend on http://localhost:5173 ...
start "BoliKhata Frontend (Vite)" cmd /k "cd frontend && npm run dev"

echo.
echo =====================================================================
echo  Services started successfully!
echo  👉 Web App:  http://localhost:5173
echo  👉 REST API: http://localhost:5000/api/health
echo =====================================================================
echo.
echo Press any key to exit this launcher window...
pause >nul
