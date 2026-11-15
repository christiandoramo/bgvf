#!/usr/bin/env bash
# setup.sh — prepara o Motion Studio (macOS/Linux/WSL).  Uso: ./setup.sh [--install-skill]
set -e
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT/engine"
echo; echo "== Motion Studio: setup =="
command -v node >/dev/null || { echo "✘ Node.js não encontrado (instale Node 18+: https://nodejs.org)"; exit 1; }
command -v ffmpeg >/dev/null || { echo "✘ ffmpeg não encontrado (brew install ffmpeg | sudo apt install ffmpeg)"; exit 1; }
echo "→ npm install (Playwright)"; npm install --no-audit --no-fund >/dev/null
if node -e "import('./tools/lib.mjs').then(async m=>{try{const b=await m.launch();await b.close();process.exit(0)}catch(e){process.exit(1)}})"; then
  echo "✔ navegador já disponível (Chromium/Chrome)"
else
  echo "→ baixando Chromium (npx playwright install chromium)"; npx playwright install chromium
fi
echo "→ fontes locais (opcional, precisa de internet)"
node tools/fetch-fonts.mjs >/dev/null 2>&1 && echo "✔ fontes baixadas" || echo "○ pulou as fontes (usa fontes do sistema)"
if [ "$1" = "--install-skill" ]; then
  mkdir -p "$HOME/.claude/skills/motion-reel" && cp -R "$ROOT/.claude/skills/motion-reel/." "$HOME/.claude/skills/motion-reel/"
  echo "✔ skill instalada em ~/.claude/skills/motion-reel — adicione ao seu shell: export MOTION_STUDIO_HOME=\"$ROOT\""
fi
node tools/doctor.mjs
echo; echo "Próximo passo: abra seu agente NESTA pasta e cole o MASTER_PROMPT.md. Teste rápido: node tools/render.mjs ../examples/01-reel-9x16 --draft"
