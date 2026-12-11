@echo off
cd /d "%~dp0"
echo Starting Safesiri Safety Course Web App...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0start-server.ps1" -Port 8080
pause
