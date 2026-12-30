@echo off
chcp 65001 >nul
title AndesAdmin (Rust) - Servidor LAN (0.0.0.0:8000)
echo ==========================================================
echo   INICIANDO SERVIDOR ANDESADMIN (LARAVEL RUST) EN RED LAN
echo ==========================================================
echo.
echo  Escuchando en: http://0.0.0.0:8000 (LAN: http://192.168.99.134:8000)
echo  (No cierres esta ventana mientras uses el agente)
echo.
cd /d "%~dp0.."

if exist "target\release\RustAndes.exe" (
    "target\release\RustAndes.exe" serve --host=0.0.0.0 --port=8000
    goto :end
)

where laravel >nul 2>&1
if %errorlevel%==0 (
    laravel serve --host=0.0.0.0 --port=8000
    goto :end
)

cargo run -- serve --host=0.0.0.0 --port=8000

:end
echo.
pause
