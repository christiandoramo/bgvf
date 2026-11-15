#!/usr/bin/env python3
"""beats.py — mede BPM, beats, tempos fortes (downbeats) e picos de ataque de uma música.

    python tools/beats.py minha_musica.mp3 --out projects/meu-video/

Gera  <out>/beats.json  e  <out>/beats.js  (window.BEATS = {...}) para o HTML usar:
    <script src="beats.js"></script>   ->   BEATS.bpm, BEATS.beats[], BEATS.downbeats[], BEATS.hits[]

Usa librosa se estiver instalado; senão cai num detector simples só com numpy (precisa de ffmpeg no PATH).
Se a música for SINTETIZADA pelo motor (Film.music) não precisa disto: a grade é exata (Film.beat(i)).
"""
import argparse, json, os, subprocess, sys, tempfile, wave

import numpy as np


def load_mono(path, sr=22050):
    tmp = tempfile.NamedTemporaryFile(suffix=".wav", delete=False).name
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-ac", "1", "-ar", str(sr), tmp], check=True)
    with wave.open(tmp, "rb") as w:
        raw = w.readframes(w.getnframes())
    os.unlink(tmp)
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0, sr


def analyze_librosa(y, sr):
    import librosa
    tempo, frames = librosa.beat.beat_track(y=y, sr=sr, units="frames")
    beats = librosa.frames_to_time(frames, sr=sr).round(3).tolist()
    onset = librosa.onset.onset_strength(y=y, sr=sr)
    peaks = librosa.util.peak_pick(onset, pre_max=3, post_max=3, pre_avg=3, post_avg=5, delta=0.5, wait=10)
    hits = librosa.frames_to_time(peaks, sr=sr).round(3).tolist()
    return float(np.atleast_1d(tempo)[0]), beats, hits, onset


def analyze_numpy(y, sr):
    hop, n = 512, 1024
    win = np.hanning(n)
    nfr = 1 + (len(y) - n) // hop
    mags = np.abs(np.stack([np.fft.rfft(y[i * hop:i * hop + n] * win) for i in range(nfr)]))
    flux = np.maximum(0, np.diff(np.log1p(mags * 10), axis=0)).sum(axis=1)
    flux = np.concatenate([[0], flux])
    flux = (flux - flux.mean()) / (flux.std() + 1e-9)
    fps = sr / hop
    ac = np.correlate(flux, flux, mode="full")[len(flux) - 1:]
    ac = ac / (ac[0] + 1e-9)

    def acv(l):
        i = int(round(l))
        return ac[i] if 0 <= i < len(ac) else 0.0

    best_s, bpm = -1e9, 120.0
    for b in np.arange(70, 180.5, 0.5):                      # pontua cada BPM pelo período e seus múltiplos
        l = fps * 60 / b
        s = acv(l) + 0.5 * acv(2 * l) + 0.5 * acv(l / 2) + 0.25 * acv(4 * l)
        s *= np.exp(-0.5 * (np.log2(b / 120)) ** 2)           # prior suave perto de 120
        if s > best_s:
            best_s, bpm = s, float(b)
    period = fps * 60 / bpm
    best, phase = -1e9, 0
    for p in np.linspace(0, period, 40, endpoint=False):
        idx = (np.arange(p, len(flux), period)).astype(int)
        s = flux[idx].sum()
        if s > best:
            best, phase = s, p
    beats = [round(float(i / fps), 3) for i in np.arange(phase, len(flux), period)]
    thr = 1.0
    hits = [round(i / fps, 3) for i in range(2, len(flux) - 2) if flux[i] > thr and flux[i] == flux[i - 2:i + 3].max()]
    return float(bpm), beats, hits, flux


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("--out", default=".")
    a = ap.parse_args()
    y, sr = load_mono(a.audio)
    try:
        bpm, beats, hits, _ = analyze_librosa(y, sr)
        engine = "librosa"
    except Exception:
        bpm, beats, hits, _ = analyze_numpy(y, sr)
        engine = "numpy"
    data = {"bpm": round(bpm, 2), "engine": engine, "duration": round(len(y) / sr, 3), "beats": beats, "downbeats": beats[::4], "hits": hits}
    os.makedirs(a.out, exist_ok=True)
    with open(os.path.join(a.out, "beats.json"), "w", encoding="utf-8") as f:
        json.dump(data, f, indent=1)
    with open(os.path.join(a.out, "beats.js"), "w", encoding="utf-8") as f:
        f.write("window.BEATS = " + json.dumps(data) + ";\n")
    print(f"bpm={data['bpm']} ({engine})  beats={len(beats)}  hits={len(hits)}  ->  {a.out}/beats.json + beats.js")


if __name__ == "__main__":
    sys.exit(main())
