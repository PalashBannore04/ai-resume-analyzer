@echo off
TITLE AI Resume Analyzer - Push to GitHub
echo ==========================================================
echo Pushing AI Resume Analyzer to GitHub (PalashBannore04)
echo ==========================================================

cd /d "%~dp0"

echo [1/3] Checking Git status...
git status -s

echo.
set /p REPO_NAME="Enter your GitHub repository name [default: ai-resume-analyzer]: "
if "%REPO_NAME%"=="" set REPO_NAME=ai-resume-analyzer

set REMOTE_URL=https://github.com/PalashBannore04/%REPO_NAME%.git
echo [2/3] Configuring remote origin to: %REMOTE_URL%

git remote remove origin 2>nul
git remote add origin %REMOTE_URL%
git branch -M main

echo.
echo [3/3] Pushing main branch to GitHub...
git push -u origin main

if %ERRORLEVEL% equ 0 (
    echo.
    echo ==========================================================
    echo SUCCESS! Your project is now live on GitHub:
    echo https://github.com/PalashBannore04/%REPO_NAME%
    echo ==========================================================
) else (
    echo.
    echo [ERROR] Push failed. Make sure you created the repository at:
    echo https://github.com/new
    echo with the name: %REPO_NAME%
)

pause

