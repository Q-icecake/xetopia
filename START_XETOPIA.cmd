@echo off
setlocal
cd /d "%~dp0"
node "game\server.mjs"
if errorlevel 1 pause
