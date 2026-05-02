#!/bin/bash

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
BACKEND_PID=""
FRONTEND_PID=""

cleanup() {
  echo ""
  echo "🛑 停止所有服务..."
  [ -n "$BACKEND_PID" ] && kill "$BACKEND_PID" 2>/dev/null
  [ -n "$FRONTEND_PID" ] && kill "$FRONTEND_PID" 2>/dev/null
  exit 0
}
trap cleanup INT TERM

echo "🚀 启动 Claude Code 源码分析网站..."
echo ""

# 检查 venv
if [ ! -f "$SCRIPT_DIR/backend/.venv/bin/python" ]; then
  echo "❌ 未找到 Python 虚拟环境，请先执行："
  echo "   cd backend && python3 -m venv .venv && .venv/bin/pip install -r requirements.txt"
  exit 1
fi

# 检查端口占用
for port in 5001 5173; do
  if lsof -i :"$port" -sTCP:LISTEN -t >/dev/null 2>&1; then
    echo "❌ 端口 $port 已被占用，请先释放或修改配置"
    exit 1
  fi
done

# 启动后端
echo "📦 启动 Flask 后端 (端口 5001)..."
cd "$SCRIPT_DIR/backend"
.venv/bin/python app.py &
BACKEND_PID=$!

# 等待后端就绪
echo -n "   等待后端就绪"
for i in $(seq 1 20); do
  if curl -s http://localhost:5001/api/overview >/dev/null 2>&1; then
    echo " ✓"
    break
  fi
  if [ "$i" -eq 20 ]; then
    echo " ✗ 后端启动超时"
    cleanup
    exit 1
  fi
  sleep 0.5
  echo -n "."
done

# 启动前端
echo "🎨 启动 Vite 前端 (端口 5173)..."
cd "$SCRIPT_DIR/frontend"
npx vite --host &
FRONTEND_PID=$!

echo ""
echo "✅ 服务已启动:"
echo "   前端: http://localhost:5173"
echo "   后端: http://localhost:5001"
echo ""
echo "按 Ctrl+C 停止所有服务"

wait
