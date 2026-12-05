$ErrorActionPreference = "Stop"

$project = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$npm = (Get-Command npm.cmd -ErrorAction SilentlyContinue).Source
if (-not $npm) {
  $npm = (Get-Command npm -ErrorAction SilentlyContinue).Source
}
if (-not $npm) {
  throw "npm nao encontrado no PATH. Instale o Node.js e rode este script novamente."
}

$worker = Join-Path $PSScriptRoot "sync-worker-task.cmd"
$workerContent = @"
@echo off
setlocal
cd /d "%~dp0.."
if not exist data mkdir data
echo [%date% %time%] Iniciando sincronizacao... >> data\sync.log
"$npm" run sync:ytjobs >> data\sync.log 2>&1
set CODE=%ERRORLEVEL%
echo [%date% %time%] Finalizado com codigo %CODE% >> data\sync.log
exit /b %CODE%
"@
Set-Content -Path $worker -Value $workerContent -Encoding ASCII

$taskName = "CUTJOB Sync"
$action = New-ScheduledTaskAction -Execute "cmd.exe" -Argument "/c `"$worker`""
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 30) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -DontStopOnIdleEnd -ExecutionTimeLimit (New-TimeSpan -Minutes 15) -MultipleInstances IgnoreNew

Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Description "Sincroniza o CUTJOB (YT Jobs) a cada 30 minutos." -Force | Out-Null

Write-Host "Tarefa '$taskName' criada: a cada 30 minutos."
Write-Host "Log: $project\data\sync.log"
Write-Host "Remover com: powershell -File `"$PSScriptRoot\remove-scheduler.ps1`""