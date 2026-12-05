# Área de Estudo Privado (`study-only`)

> [!WARNING]
> Nenhum arquivo desta pasta faz parte do vídeo final. Referências sonoras sintéticas existem **exclusivamente** para treino privado de ritmo e pronúncia do criador, conforme `docs/guides/VOICE_PIPELINE.md` (Etapa 4) e `D-009`.

- `practice-trainer.html`: treinador local em HTML puro para ouvir cada frase da Cena 1 (`0.75×` / `0.90×` / `1.00×`), consultar sílaba tônica/aproximação e testar a própria leitura antes de gravar no Samsung Galaxy A14.
- `audio/` *(ignorado no Git)*: WAVs offline opcionais gerados com `npm run voice:study` (`node src/cli/voice/study-audio.mjs`, via filtro local `flite` do FFmpeg). O schema `VoiceManifestSchema` rejeita qualquer caminho fora de `voice-recordings/` ou que contenha `study-only`.

