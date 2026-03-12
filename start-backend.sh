#!/usr/bin/env bash
# 启动后端开发服务器

set -e

cd "$(dirname "$0")/backend"

echo "Starting backend development server..."
echo "API will be available at: http://localhost:8000"
echo "API docs will be available at: http://localhost:8000/docs"
echo ""

python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
