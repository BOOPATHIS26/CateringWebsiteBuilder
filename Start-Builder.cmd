@echo off
setlocal
cd /d "%~dp0"
where python >nul 2>nul || (echo Python is required. See README.md. & goto fail)
where npm.cmd >nul 2>nul || (echo Node.js and npm are required. See README.md. & goto fail)
if not exist ".builder-venv\Scripts\python.exe" (
  python -m venv .builder-venv || goto fail
)
".builder-venv\Scripts\python.exe" -c "import fastapi, uvicorn, PIL, multipart, jsonschema" >nul 2>nul || (
  ".builder-venv\Scripts\python.exe" -m pip install -r builder_api\requirements.txt || goto fail
)
if not exist "frontend\node_modules\vite\bin\vite.js" (
  call npm.cmd --prefix frontend ci || goto fail
)
call npm.cmd --prefix frontend run build:dashboard || goto fail
if "%~1"=="--no-browser" (
  ".builder-venv\Scripts\python.exe" -m builder_api --no-browser
) else (
  ".builder-venv\Scripts\python.exe" -m builder_api
)
if errorlevel 1 goto fail
exit /b 0
:fail
echo The builder could not start. Review the message above.
pause
exit /b 1
