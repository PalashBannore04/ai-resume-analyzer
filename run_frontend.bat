@echo off
TITLE AI Resume Analyzer - Frontend Server
echo ==========================================================
echo Starting AI Resume Analyzer - Vite React Frontend
echo ==========================================================

cd /d "%~dp0frontend"

if not exist node_modules (
    echo [INFO] Installing frontend dependencies...
    call npm install
)

echo Starting Vite development server on http://localhost:5173 ...
npm run dev

pause

