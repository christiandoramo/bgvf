#!/usr/bin/env python3
"""align.py — timestamp de CADA palavra da locução (faster-whisper). Todo corte, placa e gesto deve começar numa palavra real.

    python tools/align.py projects/x/voice.wav --lang pt --out projects/x/

Gera words.json e words.js (window.WORDS = [{w,start,end,i}]). No HTML:
    <script src="words.js"></script>
    const at = (palavra, n = 1) => WORDS.filter(x => x.w === palavra)[n - 1].start;   // n-ésima ocorrência!
    Film.cue(at('afunda'), 'pop');

ATENÇÃO (pegadinha do estudo): palavras repetidas ("e", "isso") — use a n-ésima ocorrência, senão o corte cai na linha errada.
Instalação: pip install faster-whisper   (modelo 'small' roda bem em CPU; use --model large-v3 se tiver GPU)
"""
import argparse, json, os, re, unicodedata


def norm(s):
    s = unicodedata.normalize("NFKD", s.lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]", "", s)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("audio")
    ap.add_argument("--lang", default="pt")
    ap.add_argument("--model", default="small")
    ap.add_argument("--out", default=".")
    a = ap.parse_args()
    from faster_whisper import WhisperModel
    m = WhisperModel(a.model, compute_type="auto")
    segs, _ = m.transcribe(a.audio, language=a.lang, word_timestamps=True, vad_filter=False)
    words = []
    for s in segs:
        for w in s.words:
            t = norm(w.word)
            if t:
                words.append({"w": t, "raw": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3), "i": len(words)})
    os.makedirs(a.out, exist_ok=True)
    json.dump(words, open(os.path.join(a.out, "words.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    open(os.path.join(a.out, "words.js"), "w", encoding="utf-8").write("window.WORDS = " + json.dumps(words, ensure_ascii=False) + ";\n")
    print(f"{len(words)} palavras -> {a.out}/words.json + words.js")


if __name__ == "__main__":
    main()
