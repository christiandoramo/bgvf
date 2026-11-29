// lib.mjs — utilidades compartilhadas pelas ferramentas (argumentos, navegador, abrir o filme).
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

export const ENGINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PACK = path.resolve(ENGINE, '..');
export const require = createRequire(import.meta.url);

export function parseArgs(argv) {
  const out = { _: [], f: {} };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a.startsWith('--')) {
      const k = a.slice(2);
      const nxt = argv[i + 1];
      if (nxt === undefined || nxt.startsWith('--')) out.f[k] = true; else { out.f[k] = nxt; i++; }
    } else out._.push(a);
  }
  return out;
}
export const num = (v, d) => (v === undefined || v === true || isNaN(+v) ? d : +v);

// aceita: pasta do projeto, caminho do .html, ou nome (procura em projects/ e examples/)
export function resolveProject(arg) {
  if (!arg) throw new Error('Informe o projeto. Ex.: node tools/render.mjs projects/meu-video');
  const cands = [arg, path.join(PACK, arg), path.join(PACK, 'projects', arg), path.join(PACK, 'examples', arg)];
  for (const c of cands) {
    const p = path.resolve(c);
    if (fs.existsSync(p)) {
      if (fs.statSync(p).isDirectory()) { const h = path.join(p, 'index.html'); if (fs.existsSync(h)) return h; }
      else return p;
    }
  }
  throw new Error('Projeto não encontrado: ' + arg);
}

function findBundledChromium() {
  const roots = [];
  if (process.env.PLAYWRIGHT_BROWSERS_PATH && process.env.PLAYWRIGHT_BROWSERS_PATH !== '0') roots.push(process.env.PLAYWRIGHT_BROWSERS_PATH);
  roots.push(path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'), path.join(os.homedir(), '.cache', 'ms-playwright'), path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'));
  const rel = [['chrome-win64', 'chrome.exe'], ['chrome-win', 'chrome.exe'], ['chrome-linux64', 'chrome'], ['chrome-linux', 'chrome'], ['chrome-mac-arm64', 'Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing'], ['chrome-mac', 'Chromium.app/Contents/MacOS/Chromium'], ['chrome-headless-shell-win64', 'chrome-headless-shell.exe']];
  const found = [];
  for (const r of roots) {
    if (!fs.existsSync(r)) continue;
    for (const d of fs.readdirSync(r)) {
      if (!/^chromium(_headless_shell)?-\d+/.test(d)) continue;
      for (const [sub, exe] of rel) { const p = path.join(r, d, sub, exe); if (fs.existsSync(p)) found.push({ p, rev: parseInt(d.split('-').pop(), 10), shell: d.includes('headless_shell') }); }
    }
  }
  found.sort((a, b) => (a.shell - b.shell) || (b.rev - a.rev));
  return found.map((f) => f.p);
}
function systemChrome() {
  const c = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'];
  return c.filter((p) => p && fs.existsSync(p));
}

// Tenta: Chromium padrão do Playwright -> Chromium já baixado -> Chrome/Edge do sistema
export async function launch() {
  const { chromium } = await import('playwright');
  const args = ['--allow-file-access-from-files', '--autoplay-policy=no-user-gesture-required', '--force-color-profile=srgb', '--font-render-hinting=none', '--hide-scrollbars', '--disable-lcd-text', '--disable-dev-shm-usage'];
  const tries = [{ args }, ...findBundledChromium().map((p) => ({ executablePath: p, args })), ...systemChrome().map((p) => ({ executablePath: p, args }))];
  let lastErr;
  for (const t of tries) { try { return await chromium.launch({ headless: true, ...t }); } catch (e) { lastErr = e; } }
  throw new Error('Nenhum navegador Chromium/Chrome encontrado. Rode: npx playwright install chromium   (ou defina CHROME=caminho do chrome)\n' + (lastErr && lastErr.message));
}

// abre o HTML em modo render e espera READY. Retorna {page, film, errors}
export async function openFilm(browser, htmlPath, query = 'render=1') {
  const probe = await browser.newPage({ viewport: { width: 400, height: 300 } });
  const errors = [];
  probe.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  probe.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });
  const url = pathToFileURL(htmlPath).href + '?' + query;
  await probe.goto(url);
  await probe.waitForFunction(() => window.READY === true, null, { timeout: 90000 }).catch(() => { throw new Error('O filme não ficou READY. Erros:\n' + errors.join('\n')); });
  const film = await probe.evaluate(() => JSON.parse(JSON.stringify(window.FILM)));
  await probe.close();
  const page = await browser.newPage({ viewport: { width: film.w, height: film.h }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });
  await page.goto(url);
  await page.waitForFunction(() => window.READY === true, null, { timeout: 90000 });
  return { page, film, errors };
}

export async function grabPNG(page, t, scale = 1) {
  const b64 = await page.evaluate(([tt, s]) => { window.seek(tt, s); return document.getElementById('c').toDataURL('image/png').slice(22); }, [t, scale]);
  return Buffer.from(b64, 'base64');
}

export function ffmpegOk() { const r = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' }); return r.status === 0 ? r.stdout.split('\n')[0] : null; }
export function runFFmpeg(args, opts = {}) { return spawnSync('ffmpeg', ['-hide_banner', '-y', ...args], { encoding: 'utf8', maxBuffer: 1 << 28, ...opts }); }
export const rel = (p) => path.relative(process.cwd(), p) || p;
export { fs, path, os, pathToFileURL, spawnSync };
