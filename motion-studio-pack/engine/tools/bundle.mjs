// bundle.mjs — junta o projeto em UM .html autocontido (scripts do motor + fontes inline). Funciona offline.
//   node tools/bundle.mjs projects/meu-video            -> projects/meu-video/out/meu-video.html
import { parseArgs, resolveProject, ENGINE, fs, path, rel } from './lib.mjs';
const a = parseArgs(process.argv.slice(2)); const html = resolveProject(a._[0]); const dir = path.dirname(html);
let s = fs.readFileSync(html, 'utf8');
s = s.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => { const p = path.resolve(dir, src); return fs.existsSync(p) ? '<script>\n' + fs.readFileSync(p, 'utf8').replace(/<\/script>/g, '<\\/script>') + '\n</script>' : m; });
s = s.replace(/<link rel="stylesheet" href="([^"]*fonts\.css)">/, (m, href) => { const p = path.resolve(dir, href); if (!fs.existsSync(p)) return ''; const base = path.dirname(p); const css = fs.readFileSync(p, 'utf8').replace(/url\('([^']+\.woff2)'\)/g, (mm, f) => { const fp = path.join(base, f); return fs.existsSync(fp) ? `url(data:font/woff2;base64,${fs.readFileSync(fp).toString('base64')})` : mm; }); return '<style>' + css + '</style>'; });
const out = path.join(dir, 'out', path.basename(dir) + '.html'); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, s); console.log('✔', rel(out), (s.length / 1024).toFixed(0) + ' KB');
