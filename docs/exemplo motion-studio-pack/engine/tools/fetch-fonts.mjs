// fetch-fonts.mjs — baixa fontes do Google Fonts para engine/fonts/ (render offline e idêntico em qualquer máquina).
//   node tools/fetch-fonts.mjs            (padrão: Montserrat, Archivo Black, Inter, Space Mono, Playfair Display, Caveat, Bebas Neue)
//   node tools/fetch-fonts.mjs "Poppins:wght@400;700" "Oswald:wght@500"
import { ENGINE, fs, path } from './lib.mjs';
const fams = process.argv.slice(2).length ? process.argv.slice(2) : ['Montserrat:wght@400;700;800;900', 'Archivo Black', 'Inter:wght@400;600;800', 'Space Mono:wght@400;700', 'Playfair Display:ital,wght@0,400;0,700;1,400', 'Caveat:wght@500;700', 'Bebas Neue'];
const dir = path.join(ENGINE, 'fonts'); fs.mkdirSync(dir, { recursive: true });
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';
let css = '/* gerado por tools/fetch-fonts.mjs */\n', n = 0;
for (const f of fams) {
  const url = 'https://fonts.googleapis.com/css2?family=' + f.replace(/ /g, '+') + '&display=swap';
  const res = await fetch(url, { headers: { 'User-Agent': UA } }); if (!res.ok) { console.warn('✘', f, res.status); continue; }
  const text = await res.text(); const blocks = text.split('/*').slice(1);
  for (const b of blocks) {
    const subset = b.slice(0, b.indexOf('*/')).trim(); if (!/^latin(-ext)?$/.test(subset)) continue;
    const m = /src:\s*url\((https:[^)]+)\)/.exec(b); if (!m) continue;
    const fam = /font-family:\s*'([^']+)'/.exec(b)[1], style = /font-style:\s*(\w+)/.exec(b)[1], weight = /font-weight:\s*([\d ]+)/.exec(b)[1].trim(), range = /unicode-range:\s*([^;]+)/.exec(b);
    const file = (fam + '-' + weight.replace(/ /g, '_') + '-' + style + '-' + subset).replace(/\s+/g, '') + '.woff2';
    const buf = Buffer.from(await (await fetch(m[1])).arrayBuffer()); fs.writeFileSync(path.join(dir, file), buf); n++;
    css += `@font-face{font-family:'${fam}';font-style:${style};font-weight:${weight};font-display:block;src:url('${file}') format('woff2');${range ? 'unicode-range:' + range[1] + ';' : ''}}\n`;
  }
  console.log('✔', f);
}
fs.writeFileSync(path.join(dir, 'fonts.css'), css); console.log(`${n} arquivo(s) de fonte em engine/fonts/ + fonts.css`);
