@echo off
setlocal
cd /d "%~dp0.."
if not exist data mkdir data
echo [%date% %time%] Iniciando sincronizacao... >> data\sync.log
"C:\Users\LITTL\AppData\Local\hermes\tools\npm-12.2.2-win32-x64\npm.cmd" run sync:ytjobs >> data\sync.log 2>&1
set CODE=%ERRORLEVEL%
echo [%date% %time%] Finalizado com codigo %CODE% >> data\sync.log
exit /b %CODE%
