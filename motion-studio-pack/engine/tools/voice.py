#!/usr/bin/env python3
"""voice.py — gera a locução (TTS), corta pausas longas e (opcional) ajusta para a duração-alvo.

    python tools/voice.py roteiro.txt --provider edge --voice pt-BR-AntonioNeural --out projects/x/voice.wav
    python tools/voice.py roteiro.txt --provider elevenlabs --voice <VOICE_ID> --out projects/x/voice.wav
    python tools/voice.py roteiro.txt --provider kokoro --voice pm_alex --out projects/x/voice.wav
    opções: --target 60   (ajusta o tempo com atempo, 0.85–1.25 recomendado)   --pause-max 0.24 --pause-to 0.16

Provedores:
  edge        GRÁTIS, sem chave.            pip install edge-tts          vozes pt-BR: pt-BR-AntonioNeural, pt-BR-FranciscaNeural, pt-BR-ThalitaMultilingualNeural
  elevenlabs  pago, qualidade máxima.       defina ELEVENLABS_API_KEY no .env/ambiente (NUNCA cole a chave no prompt)
  kokoro      grátis, 100% local.           pip install kokoro soundfile   (lang 'p' = pt-BR; vozes pf_dora, pm_alex, pm_santa)

Depois rode tools/align.py para obter o timestamp de cada palavra e ancorar cortes/placas/efeitos nelas.
Precisa de ffmpeg no PATH. As pausas são encurtadas com numpy (silêncios > pause-max viram pause-to).
"""
import argparse, asyncio, json, os, subprocess, sys, tempfile, urllib.request, wave

import numpy as np


def ff(*args):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *args], check=True)


def tts_edge(text, voice, out):
    import edge_tts
    async def run():
        await edge_tts.Communicate(text, voice or "pt-BR-AntonioNeural", rate="+0%").save(out)
    asyncio.run(run())


def tts_elevenlabs(text, voice, out):
    key = os.environ.get("ELEVENLABS_API_KEY")
    if not key:
        env = os.path.join(os.getcwd(), ".env")
        if os.path.exists(env):
            for line in open(env, encoding="utf-8"):
                if line.startswith("ELEVENLABS_API_KEY="):
                    key = line.split("=", 1)[1].strip().strip('"')
    if not key:
        sys.exit("Defina ELEVENLABS_API_KEY no ambiente ou em .env")
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice}?output_format=mp3_44100_128",
        data=json.dumps({"text": text, "model_id": "eleven_multilingual_v2"}).encode(),
        headers={"xi-api-key": key, "Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r, open(out, "wb") as f:
        f.write(r.read())


def tts_kokoro(text, voice, out):
    import soundfile as sf
    from kokoro import KPipeline
    pipe = KPipeline(lang_code="p")
    chunks = [np.asarray(a) for _, _, a in pipe(text, voice=voice or "pm_alex")]
    sf.write(out, np.concatenate(chunks), 24000)


def shorten_pauses(wav_in, wav_out, pause_max=0.24, pause_to=0.16, thr_db=-42):
    with wave.open(wav_in, "rb") as w:
        sr, n = w.getframerate(), w.getnframes()
        y = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32) / 32768
    hop = int(sr * 0.01)
    rms = np.array([np.sqrt(np.mean(y[i:i + hop] ** 2) + 1e-12) for i in range(0, len(y) - hop, hop)])
    silent = 20 * np.log10(rms + 1e-12) < thr_db
    out, i = [], 0
    while i < len(silent):
        j = i
        while j < len(silent) and silent[j] == silent[i]:
            j += 1
        seg = y[i * hop:j * hop]
        if silent[i] and (j - i) * 0.01 > pause_max and i > 0 and j < len(silent):
            seg = seg[: int(pause_to * sr)]
        out.append(seg)
        i = j
    z = np.concatenate(out)
    with wave.open(wav_out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
        w.writeframes((np.clip(z, -1, 1) * 32767).astype(np.int16).tobytes())
    return len(z) / sr


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--provider", default="edge", choices=["edge", "elevenlabs", "kokoro"])
    ap.add_argument("--voice", default=None)
    ap.add_argument("--out", default="voice.wav")
    ap.add_argument("--target", type=float, default=None)
    ap.add_argument("--pause-max", type=float, default=0.24)
    ap.add_argument("--pause-to", type=float, default=0.16)
    a = ap.parse_args()
    text = open(a.script, encoding="utf-8").read().strip()
    tmpd = tempfile.mkdtemp()
    raw = os.path.join(tmpd, "raw.mp3" if a.provider != "kokoro" else "raw.wav")
    {"edge": tts_edge, "elevenlabs": tts_elevenlabs, "kokoro": tts_kokoro}[a.provider](text, a.voice, raw)
    w1 = os.path.join(tmpd, "a.wav")
    ff("-i", raw, "-ac", "1", "-ar", "24000", w1)
    w2 = os.path.join(tmpd, "b.wav")
    dur = shorten_pauses(w1, w2, a.pause_max, a.pause_to)
    final = w2
    if a.target:
        k = max(0.8, min(1.3, dur / a.target))
        final = os.path.join(tmpd, "c.wav")
        ff("-i", w2, "-filter:a", f"atempo={k:.4f}", final)
        print(f"duração {dur:.1f}s -> alvo {a.target}s (atempo {k:.3f}; se k fugir de 0.9–1.15 reescreva o roteiro)")
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    ff("-i", final, "-ar", "44100", a.out)
    print("ok ->", a.out)


if __name__ == "__main__":
    main()
