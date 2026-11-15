// new.mjs — cria um projeto novo a partir do template.
//   node tools/new.mjs meu-video --preset explainer --format 16:9 --dur 30 --bpm 100
//   presets: reel | explainer | anime | dark | intro      formatos: 9:16 | 16:9 | 1:1
import { parseArgs, num, ENGINE, PACK, fs, path } from './lib.mjs';

const a = parseArgs(process.argv.slice(2));
const name = a._[0];
if (!name) { console.error('Uso: node tools/new.mjs <nome> [--preset reel|explainer|anime|dark|intro] [--format 9:16|16:9|1:1] [--dur 30] [--bpm 120] [--fps 30]'); process.exit(1); }
const preset = a.f.preset || 'reel';
const fmt = a.f.format || (preset === 'reel' || preset === 'intro' ? '9:16' : '16:9');
const [W, H] = { '9:16': [1080, 1920], '16:9': [1920, 1080], '1:1': [1080, 1080] }[fmt] || [1920, 1080];
const PAL = {
  reel: { p: "{ bg: '#F0EEE6', alt: '#E4DFD2', ink: '#141413', accent: '#D97757' }", style: 'hype', scale: 'minor', bpm: 120 },
  explainer: { p: "{ bg: '#a9bccb', alt: '#e8d5b7', ink: '#2b2d42', accent: '#e2552f', red: '#d62828', orange: '#f4a261', purple: '#5b3fa6' }", style: 'doc', scale: 'major', bpm: 100 },
  anime: { p: "{ bg: '#6db3ff', alt: '#d4efff', ink: '#14213d', accent: '#4fd4ff', shade: '#b7b4f0' }", style: 'cinematic', scale: 'minor', bpm: 70 },
  dark: { p: "{ bg: '#0d0f14', alt: '#171a22', ink: '#f2f2f2', accent: '#ff5d3b' }", style: 'tension', scale: 'minor', bpm: 90 },
  intro: { p: "{ bg: '#101014', alt: '#1b1b22', ink: '#ffffff', accent: '#7c5cff' }", style: 'hype', scale: 'minor', bpm: 128 },
}[preset] || {};
const dur = num(a.f.dur, preset === 'intro' ? 6 : 30), bpm = num(a.f.bpm, PAL.bpm || 120), fps = num(a.f.fps, 30);
const dir = path.join(PACK, 'projects', name);
if (fs.existsSync(dir)) { console.error('Já existe: ' + dir); process.exit(1); }
fs.mkdirSync(path.join(dir, 'docs'), { recursive: true });
const sub = (s) => s.replace(/__TITLE__/g, name).replace(/__SLUG__/g, name).replace(/__W__/g, W).replace(/__H__/g, H).replace(/__DUR__/g, dur).replace(/__BPM__/g, bpm).replace(/__FPS__/g, fps).replace(/__PRESET__/g, preset)
  .replace(/__PALETTE__/g, PAL.p || "{ bg:'#fff', alt:'#eee', ink:'#111', accent:'#e2552f' }").replace(/__STYLE__/g, PAL.style || 'hype').replace(/__SCALE__/g, PAL.scale || 'minor')
  .replace(/__T1__/g, Math.min(3, Math.max(1.5, dur / 4)).toFixed(1)).replace(/__BEAT__/g, (60 / bpm).toFixed(3));
fs.writeFileSync(path.join(dir, 'index.html'), sub(fs.readFileSync(path.join(ENGINE, 'templates', 'project.html'), 'utf8')));
for (const f of fs.readdirSync(path.join(ENGINE, 'templates', 'docs'))) fs.writeFileSync(path.join(dir, 'docs', f), sub(fs.readFileSync(path.join(ENGINE, 'templates', 'docs', f), 'utf8')));
console.log(`✔ projects/${name}/  (${W}x${H}, ${dur}s, ${bpm} BPM, preset ${preset})`);
console.log('  próximo: preencher docs/style_guide.md e docs/shotlist.md, depois editar index.html');
console.log(`  ver:     abra projects/${name}/index.html no navegador (player com play/som/gravar)`);
console.log(`  render:  node tools/render.mjs projects/${name} --draft`);
