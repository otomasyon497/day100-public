"""Kokoro TTS for a hundred-days project: script.txt -> voice.wav (24 kHz mono).
Usage: python make_voice.py <project_dir> [voice] [speed]
Chapter lines starting with '# ' are skipped (the engine shows them as silent cards)."""
import sys
from pathlib import Path
import numpy as np
import soundfile as sf
from kokoro import KPipeline

P = Path(sys.argv[1])
VOICE = sys.argv[2] if len(sys.argv) > 2 else "bm_george"
SPEED = float(sys.argv[3]) if len(sys.argv) > 3 else 1.0
SR = 24000
pipe = KPipeline(lang_code=VOICE[0], repo_id="hexgrad/Kokoro-82M")
paras = [l.strip() for l in (P / "script.txt").read_text(encoding="utf-8").splitlines() if l.strip() and not l.startswith("#")]
out = []
for i, para in enumerate(paras, 1):
    for r in pipe(para, voice=VOICE, speed=SPEED):
        a = r.audio if hasattr(r, "audio") else r[2]
        out.append(np.asarray(a, dtype=np.float32))
    out.append(np.zeros(int(SR * 0.45), dtype=np.float32))
    print(f"{i}/{len(paras)}", flush=True)
wav = np.concatenate(out)
sf.write(P / "voice.wav", wav, SR)
print(f"voice.wav {len(wav)/SR/60:.2f} min, voice {VOICE}, speed {SPEED}")
