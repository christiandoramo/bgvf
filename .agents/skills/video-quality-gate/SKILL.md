---
name: video-quality-gate
description: Executa inspeção técnica e revisão de composição Remotion, layout multilíngue, áudio e determinismo antes de aprovar um vídeo final.
---

# Skill: Video Quality Gate

## Sequência

1. Validar manifesto Zod, IDs, assets, licenças, timestamps e referências de áudio.
2. Confirmar projeto BG-150: 1080×1920, 30 FPS, duração final de 90–150 segundos.
3. Confirmar 16 idiomas exatos e grade 8+8, fontes locais, shaping e direção RTL.
4. Gerar stills/contact sheet e revisar em escala 100%, 50% e 33.3%.
5. Revisar vídeo em movimento; still isolado não comprova legibilidade temporal.
6. Verificar safe zones e espaço de interação, sem sacrificar legibilidade das células.
7. Confirmar que todos os blocos vocais passaram pelo gate de 4/5; voz clara sobre música/SFX.
8. Verificar loudness de referência ~-14 LUFS integrado e true peak ≤ -1.5 dBTP com ferramenta disponível, além da audição crítica.
9. Repetir o render e comparar frames amostrados; testar seek fora de ordem.
10. Validar o arquivo final com FFprobe e inspeção visual/auditiva.

## Bloqueios

- Qualquer idioma ausente, tradução sem revisão ou overflow bloqueia a aprovação final.
- Voz incompreensível, palavra-chave perdida, clipping ou ruído competindo com a fala bloqueiam a aprovação.
- Não determinismo, dependência de CDN, assets não licenciados ou resolução/FPS/duração errados bloqueiam o render final.
- Score visual interno abaixo de 8/10 requer correção e nova revisão.

## Relatório

Registrar versão da fábrica, commit (se houver), manifesto, arquivo MP4, metadados, checks executados, problemas com timestamps, correções e resultado de cada gate. Distinguir checagens automáticas de avaliações humanas.
