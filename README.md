![logo branch garden](docs/brand/logo.png)

# Branch Garden Video Factory

**Interactive Stories, Mysteries & Game Discoveries.**

A **Branch Garden Video Factory** é uma fábrica local e determinística de produção audiovisual operada colaborativamente pela IA (Antigravity) junto ao criador — **100% orientada a código e manifestos, sem depender de Blender nem de serviços pagos** — para vídeos verticais curtos (`9:16`), narrados em inglês pela voz humana real do criador, com **16 legendas simultâneas (`8+8`)** e estética híbrida inspirada nos videogames da era **PS1/32-bit** (*Resident Evil*, *Digimon World 2*, *Silent Hill*) combinada com *Tactical Motion Graphics 2D*.

---

## 📊 Status Atual do Projeto (Sprints 0 a 4 Concluídas · Sprint 4.5 Ativa)

| Fase / Sprint | Escopo | Status | Evidência / Relatório |
| :--- | :--- | :--- | :--- |
| **Sprint 0** | Ambiente reproduzível (`Node 26.13.0`, `npm 12.2.3`, `FFmpeg`), governança `.agents/` e `FactorySmokeTest` (`5 s`) | **Concluída** | [SPRINT-0-REPORT.md](docs/reports/SPRINT-0-REPORT.md) |
| **Sprint 1** | Estrutura editorial do `BG001`, adaptação para inglês oral (`20–30 s`), guia fonético, treinador HTML, `VOICE_RECORDING_SOP` e `VoiceManifest` | **Infra Concluída** *(captação real do BG001 na Sprint 4.5)* | [SPRINT-1-REPORT.md](docs/reports/SPRINT-1-REPORT.md) |
| **Sprint 2** | `asset-vault/` completo (`51` itens: `.glb` PS1 procedurais, texturas, SVGs, músicas/SFX `48 kHz` e `12` fontes locais `SIL OFL 1.1` cobrindo os 16 idiomas) | **Concluída** | [SPRINT-2-REPORT.md](docs/reports/SPRINT-2-REPORT.md) |
| **Sprint 3** | Composição `Bg150Video` (`1080×1920 @ 30 FPS`), `BeatManifest`, CLI completa e biblioteca `packages/components-2d/` com determinismo comprovado | **Concluída** | [SPRINT-3-REPORT.md](docs/reports/SPRINT-3-REPORT.md) |
| **Sprint 4** | Motor `PS1 3D` procedural (`@remotion/three`, `FirstPersonRig`, `FaceSwapPlane`, ações *stepped*, 5 câmeras, 5 luzes/`cctv_feed` `320×240` e cena híbrida `2D+3D` de `10 s` com `SSIM 0.999941`) | **Concluída** | [SPRINT-4-REPORT.md](docs/reports/SPRINT-4-REPORT.md) |
| **Sprint 4.5** | Dry-run vocal real, realinhamento *Audio-First* (`voice:sync`), direção de arte PS1 (`PS1_STYLE_SPEC.md`) e checkpoints humanos finais para abrir o `BG001` completo | **Em Fechamento** *(aguardando takes finais originais do BG001 + revisão visual)* | [SPRINT-4.5-REPORT.md](docs/reports/SPRINT-4.5-REPORT.md) |

---

## 🔄 Fluxograma do Pipeline Completo (*Audio-First / Voice Lock* — `D-023`)

Para resolver variações naturais de pronúncia, pausas e ritmo durante a gravação humana, **o roteiro pré-gravação é apenas um rascunho oral**. As traduções nos 16 idiomas e os frames exatos das cenas 2D/3D **só são gerados depois do `Voice Lock`**, quando a voz gravada já passou pelo gate, teve o texto conciliado com o que foi efetivamente falado e teve seus timestamps extraídos automaticamente em `30 FPS` (`npm run voice:sync`).

```mermaid
flowchart TD
    E1["1. Ideia & Roteiro Rascunho Oral\nHumano: ideia PT-BR -> IA: EN oral + guia fonético + treino"]
    E2["2. Gravação Humana em Blocos\nHumano no Galaxy A14: roomtone + takes b01..bNN em voice-recordings/raw/"]
    E3["3. Processamento & Conciliação As-Spoken\nIA: voice:inspect + voice:process (-14 LUFS) + concilia texto realmente falado"]
    G3{"Gate Vocal 1-5\nNotas >= 4, zero clipping,\nsentido preservado?"}
    FIX3["Ajuste Pontual\nAtualiza texto se claro OU regrava só o bloco falho"]
    E4["4. Voice Lock & Sync Automático\nIA: npm run voice:sync -> narration_master.wav + timing-map.json (30 FPS)"]
    E5["5. 16 Idiomas (8+8) & BeatManifest\nIA: traduz do texto travado + monta cenas 2D/PS1 3D pelos frames reais"]
    E6["6. Preview & Revisão Humana\nIA: cli validate + stills + render-draft -> Humano revisa"]
    G6{"Visual 2D/3D e\n16 Legendas OK?"}
    E7["7. Render Final & Empacotamento\nIA: cli render-final + verify-video + cli package -> MP4 + SHA-256"]

    E1 --> E2 --> E3 --> G3
    G3 -- "Não" --> FIX3 --> E2
    G3 -- "Sim (VOICE LOCK)" --> E4 --> E5 --> E6 --> G6
    G6 -- "Ajustar" --> E5
    G6 -- "Sim" --> E7
```

### Contrato Claro de Entradas, Prompts para a IA e Saídas por Etapa

| Etapa | Input do Humano | Prompt para acionar a IA | Processamento Técnico da Fábrica | Saída / Gate |
| :--- | :--- | :--- | :--- | :--- |
| **1. Pré-Produção** | Ideia da história/puzzle em PT-BR | *"Prepare a Etapa 1 de `<PROJ>`: brief PT-BR, roteiro oral simples (5–12 palavras), guia fonético e `voice:study`."* | Skill `english-voice-preproduction` + `npm run voice:study` | `editorial-brief.md`, `script-*.md`, `pronunciation-guide-*.md`, `practice-trainer.html` |
| **2. Gravação** | Voz humana em blocos (`b01..bNN`) + `roomtone` (20–30 s) no Galaxy A14 | *(Sem prompt — etapa física em quarto silencioso, sem ventilador)* | Autoverificação opcional: `npm run voice:inspect -- voice-recordings/raw/...` | Takes originais imutáveis em `voice-recordings/raw/` + backup externo |
| **3. Voice Lock** | Aviso de conclusão + caminho do backup | *"Gravei `<PROJ>` em `voice-recordings/raw/`. Rode `voice:inspect`, `voice:process`, concilie o texto falado e faça o Gate 1–5."* | `voice:inspect` + `voice:process` (`-14 LUFS`, `-1.5 dBTP`, `48 kHz`) + audição/conciliação *as-spoken* | `voice-manifest.json` aprovado (`>= 4/5`) + texto inglês canônico travado |
| **4. Sync Temporal** | *(Automático após Gate 3)* | *(Executado pela IA em seguida ao Voice Lock)* | `npm run voice:sync -- --manifest ... --concat-out ... --out timing-map.json` | `narration_master.wav` + `timing-map.json` com `startFrame`/`endFrame` exatos |
| **5. 16 Idiomas & Cena** | *(Automático; ajustes de direção são opcionais)* | *(Executado pela IA após `timing-map.json`)* | Tradução `8+8` do texto travado + assets conforme `PS1_STYLE_SPEC.md` + `BeatManifest` + `cli validate` | `projects/<PROJ>/manifests/<PROJ>.manifest.json` validado por Zod |
| **6. Preview** | Assistir `contact-sheet.png` e draft MP4 | *"Revisei o preview de `<PROJ>`: `<ajustes ou aprovado para final>`."* | `npm run cli -- stills <PROJ>` + `npm run cli -- render-draft <PROJ>` | Direção visual, ritmo e legibilidade nos 16 idiomas aprovados |
| **7. Render Final** | Liberação final | *"Prossiga para a Etapa 7 (render final, QA e package) de `<PROJ>`."* | `cli render-final` + `verify-video` (`FFprobe`) + `cli package` (`SHA-256`) | `out/<PROJ>/<PROJ>-final.mp4` (`1080×1920 @ 30 FPS`) + `package-report.json` |

> Consulte o guia completo com os templates de prompt prontos para copiar e colar em [docs/guides/PRODUCTION_PIPELINE.md](docs/guides/PRODUCTION_PIPELINE.md).

---

## 🎯 Objetivo Imutável da Versão Inicial (`M0`)

Provar que a fábrica produz vídeos com qualidade, determinismo e repetibilidade sem APIs pagas, validando exatamente duas produções:
1. **Vídeo 1 — `BG001` (*The Door That Shouldn't Exist*):** História animada de mistério (construção, depuração e estabilização de todos os subsistemas).
2. **Vídeo 2 — `BG003` (*Find the Object That Doesn't Belong*):** Puzzle visual (reutilização direta da CLI, schemas e componentes estabilizados no `BG001`, provando queda real no esforço de engenharia).

---

## 📐 Especificação Oficial (`BG-150`)

| Parâmetro | Especificação |
| :--- | :--- |
| **Orientação / Resolução / FPS** | Vertical `9:16` · `1080 × 1920 px` @ `30 FPS` constantes |
| **Duração de Episódio** | `90–150 segundos` (`2700–4500 frames`, guiada pela narração aprovada) |
| **Contêiner / Codecs** | `MP4` (`H.264` + `AAC` estéreo `48000 Hz`) |
| **Áudio Master** | Referência `~ -14 LUFS` integrado · *True Peak* `≤ -1.5 dBTP` |
| **Narração** | Voz humana real do criador em inglês (proibido TTS, clonagem ou dublagem) |
| **Motor Único** | Remotion (`React/SVG` para `tactical_2d` + `Three.js/R3F/@remotion/three` para `ps1_3d`) |

### Os 16 Idiomas Simultâneos (`8+8`)

![Referência de layout](docs/brand/layout-reference.png)

- **Faixa Superior (8):** `en` (Inglês), `zh-CN` (Chinês Simplificado), `hi` (Hindi), `ar` (Árabe Padrão Moderno — `RTL`), `tr` (Turco), `id` (Indonésio), `vi` (Vietnamita), `ja` (Japonês).
- **Faixa Inferior (8):** `ko` (Coreano), `th` (Tailandês), `pl` (Polonês), `ru` (Russo), `de` (Alemão), `fr` (Francês), `es-419` (Espanhol Latino-Americano), `pt-BR` (Português Brasileiro).

---

## 🗂️ Estrutura Organizada do Repositório

```text
branch-garden-video-factory/
├── AGENTS.md & GEMINI.md        # Governança permanente e contexto operacional do Antigravity
├── .agents/                     # Rules (.agents/rules/) e Skills (.agents/skills/)
├── remotion.config.ts           # Configuração WebGL determinística (swangle) e loader .glb
├── apps/
│   └── renderer/                # Entrypoint Remotion, Bg150Composition (9:16) e preloader zero-CDN
├── packages/
│   ├── schemas/                 # Contratos Zod: BG-150, VoiceManifest, AssetRegistry e BeatManifest
│   ├── story-engine/            # Timeline determinística, timecode SMPTE, seeds e voice-sync (Audio-First)
│   ├── animations/              # Ações matemáticas: idleBreath, headTrack, walkBob (12 FPS), uncannyStretch
│   ├── scene-presets/           # 5 presets de câmera e 5 de luz/ambiente (incluindo cctv_feed 320x240)
│   ├── components-2d/           # CutawayFloorplan, RuleCard, KineticCounter, ClueDiagram, TapeHeaderHUD, Overlays
│   └── components-3d/           # Loader GLB local, FirstPersonRig, FaceSwapPlane e Ps1Stage3D
├── asset-vault/                 # 51 assets locais auditados por SHA-256/licença (+ pasta isolada de inspiração)
├── projects/
│   ├── BG001/                   # Editorial, manifestos (voz, 2D, híbrido 3D) e treinador privado de pronúncia
│   └── BG003/                   # Reservado para a segunda prova após conclusão do BG001
├── voice-recordings/            # Takes humanos locais (raw/, selected/, processed/ — ignorados no Git)
├── scripts/
│   ├── cli.mjs                  # CLI unificada da fábrica
│   ├── env/                     # doctor.mjs (validação de runtime e ferramentas)
│   ├── assets/                  # Geradores procedurais determinísticos e validador do asset-vault/
│   ├── voice/                   # Processamento (-14 LUFS), inspeção, estudo e sync temporal (voice:sync)
│   └── qa/                      # Verificadores FFprobe e provas de determinismo 2D e 3D
├── tests/                       # 7 suítes automatizadas em Vitest
└── docs/                        # Documentação categorizada (architecture/, specs/, guides/, sprints/, reports/)
```

---

## ⚙️ Comandos Principais (Executados e Funcionais)

```bash
# 1. Diagnóstico completo de ambiente + integridade dos 51 assets e 16 fontes
npm run cli -- doctor

# 2. Checagem estática TypeScript e suíte completa de testes (Vitest)
npm run typecheck
npm test

# 3. Esteira vocal humana Audio-First (estudo, processamento, inspeção e extração de frames)
npm run voice:study
npm run voice:process -- voice-recordings/raw/BG001_s01_b01_take01.m4a BG001_s01_b01
npm run voice:inspect -- --manifest projects/BG001/manifests/voice-manifest.sample.json
npm run voice:sync -- --manifest projects/BG001/manifests/voice-manifest.sample.json --out projects/BG001/manifests/timing-map.json

# 4. Validar manifesto, extrair stills (1080x1920, 540x960, 360x640 + contact sheet) e renderizar MP4
npm run cli -- validate BG001
npm run cli -- stills BG001
npm run cli -- render-draft BG001
npm run cli -- render-final BG001
npm run cli -- package BG001

# 5. Provas automatizadas de determinismo (seek fora de ordem + duplo render MP4)
npm run verify:2d
npm run verify:3d
```

---

## 📚 Documentação Completa e Próximo Passo

- **Mapa completo de documentos:** [docs/README.md](docs/README.md)
- **Pipeline completo e prompts por etapa:** [docs/guides/PRODUCTION_PIPELINE.md](docs/guides/PRODUCTION_PIPELINE.md)
- **Direção de arte PS1/32-bit:** [docs/specs/PS1_STYLE_SPEC.md](docs/specs/PS1_STYLE_SPEC.md)
- **Checkpoints humanos (Sprint 4.5):** [docs/sprints/SPRINT-4.5.md](docs/sprints/SPRINT-4.5.md)
