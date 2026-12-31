@echo off
cd /d "%~dp0"
echo Starting Habit Tracker Book at http://127.0.0.1:3456 ...
start "" "http://127.0.0.1:3456"
node local-server.js
