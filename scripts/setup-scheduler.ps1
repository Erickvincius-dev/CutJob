$ErrorActionPreference = "Stop"

$project = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$npm = (Get-Command npm.cmd -ErrorAction SilentlyContinue).Source
if (-not $npm) {
  $npm = (Get-Command npm -ErrorAction SilentlyContinue).Source
}
if (-not $npm) {
  throw "npm nao encontrado no PATH. Instale o Node.js e rode este script novamente."
}

$worker = Join-Path $PSScriptRoot "sync-worker-task.ps1"
$workerContent = @'
$ErrorActionPreference = "Continue"
$project = Split-Path $PSScriptRoot -Parent
Set-Location $project
$log = Join-Path $project "data\sync.log"
if (-not (Test-Path (Join-Path $project "data"))) {
  New-Item -ItemType Directory -Path (Join-Path $project "data") | Out-Null
}

$startedAt = Get-Date
$sources = New-Object System.Collections.Generic.List[object]
function Run-Source($name, $script) {
  $output = & "NPM_PATH" run $script 2>&1
  $code = $LASTEXITCODE
  $output | Out-File -FilePath $log -Append -Encoding utf8
  "[{0}] {1} finalizado com codigo {2}" -f (Get-Date), $name, $code | Out-File -FilePath $log -Append -Encoding utf8
  [pscustomobject]@{ name = $name; script = $script; exitCode = $code; ok = ($code -eq 0) }
}
"[{0}] Iniciando sincronizacao..." -f (Get-Date) | Out-File -FilePath $log -Append -Encoding utf8
$sources.Add((Run-Source "ytjobs" "sync:ytjobs")) | Out-Null
$sources.Add((Run-Source "discord" "sync:discord")) | Out-Null
$sources.Add((Run-Source "x" "sync:x")) | Out-Null
$exitCode = if ($sources | Where-Object { -not $_.ok }) { 1 } else { 0 }

$status = [pscustomobject]@{
  startedAt = $startedAt.ToString("o")
  finishedAt = (Get-Date).ToString("o")
  exitCode = $exitCode
  ok = ($exitCode -eq 0)
  sources = $sources
}
[System.IO.File]::WriteAllText((Join-Path $project "data/sync-status.json"), ($status | ConvertTo-Json -Compress), (New-Object System.Text.UTF8Encoding($false)))
exit $exitCode
'@
$workerContent = $workerContent.Replace('NPM_PATH', $npm)
Set-Content -Path $worker -Value $workerContent -Encoding UTF8

$taskName = "CUTJOB Sync"
$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$worker`"" -WorkingDirectory $project
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 30) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -DontStopOnIdleEnd -ExecutionTimeLimit (New-TimeSpan -Minutes 15) -MultipleInstances IgnoreNew

Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Description "Sincroniza o CUTJOB (YT Jobs) a cada 30 minutos, em background oculto." -Force | Out-Null

$backupWorker = Join-Path $PSScriptRoot "backup-worker-task.ps1"
$backupWorkerContent = @'
$ErrorActionPreference = "Continue"
$project = Split-Path $PSScriptRoot -Parent
Set-Location $project
$log = Join-Path $project "data/backup.log"
if (-not (Test-Path (Join-Path $project "data"))) {
  New-Item -ItemType Directory -Path (Join-Path $project "data") | Out-Null
}
$output = & "NPM_PATH" run backup:db 2>&1
$code = $LASTEXITCODE
$output | Out-File -FilePath $log -Append -Encoding utf8
"[{0}] Finalizado com codigo {1}" -f (Get-Date), $code | Out-File -FilePath $log -Append -Encoding utf8
exit $code
'@
$backupWorkerContent = $backupWorkerContent.Replace('NPM_PATH', $npm)
Set-Content -Path $backupWorker -Value $backupWorkerContent -Encoding UTF8

$healthWorker = Join-Path $PSScriptRoot "health-worker-task.ps1"
$healthWorkerContent = @'
$ErrorActionPreference = "Continue"
$project = Split-Path $PSScriptRoot -Parent
Set-Location $project
$log = Join-Path $project "data/health.log"
if (-not (Test-Path (Join-Path $project "data"))) {
  New-Item -ItemType Directory -Path (Join-Path $project "data") | Out-Null
}
$output = & "NPM_PATH" run check:health 2>&1
$code = $LASTEXITCODE
$output | Out-File -FilePath $log -Append -Encoding utf8
"[{0}] Finalizado com codigo {1}" -f (Get-Date), $code | Out-File -FilePath $log -Append -Encoding utf8
exit $code
'@
$healthWorkerContent = $healthWorkerContent.Replace('NPM_PATH', $npm)
Set-Content -Path $healthWorker -Value $healthWorkerContent -Encoding UTF8

$backupAction = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$backupWorker`"" -WorkingDirectory $project
$backupTrigger = New-ScheduledTaskTrigger -Daily -At "03:00"
$backupSettings = New-ScheduledTaskSettingsSet -StartWhenAvailable -DontStopOnIdleEnd -ExecutionTimeLimit (New-TimeSpan -Minutes 10) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName "CUTJOB Backup" -Action $backupAction -Trigger $backupTrigger -Settings $backupSettings -Description "Faz backup diário do SQLite do CUTJOB." -Force | Out-Null

$healthAction = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$healthWorker`"" -WorkingDirectory $project
$healthTrigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddHours(1) -RepetitionInterval (New-TimeSpan -Hours 6) -RepetitionDuration (New-TimeSpan -Days 3650)
$healthSettings = New-ScheduledTaskSettingsSet -StartWhenAvailable -DontStopOnIdleEnd -ExecutionTimeLimit (New-TimeSpan -Minutes 5) -MultipleInstances IgnoreNew
Register-ScheduledTask -TaskName "CUTJOB Health" -Action $healthAction -Trigger $healthTrigger -Settings $healthSettings -Description "Confere saúde, backups e sincronização do CUTJOB a cada 6 horas." -Force | Out-Null

Write-Host "Tarefas 'CUTJOB Backup' (03:00) e 'CUTJOB Health' (a cada 6h) atualizadas."
Write-Host "Logs: data/sync.log, data/backup.log, data/health.log"
Write-Host "Status: data/sync-status.json · Saúde: data/health.json"
Write-Host "Tarefa '$taskName' atualizada: a cada 30 minutos, janela oculta."
Write-Host "Log: $project\data\sync.log"
Write-Host "Remover com: powershell -File `"$PSScriptRoot\remove-scheduler.ps1`""