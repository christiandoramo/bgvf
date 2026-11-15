# 06 · Formatos, layout e exportação

## Formatos
| formato | resolução | uso | zona segura (texto/rostos) |
|---|---|---|---|
| **9:16** | 1080×1920 | Shorts, Reels, TikTok | 6 % laterais · 8 % topo · **14 % base** (interface do app) |
| **16:9** | 1920×1080 | YouTube, site | 5 % em todas as bordas |
| **1:1** | 1080×1080 | feed do X/Instagram | 6 % |
| anime/cinema | 1920×1040 (ou 2.39:1 com `D.letterbox`) | trailers | — |

## Uma linha do tempo, vários formatos
Escreva as cenas contra **uma função de layout**, não pixels fixos, e rode 3 vezes:
```js
const L = Film.layout();                 // {w,h,cx,cy,u,portrait,safeX,safeY}
const title = L.portrait ? { size: L.u*13, y: L.h*.35 } : { size: L.u*9, y: L.h*.45 };
```
**Reenquadre tipo e UI por formato; nunca corte um 16:9 para vertical.** (O spec do MakerMap pediu exatamente isso.)

No `index.html`, leia o formato da URL e derive tudo de `W,H`:
```js
const fmt = new URLSearchParams(location.search).get('format') || '9:16';
const [W, H] = { '9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080] }[fmt];
```
Depois renderize cada formato (a MESMA linha do tempo):
```bash
node tools/render.mjs projects/NOME --final --q format=9:16 --tag 9x16     # -> out/final_9x16.mp4
node tools/render.mjs projects/NOME --final --q format=1:1  --tag 1x1
node tools/render.mjs projects/NOME --final --q format=16:9 --tag 16x9
node tools/snap.mjs   projects/NOME --every 0.5 --q format=16:9            # conferir cada formato
```

## Rascunho × final
| modo | escala | fps | subframes | CRF | uso |
|---|---|---|---|---|---|
| `--draft` | 0.5 | 24 | 1 | 24 | ritmo (≈ 10 s de render por 15 s de vídeo) |
| normal | 1 | `Film.config.fps` | 1 | 18 | revisão fiel |
| `--final` | 1 | 60 | 4 | 16 | entrega (≈ 4–5 min por 15 s a 1080×1920) |
Ajustes: `--fps 60 --sub 6 --shutter .5 --crf 16 --preset slow --scale 1`.

## Exportar para plataformas
- **YouTube/Shorts/Reels/TikTok:** H.264 yuv420p + AAC 192k (já é o `final.mp4`), `+faststart`.
- **Loop/GIF curto:** `ffmpeg -i final.mp4 -vf "fps=20,scale=720:-1:flags=lanczos" -loop 0 out.gif`.
- **WebM do modo player:** `ffmpeg -i video.webm -c:v libx264 -crf 16 -c:a aac video.mp4`.
- **Arquivo único offline (HTML):** `node tools/bundle.mjs projects/NOME` → `out/NOME.html` (scripts e fontes embutidos).
- **Thumbnail/poster:** `snap --times <t>` → `out/review/still_<t>.png`.

## Tamanho e espaço
PNG 1080×1920 por frame é pesado: o render faz *pipe* direto para o ffmpeg (não grava frames em disco). Um final 60 fps de 60 s ≈ 3 600 frames × subframes — use `--from/--to` e rascunhos.
