#!/bin/bash
set -e

echo "=== Контроль исполнения поручений ==="
echo ""

# Install deps if needed
if [ ! -d "backend/node_modules" ]; then
  echo "Установка зависимостей бэкенда..."
  cd backend && npm install && cd ..
fi

if [ ! -d "frontend/node_modules" ]; then
  echo "Установка зависимостей фронтенда..."
  cd frontend && npm install && cd ..
fi

# Build frontend
echo "Сборка фронтенда..."
cd frontend && npm run build && cd ..

# Start backend
echo ""
echo "Запуск сервера на http://localhost:3001"
echo "Нажмите Ctrl+C для остановки."
echo ""
cd backend && node src/index.js
