// render.mjs — HTML(seek) -> frames -> ffmpeg -> MP4 (+ áudio sintetizado e mixado em -14 LUFS)
//
//   node tools/render.mjs projects/meu-video              render normal (fps do filme, 1 subframe)
//   node tools/render.mjs projects/meu-video --draft      rascunho rápido (meia resolução, 24fps)
//   node tools/render.mjs projects/meu-video --final      final (60fps, 4 subframes de motion blur, CRF 16)
//   opções: --fps 60 --sub 4 --shutter 0.5 --scale 1 --crf 16 --preset medium --from 3 --to 6 --no-audio --out arquivo.mp4
//   vários formatos: --q format=16:9 --tag 16x9   (o index.html lê ?format= e ajusta W/H)
import { parseArgs, num, resolveProject, launch, openFilm, grabPNG, ffmpegOk, fs, path, rel } from './lib.mjs';
import { spawn } from 'node:child_process';
import { finishAudio } from './audio.mjs';

const a = parseArgs(process.argv.slice(2));
const html = resolveProject(a._[0]);
const projDir = path.dirname(html), outDir = path.join(projDir, 'out');
fs.mkdirSync(outDir, { recursive: true });
if (!ffmpegOk()) { console.error('ffmpeg não encontrado no PATH. Instale: https://ffmpeg.org/download.html'); process.exit(1); }

const mode = a.f.draft ? 'draft' : a.f.final ? 'final' : 'normal';
const browser = await launch();
const query = 'render=1' + (a.f.q && a.f.q !== true ? '&' + a.f.q : '');            // --q format=16:9  (o HTML lê com URLSearchParams)
const tag = a.f.tag && a.f.tag !== true ? '_' + a.f.tag : '';                       // --tag 16x9  -> silent_16x9.mp4 / final_16x9.mp4
const { page, film, errors } = await openFilm(browser, html, query);
const D = { draft: { scale: 0.5, fps: 24, sub: 1, crf: 24, preset: 'veryfast' }, final: { scale: 1, fps: 60, sub: 4, crf: 16, preset: 'slow' }, normal: { scale: 1, fps: film.fps || 30, sub: 1, crf: 18, preset: 'medium' } }[mode];
const fps = num(a.f.fps, D.fps), sub = Math.max(1, Math.round(num(a.f.sub, D.sub))), scale = num(a.f.scale, D.scale), crf = num(a.f.crf, D.crf), shutter = num(a.f.shutter, 0.5);
const t0 = num(a.f.from, 0), t1 = Math.min(film.dur, num(a.f.to, film.dur)), partial = a.f.from !== undefined || a.f.to !== undefined;
const W = Math.round(film.w * scale) & ~1, H = Math.round(film.h * scale) & ~1;
const outName = a.f.out && a.f.out !== true ? a.f.out : partial ? `part_${t0}-${t1}${tag}.mp4` : `silent${tag}.mp4`;
const silent = path.isAbsolute(outName) ? outName : path.join(outDir, outName);
const i0 = Math.floor(t0 * fps), i1 = Math.ceil(t1 * fps), total = i1 - i0;

console.log(`▶ ${film.title}  ${film.w}x${film.h} → ${W}x${H}  ${fps}fps  sub=${sub}  ${t0}s..${t1}s  (${total} frames)  modo=${mode}`);
const vf = sub > 1 ? ['-vf', `tmix=frames=${sub},select=eq(mod(n\\,${sub})\\,${sub - 1}),setpts=N/${fps}/TB`] : [];
const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps * sub), '-i', '-', ...vf, '-r', String(fps), '-c:v', 'libx264', '-preset', D.preset, '-crf', String(crf), '-pix_fmt', 'yuv420p', '-movflags', '+faststart', silent], { stdio: ['pipe', 'inherit', 'inherit'] });
const ffDone = new Promise((r) => ff.on('close', r));
const startedAt = Date.now();
for (let i = i0; i < i1; i++) {
  for (let j = 0; j < sub; j++) {
    let t = i / fps + (sub > 1 ? ((j + 0.5) / sub - 0.5) * (shutter / fps) : 0);
    t = Math.min(film.dur - 1e-4, Math.max(0, t));
    const png = await grabPNG(page, t, scale);
    if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once('drain', r));
  }
  if ((i - i0) % Math.max(1, Math.round(fps)) === 0) { const done = i - i0 + 1, el = (Date.now() - startedAt) / 1000; process.stdout.write(`\r  ${(i / fps).toFixed(1)}s / ${t1.toFixed(1)}s   ${(done / el).toFixed(1)} fps   ETA ${Math.max(0, ((total - done) / (done / el))).toFixed(0)}s   `); }
}
ff.stdin.end(); await ffDone; await browser.close();
process.stdout.write('\n');
if (errors.length) console.warn('⚠ erros no navegador:\n  ' + [...new Set(errors)].join('\n  '));
console.log('✔ vídeo mudo:', rel(silent));
if (!partial && !a.f['no-audio']) {
  const fin = path.join(outDir, (mode === 'draft' ? 'draft' : 'final') + tag + '.mp4');
  await finishAudio(film, projDir, outDir, silent, fin);
  console.log('✔ final com áudio (-14 LUFS):', rel(fin));
}
