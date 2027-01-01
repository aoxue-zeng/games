@echo off
chcp 65001 >nul
title 火柴人PK · 局域网联机服务
cd /d "%~dp0"
where node >nul 2>nul || (
  echo [!] 需要先安装 Node.js 18 或更新版本: https://nodejs.org/
  pause
  exit /b
)
echo 正在启动火柴人PK联机服务...
start "" cmd /c "timeout /t 2 >nul & start http://127.0.0.1:41736/"
node pk-server.cjs
pause
