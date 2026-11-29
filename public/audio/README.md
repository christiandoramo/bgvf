# Áudio técnico local

`smoke-tone.wav` é usado somente pelo `FactorySmokeTest` (teste técnico de 5 s, D-014) para garantir uma trilha AAC no MP4. Não é asset editorial.

- Origem: gerado localmente por FFmpeg (senoide de 440 Hz), sem material de terceiros (D-018).
- Formato: PCM 16 bits, 48 kHz, 2 canais, 5,000 s.
- SHA-256: `73cf214ac58a57cf569f445ee7d0900c18124dfda97c6ab0d581505939d6a43e` (regeneração bit-exata confirmada com FFmpeg 8.0.1).

Comando de regeneração:

```bash
ffmpeg -y -f lavfi -i "sine=frequency=440:sample_rate=48000:duration=5" \
  -af "volume=0.5" -ac 2 -ar 48000 -c:a pcm_s16le \
  -fflags +bitexact -flags:a +bitexact public/audio/smoke-tone.wav
```

