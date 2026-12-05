@echo off
setlocal
cd /d "%~dp0.."
if not exist data mkdir data
echo [%date% %time%] Iniciando sincronizacao... >> data\sync.log
npm run sync:ytjobs >> data\sync.log 2>&1
set CODE=%ERRORLEVEL%
echo [%date% %time%] Finalizado com codigo %CODE% >> data\sync.log
exit /b %CODE%