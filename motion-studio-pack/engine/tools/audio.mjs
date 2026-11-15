// audio.mjs — sintetiza trilha + SFX (stems), mistura, normaliza (-14 LUFS, 2 passadas) e muxa no vídeo.
//   node tools/audio.mjs projects/meu-video            (refaz só o áudio a partir de out/silent.mp4)
import { parseArgs, resolveProject, openFilm, launch, require, fs, path, runFFmpeg, rel, num } from './lib.mjs';

const Synth = require('../runtime/synth.js');

export function buildStems(film, outDir, sr = 44100) {
  fs.mkdirSync(outDir, { recursive: true });
  const spec = { dur: film.dur, cues: film.cues || [], music: film.music || null };
  const r = Synth.render(spec, sr);
  const hasVoice = !!film.voice;
  // nível padrão da música: -11 dB sob a voz quando há locução; sem voz fica mais presente
  const gain = film.music && film.music.gain != null ? film.music.gain : hasVoice ? 0.28 : 0.6;
  for (let i = 0; i < r.music.L.length; i++) { r.music.L[i] *= gain; r.music.R[i] *= gain; }
  const mp = path.join(outDir, 'music.wav'), sp = path.join(outDir, 'sfx.wav');
  fs.writeFileSync(mp, Synth.wav(r.music.L, r.music.R, sr));
  fs.writeFileSync(sp, Synth.wav(r.sfx.L, r.sfx.R, sr));
  return { music: mp, sfx: sp };
}

function loudnorm(inWav, outWav, I = -14, TP = -1.5, LRA = 11) {
  const f = `loudnorm=I=${I}:TP=${TP}:LRA=${LRA}`;
  const p1 = runFFmpeg(['-i', inWav, '-af', f + ':print_format=json', '-f', 'null', '-']);
  const m = /\{[\s\S]*"target_offset"[\s\S]*?\}/.exec(p1.stderr || '');
  let af = f;
  if (m) { try { const j = JSON.parse(m[0]); af = `${f}:measured_I=${j.input_i}:measured_TP=${j.input_tp}:measured_LRA=${j.input_lra}:measured_thresh=${j.input_thresh}:offset=${j.target_offset}:linear=true`; } catch (e) { /* usa 1 passada */ } }
  const p2 = runFFmpeg(['-i', inWav, '-af', af, '-ar', '48000', outWav]);
  if (p2.status !== 0) throw new Error('loudnorm falhou:\n' + p2.stderr);
}

// stems + (voz) -> mix.wav -> master.wav (-14 LUFS) -> muxa no vídeo
export function mixAndMux({ video, stems, voicePath, voiceStart = 0, out, dir, musicDb }) {
  const mix = path.join(dir, 'mix.wav'), master = path.join(dir, 'master.wav');
  let args;
  if (voicePath) {
    const d = Math.round(voiceStart * 1000);
    const md = musicDb == null ? 0 : musicDb;   // o ganho principal da música já foi aplicado em buildStems
    args = ['-i', stems.music, '-i', stems.sfx, '-i', voicePath, '-filter_complex',
      `[2:a]adelay=${d}|${d},aformat=sample_rates=44100:channel_layouts=stereo,asplit=2[v1][v2];` +
      `[0:a]volume=${md}dB[m0];[m0][v1]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350[md];` +
      `[md][1:a][v2]amix=inputs=3:normalize=0:duration=longest[a]`, '-map', '[a]', mix];
  } else {
    args = ['-i', stems.music, '-i', stems.sfx, '-filter_complex', '[0:a][1:a]amix=inputs=2:normalize=0:duration=longest[a]', '-map', '[a]', mix];
  }
  let p = runFFmpeg(args); if (p.status !== 0) throw new Error('mix falhou:\n' + p.stderr);
  loudnorm(mix, master);
  p = runFFmpeg(['-i', video, '-i', master, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]);
  if (p.status !== 0) throw new Error('mux falhou:\n' + p.stderr);
  return out;
}

export async function finishAudio(film, projDir, outDir, videoPath, finalPath) {
  const stems = buildStems(film, path.join(outDir, 'audio'));
  let voicePath = null, voiceStart = 0;
  if (film.voice && film.voice.file) { voicePath = path.resolve(projDir, film.voice.file); voiceStart = film.voice.start || 0; if (!fs.existsSync(voicePath)) { console.warn('! voz não encontrada: ' + voicePath + ' (seguindo sem voz)'); voicePath = null; } }
  return mixAndMux({ video: videoPath, stems, voicePath, voiceStart, out: finalPath, dir: path.join(outDir, 'audio'), musicDb: film.music && film.music.db });
}

// CLI
if (process.argv[1] && /audio\.mjs$/.test(process.argv[1])) {
  const a = parseArgs(process.argv.slice(2));
  const html = resolveProject(a._[0]); const projDir = path.dirname(html), outDir = path.join(projDir, 'out');
  const silent = path.join(outDir, 'silent.mp4');
  if (!fs.existsSync(silent)) { console.error('Falta ' + rel(silent) + ' — rode primeiro tools/render.mjs'); process.exit(1); }
  const browser = await launch();
  const { film } = await openFilm(browser, html, 'render=1' + (a.f.q && a.f.q !== true ? '&' + a.f.q : '')); await browser.close();
  const fin = path.join(outDir, 'final.mp4');
  await finishAudio(film, projDir, outDir, silent, fin);
  console.log('ok ->', rel(fin));
}
