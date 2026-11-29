// doctor.mjs — diagnostica o ambiente. Rode: node tools/doctor.mjs
import { ffmpegOk, launch, ENGINE, PACK, fs, path, spawnSync } from './lib.mjs';
const ok = (b) => (b ? '✔' : '✘');
const lines = []; let bad = 0;
const row = (name, good, detail = '', optional = false) => { lines.push(` ${good ? '✔' : optional ? '○' : '✘'} ${name}${detail ? '  →  ' + detail : ''}`); if (!good && !optional) bad++; };

const nodeMajor = parseInt(process.versions.node.split('.')[0], 10);
row('Node.js ≥ 18', nodeMajor >= 18, 'v' + process.versions.node);
const ff = ffmpegOk(); row('ffmpeg no PATH', !!ff, ff || 'instale: winget install ffmpeg | brew install ffmpeg | apt install ffmpeg');
row('dependências npm (playwright)', fs.existsSync(path.join(ENGINE, 'node_modules', 'playwright')), 'se faltar: cd engine && npm install');
let browserOk = false, browserMsg = '';
try { const b = await launch(); const p = await b.newPage(); await p.setContent('<canvas id=c width=10 height=10></canvas>'); browserOk = await p.evaluate(() => !!document.getElementById('c').getContext('2d')); await b.close(); browserMsg = 'Chromium/Chrome abre e desenha em canvas'; } catch (e) { browserMsg = String(e.message).split('\n')[0] + '  (rode: npx playwright install chromium)'; }
row('navegador headless', browserOk, browserMsg);
const fontsCss = path.join(ENGINE, 'fonts', 'fonts.css'); const hasFonts = fs.existsSync(fontsCss) && fs.readFileSync(fontsCss, 'utf8').includes('@font-face');
row('fontes locais', hasFonts, hasFonts ? 'ok' : 'opcional: node tools/fetch-fonts.mjs (sem isso usa fontes do sistema)', true);
const py = spawnSync('python', ['--version'], { encoding: 'utf8' }); const pyOk = py.status === 0; row('Python 3 (só para beats/voz)', pyOk, pyOk ? (py.stdout || py.stderr).trim() : 'opcional', true);
if (pyOk) for (const m of ['numpy', 'librosa', 'edge_tts', 'faster_whisper']) { const r = spawnSync('python', ['-c', 'import ' + m], { encoding: 'utf8' }); row('python: ' + m, r.status === 0, r.status === 0 ? '' : 'pip install ' + m.replace('_', '-'), true); }
console.log('\nDOCTOR  motion-studio-pack\n\n' + lines.join('\n') + '\n\n' + (bad ? `✘ ${bad} item(ns) obrigatório(s) faltando.` : '✔ pronto para renderizar.') + '\n');
process.exitCode = bad ? 1 : 0;
