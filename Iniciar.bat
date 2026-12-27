@echo off
setlocal
title Mesa Virtual do Mestre

cd /d "%~dp0"

echo ========================================
echo       MESA VIRTUAL DO MESTRE
echo ========================================
echo.

if not exist "package.json" (
    echo ERRO: package.json nao foi encontrado.
    echo Extraia o projeto completo e execute este arquivo na pasta principal.
    echo Pasta atual: %CD%
    pause
    exit /b 1
)

where node >nul 2>nul
if errorlevel 1 (
    echo ERRO: Node.js nao foi encontrado.
    echo Instale o Node.js LTS em https://nodejs.org/
    pause
    exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
    echo ERRO: npm nao foi encontrado. Reinstale o Node.js LTS.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Instalando dependencias...
    call npm.cmd install
    if errorlevel 1 (
        echo ERRO: falha ao instalar dependencias.
        pause
        exit /b 1
    )
)

echo Iniciando o servidor em uma janela separada...
start "Mesa Virtual - Servidor" /D "%~dp0" cmd /k "npm.cmd run dev -- --host 127.0.0.1 --strictPort"

echo Aguardando o servidor responder...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$url='http://localhost:5173/'; for($i=0;$i -lt 45;$i++){ try { $r=Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 2; if($r.StatusCode -ge 200){ Start-Process $url; exit 0 } } catch {} ; Start-Sleep -Seconds 1 }; exit 1"
if errorlevel 1 (
    echo.
    echo ERRO: o servidor nao respondeu em http://localhost:5173/
    echo Confira a janela 'Mesa Virtual - Servidor' para ver a mensagem de erro.
    pause
    exit /b 1
)

echo.
echo A Mesa Virtual foi aberta no navegador.
echo Para encerrar, feche a janela 'Mesa Virtual - Servidor'.
pause
