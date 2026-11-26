@echo off
echo ========================================================
echo   OptiPulse Mobile APK Builder
echo ========================================================
cd /d "%~dp0frontend"

echo [1/3] Building Frontend Web Assets...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Frontend build failed.
    pause
    exit /b 1
)

echo [2/3] Syncing Assets to Android Native Project...
call npx cap sync android
if %errorlevel% neq 0 (
    echo [ERROR] Capacitor sync failed.
    pause
    exit /b 1
)

echo [3/3] Compiling Android APK with Gradle...
cd android
call gradlew.bat assembleDebug
if %errorlevel% neq 0 (
    echo [ERROR] Gradle build failed.
    pause
    exit /b 1
)

echo ========================================================
echo   SUCCESS! APK Generated at:
echo   Implementation\implementation\frontend\android\app\build\outputs\apk\debug\app-debug.apk
echo ========================================================

set ADB_PATH=C:\Users\priya\AppData\Local\Android\Sdk\platform-tools\adb.exe
if not exist "%ADB_PATH%" set ADB_PATH=adb

where "%ADB_PATH%" >nul 2>&1
if %errorlevel% equ 0 (
    echo Checking for connected phone via USB...
    "%ADB_PATH%" devices | findstr /R "device$" >nul 2>&1
    if %errorlevel% equ 0 (
        echo Installing APK directly to your connected phone...
        "%ADB_PATH%" install -r app\build\outputs\apk\debug\app-debug.apk
        if %errorlevel% equ 0 (
            echo [SUCCESS] App successfully installed and updated on your phone!
        )
    ) else (
        echo [INFO] No phone connected via USB. You can manually copy the APK to your phone.
    )
)

pause
