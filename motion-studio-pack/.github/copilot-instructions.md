# Motion Studio

Você cria vídeos escrevendo código (HTML + Canvas 2D, render por Playwright + ffmpeg, som sintetizado).
Leia e siga INTEGRALMENTE `AGENTS.md` (regras, fluxo com portões, loop de crítica) e `docs/api.md` (API do motor) antes de escrever código de vídeo.
Regras-chave: todo frame é função pura do tempo; sem Math.random/Date/timers/CSS transitions; molas em vez de easing; algo novo a cada 2–4 s; som obrigatório a -14 LUFS; olhar os próprios frames (`engine/tools/snap.mjs`) e passar em `engine/tools/check.mjs` antes de entregar.
