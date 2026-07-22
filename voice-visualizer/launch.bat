@echo off
setlocal enabledelayedexpansion

set "SCRIPT_DIR=%~dp0"
set "PORT=8777"
set "LOG=%TEMP%\voice-visualizer-server.log"

where py >nul 2>&1
if %ERRORLEVEL%==0 (
    set "PYCMD=py -3"
) else (
    set "PYCMD=python"
)

echo Checking for a running server on port %PORT%...
powershell -NoProfile -Command "try { Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:%PORT%/state' -TimeoutSec 1 | Out-Null; exit 0 } catch { exit 1 }" >nul 2>&1

if not %ERRORLEVEL%==0 (
    echo Starting voice-visualizer server...
    start "voice-visualizer-server" /B cmd /c %PYCMD% "%SCRIPT_DIR%server.py" >> "%LOG%" 2>&1
    timeout /T 1 /NOBREAK >nul
) else (
    echo Server already running, leaving it warm.
)

set "PROFILE_DIR=%TEMP%\voice-visualizer-chrome-profile-%RANDOM%"
set "CHROME="

if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if not defined CHROME if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" set "CHROME=%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe"
if not defined CHROME if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" set "CHROME=%LocalAppData%\Google\Chrome\Application\chrome.exe"

if defined CHROME (
    echo Launching kiosk...
    start "" "%CHROME%" --kiosk --user-data-dir="%PROFILE_DIR%" --no-first-run --no-default-browser-check "http://127.0.0.1:%PORT%"
) else (
    echo Chrome not found. Opening your default browser instead.
    echo Press F11 once it loads to go fullscreen.
    start "" "http://127.0.0.1:%PORT%"
)

endlocal
