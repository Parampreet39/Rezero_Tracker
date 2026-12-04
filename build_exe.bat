@echo off
setlocal EnableDelayedExpansion
cd /d "%~dp0"
title Re:Zero Completionist Tracker - Windows EXE Builder
color 0B

echo =======================================================================
echo    Re:Zero Completionist Tracker - Windows (.exe) Builder
echo =======================================================================
echo.
echo Current Directory: "!CD!"
echo.

:: Step 1: Check Node.js & npm
echo [Step 1/4] Checking for Node.js and npm...
where node >nul 2>nul
if errorlevel 1 goto NO_NODE
where npm >nul 2>nul
if errorlevel 1 goto NO_NODE

for /f "tokens=*" %%v in ('node -v') do set NODE_VERSION=%%v
for /f "tokens=*" %%v in ('npm -v') do set NPM_VERSION=%%v
echo [OK] Node.js detected: !NODE_VERSION!
echo [OK] npm detected: v!NPM_VERSION!
echo.

:: Step 2: Install dependencies if missing
echo [Step 2/4] Checking node_modules dependencies...
if not exist "node_modules\electron\" goto INSTALL_DEPS
if not exist "node_modules\electron-builder\" goto INSTALL_DEPS
echo [OK] Dependencies including Electron and electron-builder are installed.
goto BUILD_WEB

:INSTALL_DEPS
echo [INFO] Installing dependencies via npm install...
echo This may take 2-4 minutes on first setup (downloading Electron binaries).
call npm install
if errorlevel 1 (
  echo [NOTICE] Standard install encountered a conflict. Retrying with --legacy-peer-deps...
  call npm install --legacy-peer-deps
)
if errorlevel 1 goto NPM_ERROR
echo [OK] Dependencies installed successfully.
echo.

:BUILD_WEB
:: Step 3: Build web assets into dist/
echo [Step 3/4] Compiling React + Vite production bundle (dist/)...
call npm run build
if errorlevel 1 goto BUILD_ERROR
echo [OK] Web bundle built in dist/.
echo.

:BUILD_EXE
:: Step 4: Package Windows Installer & Portable .exe
echo [Step 4/4] Packaging Windows .exe via electron-builder...
if exist "icon.ico" (
  echo [OK] Custom icon detected: icon.ico ^(project root^)
) else if exist "build\icon.ico" (
  echo [OK] Custom icon detected: build\icon.ico
) else (
  echo [INFO] No custom icon.ico found in root or build\ - using default Electron icon.
  echo       Place a 256x256+ "icon.ico" in the project root or build\icon.ico to customize.
)
echo Note: Close any running instance of ReZero Completionist Tracker first.
echo.
call node "node_modules\electron-builder\cli.js" --win
if errorlevel 1 goto EXE_ERROR

echo.
echo =======================================================================
echo  [SUCCESS] Windows .exe build completed!
echo.
echo  Check the 'release\' folder for your executables:
echo   - ReZero Completionist Tracker-Setup-1.0.0.exe   (Windows Installer)
echo   - ReZero Completionist Tracker-Portable-1.0.0.exe (Standalone Portable)
echo   - release\win-unpacked\                            (Unpacked folder)
echo =======================================================================
echo.

if exist "release\" (
  echo Opening the release\ folder in Windows Explorer...
  start "" explorer "release"
)

echo Press any key to exit...
pause >nul
exit /b 0

:NO_NODE
color 0C
echo.
echo [ERROR] Node.js / npm is NOT installed or not in your system PATH.
echo.
echo 1. Download Node.js (LTS v18+) from https://nodejs.org/
echo 2. Run the installer and make sure "Add to PATH" is checked.
echo 3. Re-open Command Prompt and run build_exe.bat again.
echo.
pause
exit /b 1

:NPM_ERROR
color 0C
echo.
echo [ERROR] npm install failed. Check your internet connection and retry.
echo.
pause
exit /b 1

:BUILD_ERROR
color 0C
echo.
echo [ERROR] Vite production build failed. Check the error output above.
echo.
pause
exit /b 1

:EXE_ERROR
color 0C
echo.
echo [ERROR] electron-builder failed to package the .exe.
echo Tips:
echo  - Make sure the app is not currently running in the background.
echo  - If Windows Defender/Antivirus locks a file in release\, delete release\ and retry.
echo  - Run Command Prompt as Administrator if symlink creation fails.
echo.
pause
exit /b 1
