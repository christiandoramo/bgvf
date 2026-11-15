# Claude Code (modo A — melhor experiência)

## Instalação do ambiente (uma vez)
```bash
cd motion-studio-pack
./setup.sh            # Windows: .\setup.ps1
```
Instala `engine/node_modules` (Playwright), tenta baixar o Chromium, baixa as fontes locais e roda o `doctor`.

## Uso
```bash
claude --model claude-opus-5-5          # depois /model → effort: xhigh (novos filmes) ou max
```
Dentro do Claude Code:
- **`/video <pedido>`** — fluxo completo (inputs → plano → stills → rascunho → crítica → som → final). Ex.: `/video short 9:16 de 45 s sobre por que o Mar Morto faz a gente boiar, estilo explainer vetor plano, voz edge-tts`
- **`/critique <projeto>`** — roda `snap`/`check` e faz a passada de crítica de 7 eixos.
- **`/render <projeto> [draft|final]`** — render + checagem.
- A **skill `motion-reel`** (em `.claude/skills/`) é invocada automaticamente quando você pede vídeo/showreel/explainer/short/intro.
- `CLAUDE.md` carrega `AGENTS.md` em toda sessão (as regras valem sem repetir).

## Dicas
- **Esforço:** o Opus 5.5 usa *medium* por padrão. Os one-shots virais rodaram em **xhigh/max**. "Vá com tudo" (go all out) empilha.
- **Uma sessão por marca/série.** O motor e o sintetizador já existem na 2ª peça.
- **Vídeos longos:** peça `docs/ANIMATION_GUIDE.md` e divisão por capítulos; use subagentes (um por capítulo).
- **Permissões:** o fluxo usa `node`, `ffmpeg`, `python` e escreve em `projects/`. Se quiser menos prompts de permissão, use a skill `fewer-permission-prompts` depois da primeira rodada.
- **Skill global:** para usar em qualquer pasta, copie `.claude/skills/motion-reel` para `~/.claude/skills/` e defina `MOTION_STUDIO_HOME` com o caminho do pack (a skill usa essa variável).
- **Plugin de canvas do estudo (opcional):** `claude plugin marketplace add buildwithhanif/claude-animation-skill` — não é necessário: o motor do pack já cobre a rota A.

## Frameworks (rota B, só se pedir explicitamente)
```bash
npx skills add remotion-dev/skills        # /remotion-create, /remotion-render
npx skills add heygen-com/hyperframes     # /hyperframes
```
Por padrão o Opus ignora frameworks e escreve `index.html` + Playwright — **diga explicitamente** se quiser Remotion/HyperFrames.
