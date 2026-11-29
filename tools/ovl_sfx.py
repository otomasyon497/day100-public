"""Sound for the Remotion layer (overlay/ renders muted): page flips, pinned photos, price tags, the decision countdown,
score rows, HUD money changes. Adds them to work/mix.wav in place (runs on GitHub after tools/overlays.py, before the mux).
python tools/ovl_sfx.py <project_dir>
Timings mirror overlay/src/*.tsx; the sounds are the engine's own synthesized ones (engine/audio.py), so nothing is licensed."""
import json, sys
from pathlib import Path
import numpy as np
import soundfile as sf
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / ".claude/skills/furkanxtopal-2d-longform"))
from engine.audio import SR, place, paper, thud, ding, popfx, tick, scribble, whoosh

P = Path(sys.argv[1]); W = P / "work"
d = json.loads((W / "overlays.json").read_text(encoding="utf-8"))
mix, sr = sf.read(W / "mix.wav", always_2d=True); assert sr == SR, sr
fx = np.zeros_like(mix)


def put(x, t, g):
    if 0 <= t < len(mix) / SR: place(fx, x, t, g)


for it in d["items"]:
    a, b = it["t0"], it["t1"]
    if it["type"] == "diary":
        put(paper(), a, .9); put(scribble(min(1.2, .06 * len(it["note"]))), a + .75, .5)
    elif it["type"] == "doc":
        put(whoosh(.35), a, .5); put(thud(False), a + .45, .6)
    elif it["type"] == "today":
        put(tick(), a + .6, .8); put(ding(), a + .95, .7)
    elif it["type"] == "decision":
        c0, step = a + .8, (b - a - 1.1) / 3
        put(popfx(300), a + .25, .6); put(popfx(420), a + .45, .6)
        for k in range(3): put(tick(), c0 + k * step, 1.0); put(popfx(700), c0 + k * step, .25)
        put(ding(), c0 + 3 * step, .6)
    elif it["type"] == "thennow":
        put(whoosh(.35), a, .5); put(thud(False), a + .45, .5); put(whoosh(.35), it["tB"], .5); put(ding(), it["tB"] + .45, .4)
    elif it["type"] == "endcard":
        put(whoosh(.5), a + .1, .5); put(ding(), a + .6, .5)
    elif it["type"] == "score":
        for r in it["rows"]: put(popfx(380), r["t"], .6)
        for k in range(12): put(tick(), it["tTotal"] + k * .1, .5)
        put(thud(True), it["tTotal"] + 1.4, .8)

prev = None
for h in d["hud"]:
    if prev is not None and h["money"] != prev and not any(a <= h["t"] < b for a, b in d["hide"]):
        put(ding() if h["money"] > prev else popfx(220), h["t"], .35)
    prev = h["money"]

# level: overlay sounds peak about 10 dB under the mix peak, then a soft limit like the engine's loudness pass
pk = np.abs(mix).max() + 1e-9; fpk = np.abs(fx).max() + 1e-9
out = mix + fx * (pk * 10 ** (-10 / 20) / fpk)
out = np.tanh(out / .9) * .9 if np.abs(out).max() > .9 else out
sf.write(W / "mix.wav", out.astype(np.float32), SR)
print(f"overlay sfx: {sum(1 for _ in d['items'])} items -> {W / 'mix.wav'}")
