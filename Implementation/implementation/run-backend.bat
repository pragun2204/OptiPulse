@echo off
echo ========================================================
echo   Starting OptiPulse Backend on 0.0.0.0:8000
echo   Accessible from PC and Mobile at: http://192.168.31.199:8000
echo ========================================================
cd /d "%~dp0"
.\venv\Scripts\python.exe -m uvicorn backend.api:app --host 0.0.0.0 --port 8000 --reload
pause
