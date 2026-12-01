@echo off
cd /d "%~dp0"
echo Setting up the KRD Ventures site...
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
  echo Node.js isn't installed.
  echo Opening nodejs.org so you can download it — install it, then double-click this file again.
  start https://nodejs.org
  pause
  exit /b 1
)

echo Installing dependencies (this can take a minute)...
call npm install

echo.
echo ================================================================
echo   Starting the site. Once you see "Ready" below, open:
echo       http://localhost:3000
echo   in your browser.
echo.
echo   Leave this window open while you're previewing the site.
echo   Press Ctrl+C here to stop the server when you're done.
echo ================================================================
echo.
call npm run dev
