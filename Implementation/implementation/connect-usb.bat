@echo off
echo ========================================================
echo   Connecting Mobile Phone to OptiPulse via USB Reverse Port
echo ========================================================
set ADB_PATH=C:\Users\priya\AppData\Local\Android\Sdk\platform-tools\adb.exe

if not exist "%ADB_PATH%" (
    where adb >nul 2>&1
    if %errorlevel% neq 0 (
        echo [ERROR] adb.exe not found. Ensure Android SDK platform-tools is installed.
        pause
        exit /b 1
    )
    set ADB_PATH=adb
)

echo Checking for connected Android devices...
"%ADB_PATH%" devices

echo Forwarding port 8000 from mobile phone to PC...
"%ADB_PATH%" reverse tcp:8000 tcp:8000

if %errorlevel% equ 0 (
    echo [SUCCESS] USB reverse tunnel established!
    echo Mobile phone can now connect to backend via: http://localhost:8000
) else (
    echo [NOTICE] If no device was listed, connect your phone with USB and enable USB Debugging.
)
pause
