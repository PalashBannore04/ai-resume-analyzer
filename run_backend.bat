@echo off
TITLE AI Resume Analyzer - Backend Server
echo ==========================================================
echo Starting AI Resume Analyzer - FastAPI Backend on Windows
echo ==========================================================

cd /d "%~dp0backend"

if not exist venv (
    echo [ERROR] Virtual environment 'venv' not found!
    echo Please create it first using: python -m venv venv
    pause
    exit /b 1
)

echo Activating virtual environment...
call venv\Scripts\activate.bat

echo Checking/creating .env if missing...
if not exist .env (
    echo Copying .env.example to .env ...
    copy .env.example .env
)

echo Starting Uvicorn server on http://localhost:8000 ...
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000

pause

