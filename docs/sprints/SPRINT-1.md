---
id: SPRINT-1
priority: 1
tags:
  - fase-1
  - editorial
  - voz
  - bg001
---
#### Detalhes

**Objetivo**: Estabelecer e validar a esteira editorial e vocal utilizando o projeto `BG001` (*The Door That Shouldn't Exist*), garantindo que o narrador consiga gravar uma amostra de 20–30 segundos em inglês aprovada no gate de inteligibilidade, com método documentado e repetível.

#### Tasks

- [x] **Task 1: Estrutura editorial do BG001 e adaptação para inglês oral**
	- [x] Definir a intenção narrativa, estrutura e beats principais do `BG001` em português simples (`projects/BG001/editorial/brief.md`).
	- [x] Adaptar o texto para inglês oral simplificado (frases curtas de 5–12 palavras, sem trava-línguas, idioms ou contrações ambíguas) (`projects/BG001/editorial/script-s01.md`).
	- [x] Marcar pausas e direções de performance no roteiro (`[PAUSE]`, `[LOWER]`, `[EMPHASIS: word]`, `[FASTER]`, `[SLOWER]`).
	- [x] Realizar revisão linguística independente e gerar tradução reversa para o português para conferência de sentido.

- [x] **Task 2: Guia fonético e referências auditivas**
	- [x] Gerar folha de leitura frase a frase contendo: texto em inglês, significado em português, grupos de sentido, sílaba tônica, pronúncia aproximada para falantes de português e IPA (apenas onde necessário) (`projects/BG001/editorial/pronunciation-guide-s01.md`).
	- [x] Listar palavras críticas que exigem treino prévio (10 palavras críticas com instruções articulatórias).
	- [x] Preparar referências auditivas gratuitas/locais exclusivamente para estudo privado (sem uso como voz final ou TTS) (`projects/BG001/study-only/practice-trainer.html` + `npm run voice:study`).

- [ ] **Task 3: Testes de captação e ambiente (Samsung Galaxy A14)** *(intervenção humana consolidada na Task 2 de `docs/sprints/SPRINT-4.5.md`)*
	- [ ] Identificar o cômodo mais silencioso e reduzir fontes de ruído (ventilador, notificações, ruídos intermitentes).
	- [ ] Ensaiar e gravar amostras de teste no Galaxy A14 comparando distâncias (iniciando em 15–20 cm), posicionamento e configurações do gravador.
	- [ ] Capturar 20–30 segundos de *room tone* por sessão de teste (`voice-recordings/raw/BG001_s01_roomtone_s01.m4a`).

- [x] **Task 4: Padronização do pipeline vocal e backup**
	- [x] Definir o preset conservador de gravação e edição no Audacity/FFmpeg (remoção de ruído leve, EQ corretiva, compressão moderada, loudness alvo `-14 LUFS` / `-1.5 dBTP`) (`docs/guides/VOICE_RECORDING_SOP.md` + `scripts/voice/process.mjs`).
	- [x] Formalizar convenção de nomenclatura de arquivos (vídeo, cena, bloco e take) e política de preservação de originais/backup (`voice-recordings/README.md` + validação por regex e bloqueio de escrita em `raw/`).
	- [x] Estruturar o formato do `Voice Manifest` e documentar o `VOICE_RECORDING_SOP.md` (`packages/schemas/src/voice-manifest.ts` + `projects/BG001/manifests/voice-manifest.sample.json`).

- [ ] **Task 5: Gate de validação da Fase 1 (Teste de Inteligibilidade)** *(intervenção humana consolidada na Task 2 de `docs/sprints/SPRINT-4.5.md`)*
	- [ ] Gravar e editar uma amostra de 20–30 segundos seguindo a esteira completa (`BG001_s01_b01` a `BG001_s01_b04`).
	- [ ] Executar o teste de compreensão (audição cega sem roteiro + transcrição/revisão de conferência).
	- [ ] Avaliar a amostra no critério 1–5 (inteligibilidade, palavras-chave, ritmo, volume e naturalidade) — aprovar apenas se nenhum item ficar abaixo de 4 e não houver clipping ou ruído competindo com a fala.
