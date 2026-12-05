# Pipeline Completo de Produção — Modelo *Audio-First / Voice Lock* (`D-023`)

Este guia define, etapa por etapa, **quem faz o quê** (Humano vs. IA Antigravity), **quais prompts usar**, **quais comandos a fábrica executa** e **como o sistema absorve variações reais de fala e ritmo sem quebrar o sincronismo**.

> [!IMPORTANT]
> **Por que o pipeline é *Audio-First* sem ASR (`D-023` e `D-025`)?**
> O texto em inglês **já existe antes da gravação** (e permanece o texto canônico). O que muda fisicamente quando você grava são os **tempos reais das falas e pausas**.
> Por isso, a fábrica **não usa IA de transcrição/ASR** (que erra palavras, encarece e gera over-engineering): ela extrai os timestamps exatos em `30 FPS` **diretamente dos dados sonoros** via `npm run voice:sync` — de forma flexível tanto em **gravação por blocos curtos** (`--manifest`, ideal para evitar erros de dicção) quanto em **take contínuo > 1 min** (`--script`, alinhando o texto conhecido sobre os vales reais de energia acústica na banda vocal). Só após travar os tempos (`Voice Lock`) são geradas as 16 legendas simultâneas e o `BeatManifest`.

---

## Fluxograma Ponta a Ponta (Humano + IA + Fábrica)

```mermaid
flowchart TD
    E1["1. Ideia & Roteiro Rascunho Oral\n(Humano: ideia em PT-BR -> IA: EN oral + guia fonético + treino)"]
    E2["2. Ensaio & Gravação em Blocos\n(Humano no Galaxy A14: roomtone + takes b01..bNN em voice-recordings/raw/)"]
    E3["3. Processamento Vocal & Conciliação do Texto\n(IA: voice:inspect + voice:process -14 LUFS + ouve takes e concilia texto falado)"]
    G3{"Gate Vocal 1-5\nTodas as notas >= 4,\nzero clipping, sentido íntegro?"}
    FIX3["Ajuste Pontual\n(Troca texto pelo que foi falado se claro,\nou regrava APENAS o bloco problemático)"]
    E4["4. Voice Lock & Extração de Tempos\n(IA: npm run voice:sync -> narration_master.wav + timing-map.json em 30 FPS)"]
    E5["5. Tradução 16 Idiomas (8+8) & BeatManifest\n(IA: traduz do texto travado + monta cenas 2D/PS1 3D usando timing-map.json)"]
    E6["6. Preview Visual, Animatic & Crítica\n(IA: cli validate + stills + frame-strips + animatic + render-draft -> Humano aprova ou pede ajustes)"]
    G6{"Visual 2D/3D, 16 Legendas\ne Scorecard >= 8/10 OK?"}
    E7["7. Render Final Determinístico, QA & Pacote\n(IA: cli render-final + cli qa + verify-video + cli package -> MP4 + SHA-256)"]

    E1 --> E2 --> E3 --> G3
    G3 -- "Não" --> FIX3 --> E2
    G3 -- "Sim (VOICE LOCK)" --> E4 --> E5 --> E6 --> G6
    G6 -- "Ajustar cenas/estilo" --> E5
    G6 -- "Sim" --> E7
```

---

## Mapa Detalhado de Entradas, Prompts, Processamento e Saídas

### Etapa 1 — Ideia e Kit de Pré-Produção Vocal (Pré-Gravação)
- **Responsável pelo disparo:** Humano.
- **Input Humano:** Ideia da história ou puzzle em português (ou aprovação para avançar para as próximas cenas de um projeto existente).
- **Prompt pronto para enviar à IA:**
  ```text
  Vamos preparar a Etapa 1 do projeto <BG001 ou BG003> (cenas <EX: s02 a s06>).
  Ideia/direção em português: <DESCREVA_AQUI>.
  Gere o brief editorial, o roteiro rascunho em inglês oral simples (5-12 palavras por frase, sem trava-línguas), a tradução reversa PT-BR, o guia fonético por frase, o treinador HTML local e os áudios privados de estudo (npm run voice:study). Ainda NÃO gere legendas dos 16 idiomas nem trave os frames do BeatManifest.
  ```
- **Processamento da Fábrica / IA:**
  - Escreve `editorial-brief.md`, `script-*.md` e `pronunciation-guide-*.md` seguindo `.agents/skills/english-voice-preproduction/SKILL.md`.
  - Atualiza `practice-trainer.html` e roda `npm run voice:study`.
  - Atualiza o esqueleto do `voice-manifest.json` (`status: "pending_recording"`).
- **Saída:** Kit completo de ensaio local em `projects/<PROJ>/editorial/` e `projects/<PROJ>/study-only/`.

---

### Etapa 2 — Ensaio e Gravação Humana em Blocos (Galaxy A14)
- **Responsável:** Humano (execução física).
- **Input Humano:**
  1. Abrir `projects/<PROJ>/study-only/practice-trainer.html` e ensaiar 5–10 minutos sem pressa.
  2. Preparar o cômodo silencioso (**desligar ventilador/AC**, fechar janelas, Modo Avião, celular apoiado a `20 cm` e `30°–45°` fora do eixo da boca, qualidade `48 kHz` sem supressão agressiva — ver [VOICE_RECORDING_SOP.md](file:///home/christiandoramo/projects/bgvf/docs/guides/VOICE_RECORDING_SOP.md)).
  3. Gravar **1 arquivo de `roomtone`** (`20–30 s` de silêncio do quarto) + **2 a 4 takes por bloco curto** (1–2 frases por arquivo, nunca a história inteira num único arquivo contínuo).
  4. Copiar os arquivos originais para `voice-recordings/raw/` com o padrão `<PROJ>_s<NN>_b<NN>_take<NN>.m4a` (ou `.wav`) e salvar cópia de backup fora do repositório.
- **Autoverificação opcional no terminal:**
  ```bash
  npm run voice:inspect -- voice-recordings/raw/BG001_s01_b01_take01.m4a
  ```
- **Saída:** Takes brutos imutáveis em `voice-recordings/raw/`.

---

### Etapa 3 — Processamento Vocal, Reconciliação *As-Spoken* e Gate 1–5 (`VOICE LOCK`)
- **Responsável pelo disparo:** Humano (prompt após copiar os takes) → execução pela IA.
- **Prompt pronto para enviar à IA:**
  ```text
  Concluí a gravação da Etapa 2 do projeto <BG001 ou BG003> (cenas <EX: s01>) em voice-recordings/raw/.
  Backup externo salvo em: <CAMINHO_DO_BACKUP> | Distância: <EX: 20> cm | Cômodo: <EX: quarto fechado sem ventilador>.
  Execute a Etapa 3:
  1. Inspecione todos os takes com npm run voice:inspect e selecione o melhor take de cada bloco;
  2. Processe os selecionados com npm run voice:process (-14 LUFS, -1.5 dBTP, 48 kHz);
  3. Ouça os blocos processados, concilie o texto realmente falado (atualizando o roteiro canônico onde a variação natural ficou clara, ou me indicando apenas os blocos específicos que precisam de regravação);
  4. Conduza comigo o Gate 1-5 e, se aprovado, avance para a Etapa 4 (Voice Lock + voice:sync).
  ```
- **Como a IA resolve variações de texto e ritmo (sem brigar com a gravação física):**
  1. **Variação natural e inteligível** (ex.: o narrador disse *"Do not look"* em vez de *"Never look"*, ou fez uma pausa mais longa que gerou ótimo suspense): a IA **aceita o áudio** e atualiza o campo `oralEn` no `VoiceManifest` para refletir exatamente o que foi falado.
  2. **Hesitação limpa no início/fim do bloco** (ex.: respirou fundo ou recomeçou a frase): a IA recorta as pontas preservando `150–250 ms` de silêncio natural, mantendo o bruto intocado em `raw/`.
  3. **Palavra-chave incompreensível, tropeço no meio da frase ou clipping/ruído competindo com a voz:** a IA reprova **somente aquele bloco** (`b02`, por exemplo), simplifica a frase se ela causou tropeço repetido e pede regravação apenas daqueles 5–8 segundos.
- **Saída (`VOICE LOCK`):** Blocos `voice-recordings/processed/<PROJ>_s<NN>_b<NN>_processed.wav` validados (`-14 LUFS`, `<= -1.5 dBTP`, `48000 Hz`, zero clipping) + `voice-manifest.json` com `status: "approved"` e texto inglês canônico travado.

---

### Etapa 4 — Extração Automática de Tempos e Master Vocal (`Audio-Driven Sync`)
- **Responsável:** 100% automatizado pela IA logo após o `Voice Lock`.
- **Comando executado pela fábrica:**
  ```bash
  npm run voice:sync -- --manifest projects/<PROJ>/manifests/voice-manifest.json \
    --gap-ms 350 \
    --concat-out voice-recordings/processed/<PROJ>_narration_master.wav \
    --out projects/<PROJ>/manifests/timing-map.json
  ```
  *(O comando espelha automaticamente `public/audio/<PROJ>_narration_master.wav` para empacotamento determinístico via `staticFile` do Remotion; para análises avulsas de um áudio único de prática, também suporta `npm run voice:sync -- <arquivoAudio> --script <script.json> --out <timing-map.json>`).*
- **Processamento da Fábrica:**
  - Mede com `ffprobe` a duração real de cada bloco WAV aprovado;
  - Concatena os blocos em `48000 Hz` estéreo com pausas determinísticas (`leadIn`, `gapMs`, `tail`), **sem jamais aplicar time-stretch ou acelerar a fala (`D-007`)**;
  - Emite `timing-map.json` com `startFrame`, `endFrame` e `durationFrames` exatos em `30 FPS` para cada bloco.
- **Saída:** `narration_master.wav` + `timing-map.json`.

---

### Etapa 5 — Localização 16 Idiomas (`8+8`), Assets PS1 e `BeatManifest`
- **Responsável:** IA (operando a fábrica via código e manifestos).
- **Processamento da Fábrica / IA:**
  1. **Tradução a partir do texto travado:** traduz o inglês **efetivamente falado** (do `VoiceManifest` aprovado) para os 16 idiomas exatos de [LANGUAGE_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/LANGUAGE_SPEC.md), respeitando RTL (`ar`), CJK (`zh-CN`, `ja`, `ko`), shaping (`hi`, `th`) e concisão visual.
  2. **Assets procedurais originais (quando o roteiro pedir novo prop/cenário):** gera `.glb`/`.png`/`.svg`/`.wav` seguindo [PS1_STYLE_SPEC.md](file:///home/christiandoramo/projects/bgvf/docs/specs/PS1_STYLE_SPEC.md), atualiza o `Asset Registry` e valida via `npm run assets:validate`.
  3. **Montagem do `BeatManifest`:** constrói `projects/<PROJ>/manifests/<PROJ>.manifest.json` usando os frames exatos do `timing-map.json`, escolhendo alternância entre `tactical_2d` e `ps1_3d`, presets de câmera, presets de luz, `FirstPersonRig`, `FaceSwapPlane`, overlays diegéticos, SFX e música.
  4. **Validação estrutural:** executa `npm run cli -- validate <PROJ>`.
- **Saída:** `BeatManifest` validado por Zod + 100% dos assets verificados por `SHA-256`.

---

### Etapa 6 — Preview Visual, Animatic, Frame Strips e Aprovação Humana
- **Responsável:** IA gera previews e scorecard inicial → Humano revisa e aprova (ou pede ajustes localizados por `--beat`).
- **Comandos executados pela IA:**
  ```bash
  npm run cli -- stills <PROJ>
  npm run cli -- frame-strips <PROJ>
  npm run cli -- animatic <PROJ>
  npm run cli -- render-draft <PROJ>
  npm run cli -- scorecard-init <PROJ>
  ```
  *(Para testar correções pontuais sem re-renderizar tudo: `npm run cli -- render-draft <PROJ> --beat <beatId>`).*
- **Input Humano:** Abrir `out/<PROJ>/contact-sheet.png`, `out/<PROJ>/frame-strips.png`, os previews reduzidos (`540×960` e `360×640`), o animatic/draft MP4 e registrar notas/ajustes de crítica.
- **Prompt pronto para enviar à IA:**
  ```text
  Revisei o preview da Etapa 6 do projeto <BG001 ou BG003>:
  - Ajustes desejados (ou "Aprovado para render final"): <DESCREVA_AQUI>
  Aplique os ajustes necessários mantendo o determinismo ou prossiga para a Etapa 7 (render final + QA + package).
  ```
- **Saída:** Aprovação visual do criador.

---

### Etapa 7 — Render Final Determinístico, QA e Empacotamento
- **Responsável:** IA.
- **Comandos executados pela fábrica:**
  ```bash
  npm run cli -- render-final <PROJ>
  npm run cli -- qa <PROJ>
  node src/cli/qa/verify-video.mjs out/<PROJ>/<PROJ>-final.mp4 --manifest projects/<PROJ>/manifests/episode.manifest.json
  npm run cli -- package <PROJ>
  ```
- **Processamento da Fábrica:**
  - Renderiza `1080×1920 @ 30 FPS`, `H.264` + `AAC 48000 Hz` estéreo, WebGL `swangle` determinístico, zero CDN;
  - Confirma conformidade `BG-150` via `FFprobe` e empacota o relatório com `SHA-256` em `out/<PROJ>/package-report.json`.
- **Saída Final:** Vídeo pronto em `out/<PROJ>/<PROJ>-final.mp4` + `package-report.json` + relatório de QA.

