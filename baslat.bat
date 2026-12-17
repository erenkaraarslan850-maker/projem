@echo off
chcp 65001 >nul
echo Tamag'in Golgesi baslatiliyor...
start "" http://127.0.0.1:4173
node "%~dp0server.js"
pause
