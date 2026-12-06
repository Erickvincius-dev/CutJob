<#
.SYNOPSIS
Commit, branch e push do projeto CUTJOB com bloqueio de arquivos sensíveis.

.DESCRIPTION
Cria ou usa a branch informada, atualiza o bloco de status do README, roda
TypeScript/build (opcional), adiciona os arquivos, bloqueia .env/.env.local,
bancos SQLite, logs, tsbuildinfo e HTMLs de exportação, faz o commit, faz push
com upstream e abre um PR com gh quando estiver autenticado.

Não usa force push. Se o branch já existir no remoto e divergir, o push falha
e você resolve com git pull --rebase.

.PARAMETER Message
Mensagem do commit (obrigatória).

.PARAMETER Branch
Branch de trabalho. Padrão: chore/update-AAAAAAAMMDD-HHmm.

.PARAMETER DirectToMain
Permite push direto na main. Nesse caso use -Branch main ou omita -Branch.

.PARAMETER NoPush
Só prepara/commita localmente, sem push nem PR.

.PARAMETER NoPr
Não abre PR mesmo quando faz push.

.PARAMETER SkipChecks
Pula npx tsc --noEmit e npm run build.

.EXAMPLE
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\github-sync.ps1 -Message "feat: filtro" -Branch "feat/filtro"
#>
[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$Message,

  [string]$Branch,

  [switch]$DirectToMain,

  [switch]$NoPush,

  [switch]$NoPr,

  [switch]$SkipChecks
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Fail {
  param([string]$Text)
  Write-Host "ERRO: $Text" -ForegroundColor Red
  exit 1
}

function Get-SensitivePath {
  param([string[]]$Paths)

  $patterns = @(
    '^\.env$',
    '^\.env\.(local|development|dev|production|prod|secrets?|credentials?)$',
    '^data/.*\.db($|-journal|-shm|-wal)?$',
    '\.log$',
    '\.tsbuildinfo$',
    '^(admin|filter|home|job)\.html$',
    '^data/home\.html$'
  )

  $Paths | Where-Object {
    $path = $_
    $patterns | Where-Object { $path -match $_ }
  }
}

# 1. Repositório e remote
git rev-parse --is-inside-work-tree *> $null
if ($LASTEXITCODE -ne 0) { Fail 'Execute este script dentro do repositório Git.' }

git remote get-url origin *> $null
if ($LASTEXITCODE -ne 0) { Fail 'Remote origin não configurado.' }

$tracked = @(git ls-files)
$trackedSensitive = @(Get-SensitivePath -Paths $tracked)
if ($trackedSensitive.Count -gt 0) {
  Fail "Arquivo(s) sensível/temporário(s) já estão rastreados: $($trackedSensitive -join ', '). Use git rm --cached e adicione ao .gitignore."
}

# 2. Branch e versão
$current = (git branch --show-current)
$baseBranch = $Branch
if (-not $baseBranch) {
  if ($DirectToMain) { $baseBranch = 'main' }
  else { $baseBranch = "chore/update-$(Get-Date -Format 'yyyyMMdd-HHmm')" }
}

if ($DirectToMain -and $baseBranch -ne 'main') {
  Fail 'Com -DirectToMain, use -Branch main (ou omita -Branch).'
}
if ($baseBranch -eq 'main' -and -not $DirectToMain) {
  Fail 'Para mexer na main, use -DirectToMain. Para uma branch, informe -Branch.'
}

$newVersion = node -e "const p=require('./package.json').version.split('-')[0].split('.'); p[2]=String(Number(p[2])+1); console.log(p.join('.'))"
$newVersion = $newVersion.Trim()
if ($DirectToMain) { $targetBranch = 'main' } else { $targetBranch = "$baseBranch-v$newVersion" }

if ($targetBranch -ne $current) {
  git show-ref --verify --quiet "refs/heads/$targetBranch"
  if ($LASTEXITCODE -eq 0) {
    git switch $targetBranch
  }
  else {
    git ls-remote --exit-code --heads origin $targetBranch *> $null
    if ($LASTEXITCODE -eq 0) {
      git switch -c $targetBranch --track "origin/$targetBranch"
    }
    else {
      git switch -c $targetBranch
    }
  }
  if ($LASTEXITCODE -ne 0) { Fail "Não foi possível trocar para a branch $targetBranch." }
}

npm version $newVersion --no-git-tag-version --allow-same-version
if ($LASTEXITCODE -ne 0) { Fail 'Falha ao atualizar a versão em package.json.' }

# 3. Checks
if (-not $SkipChecks) {
  Write-Host 'Verificando TypeScript...' -ForegroundColor Cyan
  npx tsc --noEmit
  if ($LASTEXITCODE -ne 0) { Fail 'TypeScript falhou. Corrija antes de versionar.' }

  Write-Host 'Rodando build...' -ForegroundColor Cyan
  npm run build
  if ($LASTEXITCODE -ne 0) { Fail 'Build falhou. Corrija antes de versionar.' }
}

# 4. Status no README
$count = '?'
if (Test-Path 'data/cutjob.db') {
  $count = node scripts/count-jobs.cjs 2>$null
}
if (-not $count) { $count = '?' }

$block = "<!-- AUTOMATION-STATUS:START -->`n**Status automático:** branch ``$targetBranch`` · versão $newVersion · atualização $(Get-Date -Format 'yyyy-MM-dd HH:mm') · $count vagas ativas`n<!-- AUTOMATION-STATUS:END -->"
$readmePath = Join-Path $root 'README.md'
$readme = [System.IO.File]::ReadAllText($readmePath, (New-Object System.Text.UTF8Encoding($false)))

$readme = [regex]::Replace(
  $readme,
  '(<!-- AUTOMATION-STATUS:START -->.*?<!-- AUTOMATION-STATUS:END -->)',
  '',
  [System.Text.RegularExpressions.RegexOptions]::Singleline
)
$lf = [char]10
$titleIndex = $readme.IndexOf('# CUTJOB')
if ($titleIndex -ge 0) {
  $lineEnd = $readme.IndexOf($lf, $titleIndex)
  if ($lineEnd -lt 0) { $lineEnd = $readme.Length }
  $nextLineEnd = $readme.IndexOf($lf, $lineEnd + 1)
  if ($nextLineEnd -lt 0) { $nextLineEnd = $readme.Length }
  $crlf = [string][char]13 + [string][char]10
  $readme = $readme.Insert($lineEnd + 1, $crlf + $block + $crlf + $crlf)
}

[System.IO.File]::WriteAllText($readmePath, $readme, (New-Object System.Text.UTF8Encoding($false)))

# 5. Stage e bloqueio de sensíveis
git add -A
$staged = @(git diff --cached --name-only)
if ($staged.Count -eq 0) {
  Write-Host 'Nada para commitar.'
  exit 0
}

$blocked = @()
foreach ($line in @(git diff --cached --name-status)) {
  $parts = $line -split "`t", 2
  if ($parts.Count -lt 2) { continue }
  $status = $parts[0]
  $path = $parts[1]
  if ($status -eq 'D') { continue }
  $hits = @(Get-SensitivePath -Paths @($path))
  if ($hits.Count -gt 0) { $blocked += $path }
}
if ($blocked.Count -gt 0) {
  git reset -- $blocked | Out-Null
  Fail "Arquivo(s) sensível/temporário(s) desmarcado(s) e bloqueado(s): $($blocked -join ', ')"
}

# 6. Commit
git commit -m "[v$newVersion] $Message"
if ($LASTEXITCODE -ne 0) { Fail 'Commit falhou.' }

# 7. Push e tag
if (-not $NoPush) {
  Write-Host "Fazendo push de $targetBranch..." -ForegroundColor Cyan
  git push -u origin $targetBranch
  if ($LASTEXITCODE -ne 0) { Fail 'Push falhou. Autentique com gh auth login e tente novamente.' }

  $tag = "v$newVersion"
  git rev-parse -q --verify "refs/tags/$tag" *> $null
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Criando tag $tag..." -ForegroundColor Cyan
    git tag -a $tag -m "Versão $newVersion"
    git push origin $tag
    if ($LASTEXITCODE -ne 0) { Fail "Push da tag $tag falhou." }
  }
}

# 8. PR
if (-not $NoPr -and -not $DirectToMain -and -not $NoPush) {
  $gh = Get-Command gh -ErrorAction SilentlyContinue
  if (-not $gh) { $gh = 'C:\Program Files\GitHub CLI\gh.exe' }

  if (Test-Path $gh) {
    $auth = & $gh auth status 2>&1
    if ($LASTEXITCODE -eq 0) {
      $base = & $gh repo view --json defaultBranchRef --jq '.defaultBranchRef.name' 2>$null
      if ($base) {
        & $gh pr create --base $base --head $targetBranch --title "[v$newVersion] $Message" --body "Atualização automática via scripts/github-sync.ps1.`n`nVersão: $newVersion`nBranch: $targetBranch`nTag: v$newVersion`nMensagem: $Message"
      }
    }
  }
}

Write-Host "Pronto: commit em $targetBranch (versão $newVersion)." -ForegroundColor Green
if (-not $NoPush) { Write-Host "Push concluído para origin/$targetBranch e tag v$newVersion." -ForegroundColor Green }