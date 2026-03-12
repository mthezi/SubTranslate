@echo off
REM 启动后端开发服务器 (Windows)

cd /d "%~dp0backend"

echo Starting backend development server...
echo API will be available at: http://localhost:8000
echo API docs will be available at: http://localhost:8000/docs
echo.

python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
