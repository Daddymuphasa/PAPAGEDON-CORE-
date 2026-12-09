@echo off
title PAPAGEDON CORE
cd /d "%~dp0"
echo.
echo   Starting PAPAGEDON...
echo.
where node >nul 2>nul
if errorlevel 1 goto skip_3d
if exist "apps\3d-general\node_modules\three" goto start_3d
echo   Installing 3D GENERAL Three.js runtime...
call npm install --prefix apps\3d-general
:start_3d
echo   Launching 3D GENERAL standalone app...
start "PAPAGEDON 3D GENERAL Server" /min node apps\3d-general\server.mjs
ping -n 2 127.0.0.1 >nul
set "APP_URL=http://127.0.0.1:4173"
if exist "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe" --app=%APP_URL% --start-maximized
    goto check_cmake
)
if exist "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" (
    start "" "%ProgramFiles%\Microsoft\Edge\Application\msedge.exe" --app=%APP_URL% --start-maximized
    goto check_cmake
)
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" --app=%APP_URL% --start-maximized
    goto check_cmake
)
start "" "%APP_URL%"
goto check_cmake
:skip_3d
echo   Node.js not found - skipping 3D GENERAL.
:check_cmake
where cmake >nul 2>nul
if errorlevel 1 (
    echo   CMake is needed to rebuild the current source before launch.
    pause
    exit /b 1
)
cmake --build build --target papagedon-player --parallel 4
if errorlevel 1 (
    echo   Build failed. Close any running PAPAGEDON player and retry.
    pause
    exit /b 1
)
build\apps\player\papagedon-player.exe %*
echo.
if errorlevel 1 (
    echo   PAPAGEDON exited with an error.
) else (
    echo   PAPAGEDON closed.
)
echo.
pause
