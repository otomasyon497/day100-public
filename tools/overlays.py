"""story.json + timing.json -> work/overlays.json, the timeline the Remotion layer (overlay/) draws on top of the engine video.
python tools/overlays.py <project_dir>
Layers (user request 2026-11-29, ideas A-F): HUD (day, money, health, food), real documents, today's-money stamps,
decision pauses, diary pages, survival score."""
import json, sys
from pathlib import Path
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / ".claude/skills/furkanxtopal-2d-longform"))
from engine.render import load_project
from engine.kit import FPS, W, H
import skia
OVL = HERE.parent / "overlay"

P = Path(sys.argv[1])
story, tl, cast = load_project(str(P))
items, hide, days = [], [], []
HIDE_KINDS = {"title", "versus"}


def cue(sh, at, default=0.0):
    return round(tl.cue(sh, at, default), 3)


for sh in tl.shots:
    sp = sh["spec"]; t0, t1 = round(sh["t0"], 3), round(sh["t1"], 3)
    if sp.get("kind") in HIDE_KINDS or sp.get("doc") or sp.get("score") or sp.get("thennow") or sp.get("endcard"): hide.append([t0, t1])
    # engine labels in the top slots (0 and 3) on the right half sit under the HUD (v3 render: "MY GOLD", "YOUR SCORE?"):
    # the HUD steps aside while such a label is on screen
    elif sp.get("labels") and sp.get("kind") != "map":
        xs = [c.get("x", 960) for c in sp.get("chars", [])]
        dx = (sp.get("side", "left") != "right") if sp.get("kind") == "closeup" else (not xs or sum(xs) / len(xs) < 960)
        for i, L in enumerate(sp["labels"]):
            right = L["x"] > 900 if L.get("x") is not None else dx
            if right and i % 4 in (0, 3) and L.get("y", 0) < 520: hide.append([cue(sh, L.get("at"), .25 + .2 * i) - .2, t1])
    # a shot can ask the HUD to step aside from a cue word on (map labels near the top right)
    if sp.get("hud_hide"): hide.append([cue(sh, sp["hud_hide"] if isinstance(sp["hud_hide"], str) else None, 0.0) - .2, t1])
    if sp.get("day") and (not days or days[-1]["day"] != sp["day"]): days.append({"t": t0, "day": sp["day"]})
    if sp.get("doc"):
        dc = sp["doc"]; im = skia.Image.open(str(OVL / "public" / dc["img"]))
        items.append(dict(type="doc", t0=cue(sh, dc.get("at"), .1), t1=t1, img=dc["img"], caption=dc["caption"], credit=dc["credit"],
                          ar=round(im.width() / im.height(), 4)))
    if sp.get("today"):
        td = sp["today"]; a = cue(sh, td.get("at"), .3); items.append(dict(type="today", t0=a, t1=min(t1, a + 4.0), then=td["then"], now=td["now"], year=str(story.get("year", 1849))))
    if sp.get("decision"):
        dd = sp["decision"]; items.append(dict(type="decision", t0=t0, t1=t1, n=dd["n"], a=dd["a"], b=dd["b"]))
    if sp.get("diary"):
        dy = sp["diary"]; items.append(dict(type="diary", t0=t0, t1=t1, day=dy["day"], date=dy["date"], note=dy["note"]))
    if sp.get("thennow"):
        tn = sp["thennow"]
        items.append(dict(type="thennow", t0=cue(sh, tn.get("at"), .1), t1=t1, tB=cue(sh, tn.get("at_b"), .45), a=tn["a"], b=tn["b"],
                          la=tn.get("la", "THEN"), lb=tn.get("lb", "TODAY"), caption=tn.get("caption", ""), credit=tn.get("credit", "")))
    if sp.get("endcard"):
        ec = sp["endcard"]; items.append(dict(type="endcard", t0=t0, t1=t1, img=ec["img"], title=ec["title"], sub=ec.get("sub", "WATCH THIS ONE NEXT")))
    if sp.get("score"):
        sc = sp["score"]
        items.append(dict(type="score", t0=t0, t1=t1, total=sc["total"], tTotal=cue(sh, sc.get("at"), .8),
                          rows=[dict(k=r["k"], v=r["v"], t=cue(sh, r.get("at"), .2 + .2 * i)) for i, r in enumerate(sc["rows"])]))

hud, cur = [], {}
for h in story.get("hud", []):
    cur = dict(cur, **{k: v for k, v in h.items() if k in ("money", "health", "food")})
    hud.append(dict(t=round(tl.sent_span(h["s"])[0], 3), **cur))

out = dict(fps=FPS, width=W, height=H, durationInFrames=tl.total_frames, duration=tl.duration,
           hud=hud, days=days, hide=hide, items=sorted(items, key=lambda x: x["t0"]))
(P / "work").mkdir(exist_ok=True)
(P / "work" / "overlays.json").write_text(json.dumps(out, indent=1, ensure_ascii=False), encoding="utf-8")
print(f"overlays: {len(items)} items, {len(hud)} hud keys, {len(days)} days, {tl.duration / 60:.2f} min -> {P / 'work' / 'overlays.json'}")
# overlap check: two overlay items on screen at once (except today stamps over plain shots)
big = [i for i in items if i["type"] != "today"]
for a in items:
    for b in big:
        if a is not b and a["t0"] < b["t1"] - .05 and b["t0"] < a["t1"] - .05: print("OVERLAP", a["type"], a["t0"], b["type"], b["t0"])
