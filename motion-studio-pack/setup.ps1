# setup.ps1 — prepara o Motion Studio no Windows.  Uso:  .\setup.ps1   (opcional: -InstallSkill para instalar a skill globalmente)
param([switch]$InstallSkill)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location (Join-Path $root 'engine')

Write-Host "`n== Motion Studio: setup ==" -ForegroundColor Cyan
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host "✘ Node.js não encontrado. Instale: winget install OpenJS.NodeJS.LTS" -ForegroundColor Red; exit 1 }
if (-not (Get-Command ffmpeg -ErrorAction SilentlyContinue)) { Write-Host "✘ ffmpeg não encontrado. Instale: winget install Gyan.FFmpeg  (depois reabra o terminal)" -ForegroundColor Red; exit 1 }

Write-Host "→ npm install (Playwright)"; npm install --no-audit --no-fund | Out-Null

# só baixa o Chromium se nenhum navegador utilizável for encontrado
node -e "import('./tools/lib.mjs').then(async m=>{try{const b=await m.launch();await b.close();process.exit(0)}catch(e){process.exit(1)}})"
if ($LASTEXITCODE -ne 0) { Write-Host "→ baixando Chromium (npx playwright install chromium)"; npx playwright install chromium } else { Write-Host "✔ navegador já disponível (Chromium/Chrome)" }

Write-Host "→ fontes locais (opcional, precisa de internet)"
try { node tools/fetch-fonts.mjs | Out-Null; Write-Host "✔ fontes baixadas" } catch { Write-Host "○ pulou as fontes (usa fontes do sistema)" }

if ($InstallSkill) {
  $dst = Join-Path $HOME '.claude\skills\motion-reel'; New-Item -ItemType Directory -Force $dst | Out-Null
  Copy-Item (Join-Path $root '.claude\skills\motion-reel\*') $dst -Recurse -Force
  [Environment]::SetEnvironmentVariable('MOTION_STUDIO_HOME', $root, 'User'); Write-Host "✔ skill instalada em $dst  (MOTION_STUDIO_HOME=$root)"
}

node tools/doctor.mjs
Write-Host "`nPróximo passo: abra seu agente NESTA pasta e cole o MASTER_PROMPT.md.  Teste rápido:  node tools/render.mjs ../examples/01-reel-9x16 --draft`n" -ForegroundColor Green
