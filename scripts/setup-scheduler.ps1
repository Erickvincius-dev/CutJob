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
"[{0}] Iniciando sincronizacao..." -f (Get-Date) | Out-File -FilePath $log -Append -Encoding utf8
$output = & "NPM_PATH" run sync:ytjobs 2>&1
$code = $LASTEXITCODE
$output | Out-File -FilePath $log -Append -Encoding utf8
"[{0}] Finalizado com codigo {1}" -f (Get-Date), $code | Out-File -FilePath $log -Append -Encoding utf8
exit $code
'@
$workerContent = $workerContent.Replace('NPM_PATH', $npm)
Set-Content -Path $worker -Value $workerContent -Encoding UTF8

$taskName = "CUTJOB Sync"
$action = New-ScheduledTaskAction -Execute "powershell.exe" -Argument "-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$worker`"" -WorkingDirectory $project
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(1) -RepetitionInterval (New-TimeSpan -Minutes 30) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -DontStopOnIdleEnd -ExecutionTimeLimit (New-TimeSpan -Minutes 15) -MultipleInstances IgnoreNew

Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Description "Sincroniza o CUTJOB (YT Jobs) a cada 30 minutos, em background oculto." -Force | Out-Null

Write-Host "Tarefa '$taskName' atualizada: a cada 30 minutos, janela oculta."
Write-Host "Log: $project\data\sync.log"
Write-Host "Remover com: powershell -File `"$PSScriptRoot\remove-scheduler.ps1`""