"""Contact sheets from a folder of fN.jpg stills (12 per sheet, 4 columns): python tools/sheet.py <dir> <out_prefix>"""
import glob, re, subprocess, sys
src, pre = sys.argv[1], sys.argv[2]
fs = sorted(glob.glob(f"{src}/f*.jpg"), key=lambda s: int(re.findall(r"f(\d+)\.jpg$", s)[0]))
for k in range(0, len(fs), 12):
    part = fs[k:k + 12]; n = len(part); args = sum([["-i", f] for f in part], [])
    lay = "|".join(f"{(i % 4) * 480}_{(i // 4) * 270}" for i in range(n))
    fc = "".join(f"[{i}:v]scale=480:270[s{i}];" for i in range(n)) + "".join(f"[s{i}]" for i in range(n))
    fc += f"xstack=inputs={n}:layout={lay}:fill=black" if n > 1 else "null"
    subprocess.run(["ffmpeg", "-v", "error", "-y", *args, "-filter_complex", fc, f"{pre}_{k // 12 + 1}.jpg"], check=True)
print(len(fs), "stills ->", pre)
