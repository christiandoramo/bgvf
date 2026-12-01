# Decisões de projeto e resolução de inconsistências

Atualizado em 29/11/2026. Este arquivo consolida o escopo inicial dos três documentos de origem preservados em `docs/source/`.

## Decisões vigentes

| ID | Decisão | Motivo / autoridade |
|---|---|---|
| D-001 | O nome oficial da especificação é `BG-150`. | O README define `BG-150` e 90–150s. O roadmap também contém nomes `BG-180`; são inconsistências de nomenclatura e não serão usados no código. |
| D-002 | O layout multilíngue tem **16 idiomas**, 8 na faixa superior e 8 na inferior. | A lista explícita do README é a fonte principal. Não substituir por 20 nem reorganizar sem nova decisão do usuário. |
| D-003 | Cada faixa tem quatro linhas por duas colunas, conforme README e roadmap. | A especificação visual atual fornecida. |
| D-004 | Idiomas e códigos são exatamente os definidos em `LANGUAGE_SPEC.md`. | Evitar deriva entre documentos, traduções e código. |
| D-005 | A meta de M0 são somente BG001 e BG003. | README e roadmap. Nenhum terceiro vídeo entra antes da avaliação comparativa. |
| D-006 | BG001 constrói e depura a fábrica; BG003 prova produção mais rápida usando a base estabilizada. | Critério de sucesso do roadmap. |
| D-007 | Vídeos finais têm 90–150 segundos; a duração depende da narração aprovada. | README e roadmap; não acelerar artificialmente para caber. |
| D-008 | Remotion é o único motor de composição/render. | A arquitetura declarada no README/roadmap. Three.js/R3F opera dentro do Remotion. |
| D-009 | A narração final é voz humana real do criador em inglês. | README e roadmap; sem TTS, voice cloning ou dublagem. |
| D-010 | Preparação vocal é gate obrigatório anterior ao animatic final. | O narrador não tem fluência em inglês nem oratória treinada; seguir `VOICE_PIPELINE.md`. |
| D-011 | `asset-vault/` é apenas a biblioteca de produção audiovisual da fábrica. | Limite operacional desta versão; não criar integração com jogos. |
| D-012 | Sem nomes específicos de plataformas-alvo e sem automação de publicação em M0. | Escopo restrito da fábrica audiovisual local. |
| D-013 | Não criar formatos horizontais/longos no M0. | O formato de trabalho é somente BG-150. |
| D-014 | Smoke test técnico pode ser curto (5 segundos), mas não conta como vídeo editorial. | Ele testa o ambiente; não altera a duração mínima dos entregáveis. |
| D-015 | Dependências e runtime são fixados por versão exata e lockfile. | Reprodutibilidade e prevenção de upgrades implícitos. |
| D-016 | O projeto executável fica na raiz do repositório. Os pacotes iniciais pré-Sprint 0 (`branch-garden-antigravity-kit` e `exemplo motion-studio-pack`) serviram apenas como insumo de partida e foram removidos na limpeza estrutural da Sprint 4 (`D-022`). | Pedido do usuário na Sprint 0 e limpeza solicitada na Sprint 4 (29/11/2026). |
| D-017 | No Linux deste workspace, o Node `26.13.0` é selecionado pelo `asdf` (gerenciador já instalado) através de `.tool-versions` na raiz do projeto, sem alterar o Node global nem o `~/.tool-versions` do usuário. `.nvmrc` e `.node-version` continuam indicando `26.13.0` para `nvm`/`fnm`. O npm `12.2.3` foi alinhado dentro desse runtime (`npm install --global npm@12.2.3`), conforme a exceção controlada de `AGENTS.md`. | Node 26.13.0 traz npm 11.20.0; o baseline exige npm 12.2.3 (engines de npm 12.2.3: `node >=26.0.0`, compatível). |
| D-018 | O smoke test usa um tom senoidal local de 440 Hz, gerado por FFmpeg (comando em `public/audio/README.md`), em vez de áudio de terceiros. | Origem conhecida, reprodutível (hash idêntico ao regenerar) e sem licença externa. |
| D-019 | Na Sprint 2, modelos `.glb` low-poly/PS1, texturas pixeladas, ícones `.svg` e trilhas/SFX base são gerados proceduralmente por scripts determinísticos em Node.js (`three` + `GLTFExporter`, síntese PCM/FFmpeg), sem depender de modelagem manual no Blender. As fontes dos 16 idiomas vêm da família Google Noto (`SIL OFL 1.1`) já instalada localmente no sistema e copiada para `asset-vault/fonts/` com textos integrais de licença em `asset-vault/licenses/`. | Alinha a exigência do `README.md` ("NADA de usar Blender" / fábrica operada pela IA via código) com o contrato de `GLB` da Sprint 4, mantendo 100% de autoria própria/licença explícita e custo zero. |
| D-020 | Todas as atividades das Sprints 0 a 4 que exigem intervenção humana física ou revisão subjetiva (gravação de voz no Galaxy A14, eventual substituição manual de SFX/música por curadoria artística e inspeção visual/auditiva de previews) ficam consolidadas em `docs/sprints/SPRINT-4.5.md`, permitindo que a engenharia das Sprints 2, 3 e 4 avance sem bloqueio nem simulação falsa de testes humanos. | Solicitação direta do criador em 29/11/2026. |
| D-021 | O renderizador WebGL2 do `@remotion/three` opera com `--gl=swangle` (SwiftShader ANGLE em `remotion.config.ts`) e aplica a pose da câmera sincronicamente na fase de render do R3F (`DeterministicCameraRig`), garantindo determinismo quadro a quadro inclusive em transições `2D → 3D` no meio da timeline sem exigir GPU dedicada. | Evidenciado pelo gate de 300 frames da Sprint 4 (`SSIM = 0.999941`, `PSNR min = 60.29 dB`). |
| D-022 | Reorganização do repositório em subpastas semânticas (`docs/{architecture,specs,guides,sprints,reports,brand}`, `scripts/{env,assets,voice,qa}`, `projects/BG001/{editorial,manifests,study-only}`) e remoção dos diretórios legados anteriores à Sprint 0, mantendo `AGENTS.md`, `GEMINI.md` e `.agents/{rules,skills}` nos caminhos nativos de descoberta do Antigravity. | Solicitação explícita de organização e limpeza na conclusão da Sprint 4. |
| D-023 | O pipeline completo de produção segue o modelo **Audio-First / Voice Lock** (`docs/guides/PRODUCTION_PIPELINE.md`). O roteiro pré-gravação é apenas rascunho oral; variações naturais de pronúncia e pausas ocorridas na gravação humana são reconciliadas (*as-spoken transcript*) na Etapa 3, e os timestamps exatos em `30 FPS` são extraídos diretamente dos blocos gravados aprovados via `npm run voice:sync` (`scripts/voice/sync-timeline.mjs`). As traduções dos 16 idiomas e o `BeatManifest` final só são gerados após o `Voice Lock`. | Solicitação do criador na Sprint 4.5 para absorver variações físicas reais da narração sem quebrar sincronia nem acelerar a voz (`D-007`). |
| D-024 | A pasta `asset-vault/inspiration and examples/` (modelos PS1 de *Resident Evil*, *Digimon World 2*, *Silent Hill* e áudios de treino de terceiros) permanece estritamente isolada como *moodboard* estilístico e material de teste seco local — nunca entra no `asset-registry.json`, em manifestos nem nos vídeos finais `BG001`/`BG003`. Suas lições técnicas foram destiladas em `docs/specs/PS1_STYLE_SPEC.md` para guiar nossos assets procedurais 100% originais. | Conformidade estrita com `.agents/rules/40-assets-and-licensing.md` e política de direitos autorais/licenciamento de M0. |

## Ambiguidades não resolvidas automaticamente

1. **Máximo de linhas por célula de legenda:** o roadmap contém a expressão truncada “limite inicial de 1 linhas por célula”. Não é possível saber se pretendia 1 ou 2 linhas. Portanto, o scaffold não fixa esse limite arbitrariamente. A implementação deverá definir uma regra com testes visuais reais, mantendo overflow como erro bloqueante.
2. **Versões de Remotion e dependências:** os documentos de origem não traziam números. `docs/STACK.md` é uma atualização técnica pesquisada em 29/11/2026. Qualquer versão futura deverá passar por ADR/compatibilidade.
3. **Estrutura de packages:** a árvore proposta é orientação. Não criar um pacote vazio para cada conceito durante Sprint 0; criar módulos quando houver código real e fronteiras justificadas.
4. **Blender (resolvido para o fluxo base por `D-019`):** `README.md` determina operar sem Blender, enquanto o roadmap original e `SPRINT-2.md`/`SPRINT-4.md` citavam `Blender -> GLB`. Por `D-019`, a fábrica gera arquivos `.glb` reais via código (`Three.js` + `GLTFExporter`), mantendo total compatibilidade com o loader `GLB` da Sprint 4 sem exigir Blender. Caso futuramente o criador queira importar um `.glb` externo autoral/licenciado, o `Asset Registry` continua suportando normalmente.
5. **Patch de segurança do Node:** o pin é `26.13.0`, mas o índice oficial do Node lista `26.13.1` (10/11/2026) marcado como release de segurança. A Sprint 0 manteve `26.13.0` conforme o baseline. Adotar `26.13.1` exige decisão documentada, atualização de `.nvmrc`/`.node-version`/`.tool-versions`, `npm ci` e repetição dos testes.
6. **Documentação consolidada (`D-022`):** `docs/guides/VOICE_RECORDING_SOP.md` e os módulos `packages/{schemas,story-engine,animations,scene-presets,components-2d,components-3d}` cobrem integralmente o motor híbrido e a esteira vocal; o mapa completo está em `docs/README.md`.

## Processo para alterar uma decisão

1. Identificar decisão e razão concreta.
2. Verificar impacto em formato, versões, custo, determinismo e entregáveis.
3. Propor mudança com alternativas e riscos.
4. Obter aprovação do usuário para mudanças de escopo, custo, stack ou formato.
5. Atualizar este documento, specs, testes e prompt/sprint afetados.
