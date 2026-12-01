# Voice Recordings — Estrutura e Convenções

Consulte [VOICE_RECORDING_SOP.md](file:///home/christiandoramo/projects/bgvf/docs/guides/VOICE_RECORDING_SOP.md) para o procedimento completo de captação, edição e gate vocal.

## Diretórios

- `raw/`: gravações humanas originais do Samsung Galaxy A14 preservadas sem edição (`somente leitura` após gravar) + *room tone* (`20–30 s`).
  - Takes: `<PROJ>_s<NN>_b<NN>_take<NN>.<wav|m4a|flac>` (ex.: `BG001_s01_b01_take01.m4a`)
  - Room tone: `<PROJ>_s<NN>_roomtone_s<NN>.<wav|m4a|flac>` (ex.: `BG001_s01_roomtone_s01.m4a`)
- `selected/`: melhor take bruto de cada bloco convertido sem filtros para WAV PCM `48000 Hz`.
  - Padrão: `<PROJ>_s<NN>_b<NN>_selected.wav` (ex.: `BG001_s01_b01_selected.wav`)
- `processed/`: arquivos tratados com o preset conservador (`-14 LUFS`, `-1.5 dBTP`, `48000 Hz`, `2 canais`).
  - Padrão: `<PROJ>_s<NN>_b<NN>_processed.wav` (ex.: `BG001_s01_b01_processed.wav`)

## Backup obrigatório

Os áudios desta pasta não vão para o Git por padrão (`.gitignore`). Ao encerrar cada sessão, copie `raw/`, `selected/` e `processed/` para seu diretório externo de backup e registre o caminho em `recordingSession.backupLocation` no `Voice Manifest`.
