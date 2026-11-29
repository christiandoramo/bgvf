![logo branch garden](docs/meu%20logo.png)

# Branch Garden Video Factory

**Interactive Stories, Mysteries & Game Discoveries.**

A **Branch Garden Video Factory** é uma fábrica local (utilizada pela IA generativa como o Antigravity, não é usado apenas pelo humano, e sim feito de forma colaborativa, principalmente a IA com praticamente todo o trabalho sabendo usar essa fábrica (NADA de usar Blender)) e determinística de produção audiovisual para vídeos verticais curtos (9:16), narrados em inglês por voz humana real, com **16 legendas simultâneas** e identidade visual inspirada nos videogames da era **PS1/32-bit** combinada com motion graphics 2D táticos.

---

## 🎯 Objetivo da Versão Inicial (M0)

Provar que a fábrica funciona de forma repetível, documentada e orientada a dados (manifestos), sem depender de serviços pagos de geração de vídeo, imagem, 3D ou voz.

A validação ocorre em duas produções obrigatórias:
1. **Vídeo 1 — `BG001` (*The Door That Shouldn't Exist*):** História animada de mistério. Serve para construir a fábrica, identificar gargalos reais e estabilizar a infraestrutura.
2. **Vídeo 2 — `BG003` (*Find the Object That Doesn't Belong*):** Puzzle visual. Deve ser produzido reutilizando a mesma arquitetura, CLI e componentes aprovados, comprovando queda drástica no esforço de engenharia.

---

## 📐 Especificação do Formato (`BG-150`)

| Parâmetro | Especificação |
| :--- | :--- |
| **Orientação / Proporção** | Vertical (`9:16`) |
| **Resolução / FPS** | `1080 × 1920 px` @ `30 FPS` |
| **Duração** | `90–150 segundos` (guiada pela narração aprovada) |
| **Contêiner / Codecs** | `MP4` (Vídeo `H.264` \| Áudio `AAC` estéreo, `48 kHz`) |
| **Áudio Master** | Referência ~`-14 LUFS` integrado, true peak até `-1.5 dBTP` |
| **Narração** | Voz humana real do criador em inglês (sem TTS ou clonagem) |
| **Renderizador** | Remotion (motor único para 2D/SVG e 3D procedural) |

### Layout Visual (Composição 9:16)
A tela é dividida respeitando as *safe zones* de plataformas verticais (incluindo o *gutter* de interação à direita e a área de descrição inferior):
- **Faixa Superior de Legendas:** 8 células (`4 linhas × 2 colunas`).
- **Área Central (Palco Principal):** Cena em estilo PS1/32-bit (3D low-poly procedural) ou Motion Graphics 2D tático, com o avatar/mascote interagindo diretamente com o espectador e UI diegética mínima (1–3 palavras ou ícones).
- **Faixa Inferior de Legendas:** 8 células (`4 linhas × 2 colunas`).
- **Barra de Progresso:** Indicador visual contínuo na base da área útil.

### Os 16 Idiomas Simultâneos

![Exemplo de layout](docs/layout%203.png)


Todas as células são sincronizadas com a voz final, usando fontes locais licenciadas, suporte correto a RTL (árabe), shaping e quebra de linha específica para CJK (overflow bloqueia o render):

- **Faixa Superior (8):** `en` (Inglês), `zh-CN` (Chinês Simplificado), `hi` (Hindi), `ar` (Árabe Padrão Moderno), `tr` (Turco), `id` (Indonésio), `vi` (Vietnamita), `ja` (Japonês).
- **Faixa Inferior (8):** `ko` (Coreano), `th` (Tailandês), `pl` (Polonês), `ru` (Russo), `de` (Alemão), `fr` (Francês), `es-419` (Espanhol Latino-Americano), `pt-BR` (Português Brasileiro).

---

## 🛠️ Stack & Arquitetura

| Camada | Tecnologia | Responsabilidade |
| :--- | :--- | :--- |
| **Runtime & Linguagem** | Node.js LTS + TypeScript | Orquestração, CLI, contratos e tipagem |
| **Composição & Render** | Remotion + React | Timeline determinística, composição 9:16 e export |
| **3D Procedural** | Three.js + R3F + `@remotion/three` | Cenas PS1 low-poly, câmeras, luzes e *puppetry* |
| **Modelagem** | Blender | Assets-fonte editáveis e exportação `GLB` |
| **Áudio & Vídeo** | FFmpeg + Audacity | Edição vocal, mixagem, loudness e validação |
| **Validação & Testes** | Zod + Vitest | Validação de manifestos (`BeatManifest`) e testes |

### Story Animation Engine (Dois Modos, Um Renderer)
Os episódios são descritos por dados declarativos validados por Zod, permitindo alternar ou combinar dois modos visuais na mesma timeline:
- **Modo A (`ps1_3d` — PS1 Puppetry Procedural):** `FirstPersonRig` (mãos POV reutilizáveis), `FaceSwapPlane` (expressões pixeladas por índice), ações matemáticas (`idleBreath`, `headTrack`, `walkBob` em stepped frames, `uncannyStretch`), presets de câmera e iluminação (`hallway_night`, `door_underlight`, `flashlight_cone`, `emergency_red`, `cctv_feed`).
- **Modo B (`tactical_2d` — Tactical Motion Graphics):** Componentes SVG/React determinísticos (`CutawayFloorplan`, `RuleCard`, `RuleProgressDots`, `KineticCounter`, `ClueDiagram`, `TapeHeaderHUD`).

### Contrato de Determinismo
- Nenhum frame pode depender de `Math.random()`, `Date.now()`, timers ou loops independentes (`useFrame()`).
- Toda animação 2D e 3D deriva estritamente de `useCurrentFrame()`, `useVideoConfig()` e seeds fixas.
- Nenhuma fonte, imagem, áudio ou modelo pode depender de CDN durante o render.

---

## 🎙️ Esteira Vocal (Gate Obrigatório)

A voz humana em inglês é o primeiro ponto crítico da produção. A animação final só avança após a aprovação completa da narração:
1. **Roteiro para a boca:** Intenção em português → adaptação para inglês oral simples (frases curtas de 5–12 palavras, sem trava-línguas) → tradução reversa de conferência.
2. **Guia fonético e treino:** Folha de leitura frase a frase, referência auditiva apenas para estudo privado e treino de baixa pressão.
3. **Gravação por blocos:** Captura local por blocos de 1–2 frases com *room tone* e preservação dos originais.
4. **Gate de Inteligibilidade (1–5):** Aprovação exige nota ≥ 4 em inteligibilidade, pronúncia de palavras-chave, ritmo, estabilidade de volume e naturalidade. Sotaque brasileiro é aceito; falta de clareza não.

---

## 📂 Estrutura do Repositório

```text
branch-garden-video-factory/
├── AGENTS.md                 # Diretrizes e limites para agentes de IA
├── GEMINI.md                 # Contexto operacional do Gemini
├── README.md                 # Este documento
├── CHANGELOG.md              # Histórico de versões da fábrica
├── package.json
├── tsconfig.json
├── .agents/                  # Rules e skills do agente
├── docs/                     # Harness documental (specs, arquitetura, QA, voz)
├── apps/
│   └── renderer/             # Aplicação Remotion principal
├── packages/
│   ├── schemas/              # Contratos Zod (Projeto, BeatManifest, VoiceManifest)
│   ├── components-2d/        # HUDs, diagramas e Tactical Motion Graphics
│   ├── components-3d/        # PS1 Puppetry, câmeras e luzes em R3F
│   ├── story-engine/         # Resolvedor declarativo de beats
│   ├── scene-presets/        # Presets de ambiente e templates (BG-150)
│   ├── animations/           # Funções matemáticas determinísticas
│   ├── audio/                # Timeline de áudio, ducking e loudness
│   ├── voice-pipeline/       # Intake vocal e manifestos de gravação
│   ├── localization/         # Gestão e validação dos 16 idiomas
│   ├── caption-layout/       # Grid 8+8, FontResolver, TextFitter, RTL/CJK
│   └── validation/           # Gates técnicos e verificadores de integridade
├── asset-vault/              # Biblioteca local versionada (modelos, áudio, fontes, licenças)
├── content/                  # Roteiros, traduções e pesquisa editorial
├── voice-recordings/         # Áudios brutos e processados por projeto
├── projects/                 # Manifestos e builds específicos (ex: BG001, BG003)
├── scripts/                  # CLI e utilitários de automação local
└── tests/                    # Testes unitários e de integração (Vitest)
```

---

## ⚙️ Fluxo de Trabalho & CLI (Planejado)

Os comandos centrais da fábrica serão orquestrados via Node.js:

```bash
# Verifica ambiente (Node, FFmpeg, fontes, dependências)
npm run cli -- doctor

# Cria um novo projeto a partir de um template (ex: BG-150-STORY ou BG-150-PUZZLE)
npm run cli -- new <project-id>

# Valida schemas Zod, assets, licenças, timestamps e overflow de legendas
npm run cli -- validate <project-id>

# Abre o preview interativo no Remotion
npm run cli -- preview <project-id>

# Gera stills, contact sheets e previews em escalas reduzidas (540x960, 360x640)
npm run cli -- stills <project-id>

# Renderização de rascunho (animatic / revisão) e render final (1080x1920)
npm run cli -- render-draft <project-id>
npm run cli -- render-final <project-id>

# Empacota MP4 final, stems, manifesto e relatório de QA
npm run cli -- package <project-id>
```

---

## ✅ Quality Gates

Nenhum vídeo é considerado concluído sem passar por quatro camadas de verificação:
- **Técnico:** Build limpo, manifesto válido, determinismo comprovado, 16 idiomas sem overflow, zero dependência de CDN, áudio dentro das especificações.
- **Vocal e Linguístico:** Todos os blocos aprovados no gate vocal, traduções semanticamente equivalentes, voz clara sobre música/SFX.
- **Editorial:** Hook imediato, progressão clara, payoff satisfatório (e tempo justo de observação em puzzles).
- **Visual:** Legibilidade validada em movimento nas resoluções reduzidas, *safe zones* respeitadas e score mínimo `8/10` no scorecard interno.

---

## 🚫 Fora de Escopo (M0)

- Publicação automática ou gestão de contas em plataformas.
- TTS, clonagem de voz, dublagem em outros idiomas ou elenco de dubladores.
- Serviços pagos de geração de vídeo, imagem, 3D ou renderização em nuvem.
- Editor visual *drag-and-drop* ou analytics proprietário.
- Produção de um terceiro vídeo antes da validação comparativa entre `BG001` e `BG003`.

---

## 📚 Documentação de Referência

Consulte a pasta `docs/` para as especificações detalhadas (fonte da verdade), incluindo `ROADMAP.md`, `VIDEO_SPEC.md`, `LANGUAGE_SPEC.md`, `VOICE_RECORDING_SOP.md`, `STORY_ENGINE_SPEC.md` e `QUALITY_GATES.md`.