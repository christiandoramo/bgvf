// snap.mjs — olhos do agente: stills, contact sheet, tira de frames consecutivos, teste no tamanho de celular.
//
//   node tools/snap.mjs <projeto> --every 0.5                 contact sheet, 1 frame a cada 0.5s  -> out/review/contact.png
//   node tools/snap.mjs <projeto> --times 0,1.5,3 --sheet     frames escolhidos em uma folha
//   node tools/snap.mjs <projeto> --times 2.1                 um frame cheio -> out/review/still_2.10.png
//   node tools/snap.mjs <projeto> --strip 4.1 --n 12          12 frames CONSECUTIVOS a partir de 4.1s (pega pops, overshoot, saltos)
//   node tools/snap.mjs <projeto> --phone                     folha em 360px de largura por célula (legibilidade no celular)
//   opções: --cols 6 --cellw 320 --page 1 (se tiver mais de 30 células, divide em páginas de 30)
import { parseArgs, num, resolveProject, launch, openFilm, fs, path, rel } from './lib.mjs';

const a = parseArgs(process.argv.slice(2));
const html = resolveProject(a._[0]);
const outDir = path.join(path.dirname(html), 'out', 'review');
fs.mkdirSync(outDir, { recursive: true });
const browser = await launch();
const { page, film, errors } = await openFilm(browser, html, 'render=1' + (a.f.q && a.f.q !== true ? '&' + a.f.q : ''));

let times = [];
if (a.f.strip !== undefined) { const t0 = num(a.f.strip, 0), n = num(a.f.n, 12), step = num(a.f.step, 1 / (film.fps || 30)); for (let i = 0; i < n; i++) times.push(t0 + i * step); }
else if (a.f.times !== undefined) times = String(a.f.times).split(',').map(Number).filter((x) => !isNaN(x));
else { const every = num(a.f.every, a.f.phone ? 1 : 0.5); for (let t = 0; t < film.dur - 1e-3; t += every) times.push(+t.toFixed(3)); }
times = times.map((t) => Math.min(film.dur - 1e-3, Math.max(0, t)));

const single = times.length === 1 && !a.f.sheet;
if (single) {
  const b64 = await page.evaluate((t) => { window.seek(t, 1); return document.getElementById('c').toDataURL('image/png').slice(22); }, times[0]);
  const f = path.join(outDir, `still_${times[0].toFixed(2)}.png`); fs.writeFileSync(f, Buffer.from(b64, 'base64')); console.log('✔', rel(f));
} else {
  const cols = num(a.f.cols, a.f.strip !== undefined ? 6 : film.h > film.w ? 8 : 6);
  const cellw = num(a.f.cellw, a.f.phone ? 360 : film.h > film.w ? 200 : 320), per = num(a.f.per, 30);
  const pages = Math.ceil(times.length / per);
  for (let pg = 0; pg < pages; pg++) {
    const slice = times.slice(pg * per, (pg + 1) * per);
    const b64 = await page.evaluate(([ts, cols, cellw, tag]) => {
      const cv = document.getElementById('c'), ch = Math.round(cellw * cv.height / cv.width), lab = 22, rows = Math.ceil(ts.length / cols);
      const sh = document.createElement('canvas'); sh.width = cols * cellw; sh.height = rows * (ch + lab); const g = sh.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, sh.width, sh.height);
      ts.forEach((t, i) => { window.seek(t, 1); const x = (i % cols) * cellw, y = Math.floor(i / cols) * (ch + lab); g.drawImage(cv, x, y + lab, cellw, ch); g.fillStyle = '#fff'; g.font = '14px monospace'; g.fillText(t.toFixed(2) + 's', x + 4, y + 16); g.strokeStyle = '#333'; g.strokeRect(x, y, cellw, ch + lab); });
      return sh.toDataURL('image/png').slice(22);
    }, [slice, cols, cellw, 0]);
    const name = a.f.strip !== undefined ? 'strip' : a.f.phone ? 'phone' : 'contact';
    const f = path.join(outDir, pages > 1 ? `${name}_${pg + 1}.png` : `${name}.png`); fs.writeFileSync(f, Buffer.from(b64, 'base64')); console.log('✔', rel(f), `(${slice.length} frames)`);
  }
}
if (errors.length) console.warn('⚠ erros no navegador:\n  ' + [...new Set(errors)].join('\n  '));
await browser.close();
