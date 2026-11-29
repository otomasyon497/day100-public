"""Audit a Day 100 History project before the user sees it (user request 2026-11-29).
python tools/audit.py <project_dir>   -> <P>/work/audit.txt (+ audit_sheet_*.jpg when the mp4 exists)
Static checks on story.json and video checks on out/*.mp4 for the errors the user found in v1:
overlapping texts, arms left raised, screens held too long or too static, long/clashing texts, stale calendars."""
import json, subprocess, sys
from pathlib import Path
import numpy as np

P = Path(sys.argv[1]); W = P / "work"; W.mkdir(exist_ok=True)
d = json.loads((P / "story.json").read_text(encoding="utf-8"))
UP = {"celebrate", "point", "present", "present_left", "wave", "tiphat", "hold", "push", "stressed", "explain", "facepalm", "shrug"}
out = []


def flag(i, sh, msg):
    out.append(f"shot {i:3d} {sh.get('kind', ''):8s} s={sh.get('s')}: {msg}")


prev_kind, run = None, 0
for i, sh in enumerate(d["shots"]):
    k = sh.get("kind")
    if sh.get("tag") and sh.get("lower_third"): flag(i, sh, "tag and lower_third both bottom-left")
    chars = sh.get("chars", [])
    for ch in chars:
        if ch.get("pose") in UP and not any(b.get("pose") == "idle" for b in ch.get("beats", [])):
            flag(i, sh, f"{ch['id']} keeps pose '{ch['pose']}' (no idle beat)")
    if k == "closeup" and sh.get("pose") in UP and not any(b.get("pose") == "idle" for b in sh.get("beats", [])):
        flag(i, sh, f"closeup keeps pose '{sh['pose']}' (no idle beat)")
    xs = [ch.get("x") for ch in chars if ch.get("x") is not None]
    for L in sh.get("labels", []) + sh.get("props", []):
        if L.get("x") is not None and any(abs(L["x"] - x) < 230 for x in xs):
            flag(i, sh, f"'{L.get('text', L.get('icon'))}' placed on a character (x={L['x']})")
    for xa in range(len(xs)):
        for xb in range(xa + 1, len(xs)):
            if abs(xs[xa] - xs[xb]) < 260: flag(i, sh, f"characters too close ({xs[xa]}, {xs[xb]})")
    for L in sh.get("labels", []):
        if len(L["text"].split()) > 4: flag(i, sh, f"label too long: '{L['text']}'")
    if k == "versus":
        for side in ("left", "right"):
            t = sh[side].get("title", "")
            if len(t) > 16: flag(i, sh, f"versus title may collide: '{t}'")
    if k == "map" and len(sh.get("labels", [])) + len(sh.get("places", [])) > 4: flag(i, sh, "crowded map (labels + places > 4)")
    if k == "counter" and sh.get("icon") and sh.get("compare"): flag(i, sh, "counter with icon and compare: check overlap")
    if sh.get("set") == "office" and not sh.get("calendar"): flag(i, sh, "office set without calendar date (shows MAY 12)")
    run = run + 1 if k == prev_kind else 1; prev_kind = k
    if run >= 3: flag(i, sh, f"third '{k}' in a row")

# timeline checks (user, 2026-11-29: 6:30 / 6:42 / 7:11 "the screen passes before you can read it"; never under 10 min)
if (P / "timing.json").exists():
    sys.path.insert(0, str(Path(__file__).resolve().parent.parent / ".claude/skills/furkanxtopal-2d-longform"))
    from engine.render import load_project
    _, tl, _ = load_project(str(P))
    for s in tl.shots:
        dur = s["t1"] - s["t0"]; lim = 2.9 if not s.get("silent") else 1.2
        if dur < lim: out.append(f"shot {s['k']:3d} {s['spec'].get('kind', ''):8s} at {int(s['t0'] // 60)}:{s['t0'] % 60:04.1f}: only {dur:.1f} s on screen")
    if tl.duration < 600: out.append(f"LENGTH {tl.duration / 60:.2f} min: under 10 minutes (user rule)")
    # label layout: the engine's own boxes (labels vs HUD, heads, place names, each other)
    from engine import shots as SH
    from engine.render import _G, setup
    setup(str(P))
    for s in tl.shots:
        try:
            shot = SH.build(s, tl, _G["cast"], _G["env"]); shot.layout_labels()
        except Exception as e:
            out.append(f"shot {s['k']:3d}: layout check failed ({e})"); continue
        for L in shot.layout_log:
            if L.get("clash"): out.append(f"shot {s['k']:3d} {s['spec'].get('kind', ''):8s} at {int(L['t'] // 60)}:{L['t'] % 60:04.1f}: label '{L['text']}' has no free spot")
    sys.path.insert(0, str(Path(__file__).resolve().parent))
    from era import problems
    for i, msg in problems(d): out.append(f"shot {i:3d}: {msg}")
    ov = P / "work" / "overlays.json"
    if ov.exists():
        items = json.loads(ov.read_text(encoding="utf-8"))["items"]
        for a in items:
            for b in items:
                if a is not b and b["type"] != "today" and a["t0"] < b["t1"] - .05 and b["t0"] < a["t1"] - .05 and a["t0"] <= b["t0"]:
                    out.append(f"overlay {a['type']} at {a['t0']:.1f}s overlaps {b['type']} at {b['t0']:.1f}s")

TITLES = [(x["t0"], x["t1"]) for x in tl.shots if x["spec"].get("kind") == "title"] if (P / "timing.json").exists() else []
# video checks: holds and static stretches
mp4 = next((P / "out").glob("*.mp4"), None) if (P / "out").exists() else None
if mp4:
    fps, w, h = 2, 192, 108
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp4), "-vf", f"fps={fps},scale={w}:{h},format=gray", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.int16)
    diff = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
    cut, still = 0, 0
    for j, dv in enumerate(diff):
        t = (j + 1) / fps
        if dv > 18: cut = t
        elif t - cut > 7.0 and abs(t - cut - 7.0) < 0.26: out.append(f"video {int(t // 60)}:{t % 60:04.1f}: no cut for 7 s")
        still = still + 1 if dv < 0.6 else 0
        if still == int(4 * fps): out.append(f"video {int(t // 60)}:{t % 60:04.1f}: nearly static for 4 s")
    # empty / black frames (Klondike: 1-2 s of plain background before counters and photos, black flashes at diary pages)
    col = subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp4), "-vf", f"fps={fps},scale={w}:{h}", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    cf = np.frombuffer(col, np.uint8).reshape(-1, h, w, 3).astype(np.int16)
    body = cf[:, :, : int(w * .74)]  # leave out the HUD corner
    flat = body.reshape(len(cf), -1, 3).std(axis=1).mean(axis=1) < 9
    dark = body.mean(axis=(1, 2, 3)) < 14
    for name, m in (("empty frame (plain background)", flat & ~dark), ("black frame", dark)):
        j = 0
        while j < len(m):
            if m[j]:
                k2 = j
                while k2 + 1 < len(m) and m[k2 + 1]: k2 += 1
                inside_title = any(a_ - .3 <= j / fps <= b_ for a_, b_ in TITLES)  # spoken title cards are black on purpose
                if (k2 - j + 1) / fps >= (.5 if name.startswith("empty") else .25) and not inside_title: out.append(f"video {int(j / fps // 60)}:{j / fps % 60:04.1f}: {name} for {(k2 - j + 1) / fps:.1f} s")
                j = k2 + 1
            else: j += 1
    # contact sheets of the whole video, 2 frames a second with the time under each, for the frame-by-frame review
    for f_ in W.glob("full_*.jpg"): f_.unlink()
    font = next((q for q in ("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",) if Path(q).exists()), None)
    vf = "fps=2,scale=384:216" + (f",drawtext=fontfile={font}:text='%{{pts\\:hms}}':x=6:y=6:fontsize=20:fontcolor=white:box=1:boxcolor=black@0.6" if font else "") + ",tile=5x8"
    subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp4), "-vf", vf, "-q:v", "4", str(W / "full_%02d.jpg")], check=False)
(W / "audit.txt").write_text("\n".join(out) + "\n", encoding="utf-8")
print(f"{len(out)} findings -> {W / 'audit.txt'}")
for line in out[:60]: print(" ", line)
