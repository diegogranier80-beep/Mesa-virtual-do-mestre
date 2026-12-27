@echo off
setlocal
title Mesa Virtual do Mestre

REM Entra automaticamente na pasta onde este arquivo esta.
cd /d "%~dp0"

echo ========================================
echo       MESA VIRTUAL DO MESTRE
echo ========================================
echo.

REM Verifica se o Node.js e o npm estao instalados.
where node >nul 2>nul
if errorlevel 1 (
    echo ERRO: Node.js nao foi encontrado.
    echo Instale o Node.js LTS em https://nodejs.org/
    echo Depois, feche e abra este arquivo novamente.
    pause
    exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
    echo ERRO: npm.cmd nao foi encontrado.
    echo Reinstale o Node.js LTS e tente novamente.
    pause
    exit /b 1
)

REM Instala as dependencias apenas na primeira execucao.
if not exist "node_modules" (
    echo Instalando as dependencias. Aguarde...
    call npm.cmd install
    if errorlevel 1 (
        echo.
        echo ERRO: Nao foi possivel instalar as dependencias.
        pause
        exit /b 1
    )
)

echo.
echo Iniciando a Mesa Virtual do Mestre...
echo Quando o Vite mostrar o endereco Local, abra-o no navegador.
echo Para encerrar, feche esta janela ou pressione Ctrl+C.
echo.

call npm.cmd run dev

echo.
echo O servidor foi encerrado.
pause
