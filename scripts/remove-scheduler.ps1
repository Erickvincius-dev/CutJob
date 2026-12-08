foreach ($taskName in @("CUTJOB Sync", "CUTJOB Backup", "CUTJOB Health")) {
  $task = Get-ScheduledTask -TaskName $taskName -ErrorAction SilentlyContinue
  if (-not $task) {
    Write-Host "Tarefa '$taskName' nao encontrada."
    continue
  }

  Unregister-ScheduledTask -TaskName $taskName -Confirm:$false
  Write-Host "Tarefa '$taskName' removida."
}