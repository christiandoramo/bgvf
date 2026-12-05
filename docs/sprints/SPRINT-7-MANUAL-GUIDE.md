# Guia Operacional da Sprint 7 (`BG001 — The Door That Shouldn't Exist`)

Este documento separa exatamente:
1. **O que a IA já concluiu agora na Sprint 7** (pré-gravação e direção PS1);
2. **Tudo o que VOCÊ precisa fazer manualmente** (gravação da voz humana e revisões rápidas);
3. **Tudo o que a IA fará em seguida** para processar, revisar em 3 ciclos de crítica, renderizar e empacotar o Vídeo 1 (`BG001`) sem nenhuma lacuna.

---

## 0. O Que Já Está Pronto Agora (`projects/BG001/`)

- **Roteiro oral completo (`90–150 s` calibrado):** [script-full-oral.md](file:///home/christiandoramo/projects/bgvf/projects/BG001/editorial/script-full-oral.md) (`6 cenas`, `14 blocos` curtos de 2 frases, `28 frases` de 6–10 palavras, zero contrações `-n't`, zero `-ed` difícil, com intenção PT-BR e tradução reversa).
- **Guia fonético completo frase a frase:** [pronunciation-guide-full.md](file:///home/christiandoramo/projects/bgvf/projects/BG001/editorial/pronunciation-guide-full.md) (grupos de fôlego, sílaba tônica, aproximação fonética brasileira, IPA e lista das 12 palavras críticas).
- **Treinador HTML interativo + 28 WAVs offline privados de estudo:** [practice-trainer.html](file:///home/christiandoramo/projects/bgvf/projects/BG001/study-only/practice-trainer.html) + `projects/BG001/study-only/audio/BG001_s01_l01.wav`..`BG001_s06_l28.wav`.
- **Manifesto vocal estruturado (`full_episode`):** [voice-manifest.json](file:///home/christiandoramo/projects/bgvf/projects/BG001/manifests/voice-manifest.json) validado por Zod (`0/14` blocos aguardando seus takes).
- **Upgrade visual PS1 (`ART-01`):** texturas `128×128` / `128×256` com *baked AO*, desgaste orgânico e dithering Bayer 4×4 + silhuetas facetadas articuladas do mascote/entidade e mãos POV validadas no `Asset Registry`.

---

## 1. Tudo o Que Você Precisa Fazer Manualmente

Existem apenas **3 momentos manuais** seus em toda a Sprint 7 (1 sessão de gravação + 2 aprovações visuais rápidas):

### Ação Manual 1 (Agora) — Ensaiar e Gravar os 14 Blocos no Samsung Galaxy A14

1. **Aquecimento rápido (5 a 10 min, sem decorar):**
   - Abra [practice-trainer.html](file:///home/christiandoramo/projects/bgvf/projects/BG001/study-only/practice-trainer.html) no navegador (e deixe [pronunciation-guide-full.md](file:///home/christiandoramo/projects/bgvf/projects/BG001/editorial/pronunciation-guide-full.md) aberto se preferir ler em tabela).
   - Repita 3 vezes as **12 palavras críticas** do final do guia fonético (`should` = `CHUD`, `knocks` = `NÓKS`, `key` = `KÍ`, `silent` = `SÁI-lânt`, `future` = `FÍU-tcher`, `closet` = `KLÓ-zit`).
   - Você não precisa gravar tudo de uma vez: filtre por cena no treinador (`s01` a `s06`) e grave em 1 ou 2 sessões curtas sem pressa.

2. **Preparar o quarto e o Galaxy A14 (evitando os 2 problemas vistos no dry-run da Sprint 4.5):**
   - **Silêncio real:** desligue ventilador/ar-condicionado, feche janelas/porta e coloque o celular em **Modo Avião**.
   - **Sem estourar/clipar (`48 kHz`):** configure o gravador nativo em qualidade Alta (`48 kHz`, sem redução agressiva de ruído), apoie o celular a **`20 cm` da boca** e **`30°–45°` de lado** (nunca sopre direto no microfone).
   - **Pausa nas pontas:** espere `0,5 s` em silêncio depois de apertar gravar e `1,0 s` em silêncio depois da última palavra antes de parar.

3. **Arquivos exatos para gravar e colocar em `voice-recordings/raw/`:**
   Grave **1 arquivo de silêncio do quarto (`roomtone`)** + **2 a 3 takes curtos para cada um dos 14 blocos** (escolha os melhores ou coloque todos os takes numerados `take01`, `take02`... — a IA inspeciona todos e escolhe o mais limpo!):
   - `voice-recordings/raw/BG001_s01_roomtone_s01.m4a` *(ou `.wav` — `20 a 30 segundos` de silêncio puro do cômodo)*
   - **Cena 1 (`s01`):**
     - `voice-recordings/raw/BG001_s01_b01_take01.m4a` *(frases `l01` + `l02`)*
     - `voice-recordings/raw/BG001_s01_b02_take01.m4a` *(frases `l03` + `l04`)*
     - `voice-recordings/raw/BG001_s01_b03_take01.m4a` *(frases `l05` + `l06`)*
     - `voice-recordings/raw/BG001_s01_b04_take01.m4a` *(frases `l07` + `l08`)*
   - **Cena 2 (`s02`):**
     - `voice-recordings/raw/BG001_s02_b05_take01.m4a` *(frases `l09` + `l10`)*
     - `voice-recordings/raw/BG001_s02_b06_take01.m4a` *(frases `l11` + `l12`)*
   - **Cena 3 (`s03`):**
     - `voice-recordings/raw/BG001_s03_b07_take01.m4a` *(frases `l13` + `l14`)*
     - `voice-recordings/raw/BG001_s03_b08_take01.m4a` *(frases `l15` + `l16`)*
   - **Cena 4 (`s04`):**
     - `voice-recordings/raw/BG001_s04_b09_take01.m4a` *(frases `l17` + `l18`)*
     - `voice-recordings/raw/BG001_s04_b10_take01.m4a` *(frases `l19` + `l20`)*
   - **Cena 5 (`s05`):**
     - `voice-recordings/raw/BG001_s05_b11_take01.m4a` *(frases `l21` + `l22`)*
     - `voice-recordings/raw/BG001_s05_b12_take01.m4a` *(frases `l23` + `l24`)*
   - **Cena 6 (`s06`):**
     - `voice-recordings/raw/BG001_s06_b13_take01.m4a` *(frases `l25` + `l26`)*
     - `voice-recordings/raw/BG001_s06_b14_take01.m4a` *(frases `l27` + `l28`)*

4. **Backup obrigatório + autoverificação rápida (opcional):**
   - Copie todos os arquivos originais também para uma pasta externa de backup (ex.: Google Drive / HD externo), pois `voice-recordings/` fica fora do Git.
   - Se quiser testar um take na hora pelo terminal:
     ```bash
     npm run voice:inspect -- voice-recordings/raw/BG001_s01_b01_take01.m4a
     ```
     *(Confirme que aparece `Clipping detectado: NÃO [OK]`).*
   - Em seguida, envie o **Prompt A** da Seção 2 abaixo!

> [!TIP]
> **E se eu mudar levemente uma palavra na hora de falar?**
> Não tem problema nenhum se a frase continuar clara! Na conciliação *as-spoken* (`D-023`), a IA ouve cada bloco e ajusta o texto inglês canônico para o que você realmente disse antes de gerar as 16 traduções. Você só precisará regravar um bloco específico se alguma palavra-chave ficar incompreensível ou se houver ruído/clipping.

---

### Ação Manual 2 (Depois que a IA gerar o Animatic e o Draft) — Revisão Humana & Crítica

- Assistir ao `out/BG001/BG001-animatic.mp4` / `out/BG001/BG001-draft.mp4` e olhar `out/BG001/contact-sheet.png` + `out/BG001/frame-strips.png`.
- Confirmar (ou ajustar) as notas humanas no Scorecard (`evaluatorType: "human_editorial"`, exigido pelo gate de episódio publicável) usando o **Prompt B**.

### Ação Manual 3 (Opcional) — Curadoria de Música/SFX

- As trilhas e SFX procedurais em `asset-vault/audio/` já estão prontos, licenciados e calibrados. Você só precisa intervir se desejar substituir algum deles por arquivo externo licenciado (`CC0`/`CC-BY`).

---

## 2. O Que a IA Deve Fazer em Seguida para Processar e Finalizar 100% da Sprint 7

Assim que você colocar os takes em `voice-recordings/raw/`, a IA executará a sequência abaixo até entregar o Vídeo 1 (`BG001`) aprovado e reconstruível:

### Fase A da IA — Processamento Vocal, Gate 1–5, `Voice Lock`, 16 Idiomas e Animatic

**Envie este Prompt A quando terminar de gravar:**
```text
Concluí a gravação dos blocos originais do BG001 (roomtone + blocos b01 a b14) em voice-recordings/raw/.
Backup externo salvo em: <INFORME_CAMINHO_OU_DRIVE> | Distância: <EX: 20> cm | Ângulo: <EX: 35> graus | Cômodo: <EX: quarto fechado sem ventilador>.
Execute a Fase A da Sprint 7:
1. Inspecione todos os arquivos em voice-recordings/raw/ com npm run voice:inspect, selecione o melhor take de cada bloco (b01 a b14) e processe com npm run voice:process (-14 LUFS, -1.5 dBTP, 48 kHz);
2. Ouça e audite cada bloco processado, concilie variações naturais claras no texto (ou me aponte apenas eventual bloco que precise de regravação) e preencha o Gate Vocal 1-5 em projects/BG001/manifests/voice-manifest.json;
3. Com todos os blocos aprovados (>= 4/5), execute npm run voice:sync gerando voice-recordings/processed/BG001_narration_master.wav (espelhado em public/audio/BG001_narration_master.wav) e projects/BG001/manifests/timing-map.json (confirmando duração total dentro de 90-150 s);
4. Traduza e revise cuidadosamente os 16 idiomas oficiais (8+8, RTL em ar, CJK, Hindi, Thai, zero overflow <= 3 linhas) a partir do texto inglês travado;
5. Construa projects/BG001/manifests/episode.manifest.json (template BG-150-STORY, scope episode) sincronizado aos frames reais do timing-map.json, rode cli validate, stills (3 escalas + contact-sheet), frame-strips, animatic e render-draft, e execute os Ciclos 1 e 2 de crítica técnica/visual documentados em projects/BG001/editorial/critique-log.md.
```

**O que a IA fará internamente na Fase A:**
1. Rodará `voice:inspect` e `voice:process` em todos os 14 blocos sem tocar nos originais em `voice-recordings/raw/`.
2. Auditará inteligibilidade, palavras-chave, ritmo, estabilidade de volume e naturalidade (`1–5`), atualizando `projects/BG001/manifests/voice-manifest.json` e marcando os checkpoints correspondentes em `SPRINT-1.md` e `SPRINT-4.5.md`.
3. Rodará `npm run voice:sync -- --manifest projects/BG001/manifests/voice-manifest.json --gap-ms 350 --lead-in-ms 2500 --tail-ms 3500 --concat-out voice-recordings/processed/BG001_narration_master.wav --out projects/BG001/manifests/timing-map.json`.
4. Montará `projects/BG001/manifests/episode.manifest.json` cobrindo as 6 cenas completas (`CutawayFloorplan`, `ClueDiagram`, `RuleCard`, `KineticCounter`, `hallway_anomaly`, `exterior_yard`, `closet_hideout`, `peek_slat`, `cctv_feed`, `emergency_red`, `FirstPersonRig`, `FaceSwapPlane`, `DiegeticPhone`, `OnomatopoeiaBadge`, música com *ducking* e SFX).
5. Gerará `stills`, `frame-strips`, `animatic` e `render-draft`, executando os **Ciclos 1 e 2 de crítica** (identificando 3 problemas reais por ciclo, corrigindo com `--beat` e registrando em `projects/BG001/editorial/critique-log.md`) e preparando o Ciclo 3 para sua revisão final.

---

### Fase B da IA — Ciclo 3 de Crítica Humana, Render Final Master, Reconstruibilidade e Fechamento da Sprint 7

**Envie este Prompt B após assistir ao Draft/Animatic gerado na Fase A:**
```text
Assisti ao draft/animatic e revisei os stills/strips do BG001:
- Ajustes finais desejados (ou "nenhum ajuste adicional, aprovado"): <DESCREVA_AQUI>
- Confirmo a revisão humana editorial das 16 legendas e do vídeo com notas >= 8/10 no Ciclo 3.
Finalize a Sprint 7 completa:
1. Aplique eventuais ajustes finais, feche o Ciclo 3 em projects/BG001/editorial/critique-log.md e projects/BG001/manifests/scorecard.json (evaluatorType: "human_editorial", 3 ciclos concluídos, >= 8/10 nos 7 eixos) e marque reviewStatus: "approved" nas cues;
2. Rode npm run cli -- render-final BG001, npm run cli -- qa BG001 (confirmando fullEpisodePublishablePass=true, -14 LUFS, <= -1.5 dBTP e blackdetect=0) e npm run cli -- package BG001;
3. Execute o teste obrigatório de reconstruibilidade limpa a partir do projeto-fonte;
4. Preencha docs/reports/SPRINT-7-REPORT.md com todas as evidências, hashes SHA-256, tabela das 10 categorias de tempo/esforço do Vídeo 1 e lista de eventuais bugs/retrabalhos para a Sprint 8, marcando 100% de docs/sprints/SPRINT-7.md e atualizando docs/sprints/ROADMAP.md.
```

**Com a conclusão da Fase B:**
- O Vídeo 1 (`out/BG001/BG001-final.mp4` + `out/BG001/package/`) estará 100% concluído, auditado e empacotado;
- Todas as métricas de esforço do `BG001` estarão salvas em `SPRINT-7-REPORT.md`, liberando imediatamente a **Sprint 8 (Estabilização `factory-v1.0`)** e a **Sprint 9 (`BG003`)**.

