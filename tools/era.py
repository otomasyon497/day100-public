"""What may appear on screen in a given year (Klondike review 2026-11-29: a car for "horses", a smartphone for
"telegraph", a gift box for clothes, glass towers for Seattle 1897 and Dawson 1898).
Used by tools/story_check.py (before any run) and tools/audit.py (on GitHub)."""

# first year each icon / set / vehicle may be shown; anything not listed is timeless
ICON_FROM = {"car": 1905, "laptop": 1985, "phone": 1990, "shopping": 1950, "marshmallow": 1950, "bulb": 1880,
             "chart_up": 1800, "chart_down": 1800, "target": 9999, "brain": 9999, "gift": 9999}
# 9999: not banned by date but almost never means what the label says -> always ask for a period icon instead
SET_FROM = {"skyline": 1930, "street": 1910, "office": 1880}  # glass/brick towers, paved street with a cafe, desk lamp office
VEHICLE_FROM = {"car": 1905, "plane": 1914, "train": 1830}
# what to use instead
PERIOD = {"car": "horse / wagon", "phone": "telegraph / letter", "laptop": "book / letter", "gift": "coat / sack / tent",
          "target": "pickaxe / pan / a specific object", "shopping": "sack", "skyline": "frontier (wooden false fronts)",
          "street": "frontier", "office": "office with era='old' or frontier", "plane": "ship / walker / wagon"}


def problems(story):
    """[(shot index, message)] for things that did not exist in the story's year."""
    y = int(story.get("year", 2000)); out = []
    for i, sh in enumerate(story["shots"]):
        icons = [sh.get("icon")] + [d.get("name") for d in sh.get("icons", [])] + [p.get("icon") for p in sh.get("props", [])]
        if sh.get("compare"): icons.append(sh["compare"].get("icon"))
        for ic in filter(None, icons):
            if ICON_FROM.get(ic, 0) > y: out.append((i, f"icon '{ic}' does not fit {y} -> {PERIOD.get(ic, 'a period icon')}"))
        st = "skyline" if sh.get("kind") == "skyline" else sh.get("set")
        if st in SET_FROM and SET_FROM[st] > y and sh.get("era") != "old": out.append((i, f"set '{st}' looks modern for {y} -> {PERIOD.get(st)}"))
        v = sh.get("vehicle")
        if v in VEHICLE_FROM and VEHICLE_FROM[v] > y: out.append((i, f"vehicle '{v}' does not fit {y} -> {PERIOD.get(v)}"))
    return out
