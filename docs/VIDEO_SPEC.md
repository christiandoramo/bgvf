# Especificação do vídeo BG-150

## Parâmetros obrigatórios

| Parâmetro | Valor |
|---|---|
| Orientação | Vertical |
| Proporção | 9:16 |
| Resolução | 1080×1920 |
| Frame rate | 30 FPS constantes |
| Duração final | 90–150 segundos |
| Contêiner | MP4 |
| Vídeo | H.264 |
| Áudio | AAC estéreo, 48 kHz |
| Master de áudio | Referência ~−14 LUFS integrado; true peak ≤ −1.5 dBTP |
| Voz | Voz humana real do criador em inglês |
| Legendas | 16 idiomas simultâneos, grid 8+8 |
| Render | Remotion único |
| Estética | PS1/32-bit/low-poly + motion graphics 2D táticos |

A duração vem do ritmo narrativo e da voz aprovada. Não acelerar a fala artificialmente nem adicionar silêncio sem função apenas para atingir tempo.

## Composição

1. Faixa superior com 8 células de legenda (4 linhas × 2 colunas).
2. Palco central com cena PS1 3D procedural ou motion graphics 2D táticos, mascote quando adequado e UI diegética mínima.
3. Faixa inferior com 8 células (4 linhas × 2 colunas).
4. Indicador de progresso real sincronizado com a timeline.

Respeitar áreas seguras para overlays de interface e descrição. A área central não deve conter blocos longos de texto, pois a fala integral é apresentada nas células traduzidas. Elementos diegéticos usam palavras curtas, números ou ícones.

## Áudio

Separar narration, music e SFX. A música deve ficar abaixo da voz e sofrer ducking quando necessário. SFX não podem mascarar consoantes. O medidor de loudness é uma referência técnica; audição crítica continua obrigatória.

## Teste de composição

O `FactorySmokeTest` de 5 segundos verifica instalação, composição, browser, encode e stream de áudio. O arquivo não é publicação e não substitui o formato de 90–150 segundos.
