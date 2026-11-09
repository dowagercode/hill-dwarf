"""Draws every chapter title in low-res pixel blackletter and saves game/art/title-NN.png.

usage: python3 tools/make_titles.py [font.ttf] [--preview]
The font is only used to draw the pictures; it is not copied into the game.
Default font: Blackletter Extrabold (installed in ~/Library/Fonts; it reads clearly when small).
Uses the headless browser from tests/cdp.py to draw the text.
"""
import base64, json, os, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
args = [a for a in sys.argv[1:] if not a.startswith("--")]
font = Path(args[0] if args else os.path.expanduser("~/Library/Fonts/BlackletterExtrabold-51DV.ttf"))
preview = "--preview" in sys.argv

src = (ROOT / "game/015-chapters.js").read_text()
block = src[src.index("const CHAPTERS = ["):src.index("];", src.index("const CHAPTERS = ["))]
titles = re.findall(r'^\s*"((?:[^"\\]|\\.)*)",', block, re.M)
assert len(titles) == 18, len(titles)

out = ROOT / "tests/out"; out.mkdir(parents=True, exist_ok=True)
page = out / "titles.html"
b64 = base64.b64encode(font.read_bytes()).decode()
page.write_text(f"""<!doctype html><meta charset="utf-8"><style>@font-face {{ font-family: BL; src: url(data:font/ttf;base64,{b64}); }}
body {{ background: #000; margin: 0; }}</style><body><canvas id="c"></canvas>""")

# Each title: drawn at a small size, split onto two lines if long, then snapped to hard on/off pixels.
js = r"""
(async () => {
  await document.fonts.load("20px BL");
  const titles = %s, SIZE = 22, MAXW = 236, out = {};
  const c = document.getElementById("c"), x = c.getContext("2d");
  const lines = (t) => {
    x.font = SIZE + "px BL";
    if (x.measureText(t).width <= MAXW) return [t];
    const w = t.split(" "); let best = [t], bestD = 1e9;
    for (let i = 1; i < w.length; i++) {
      const a = w.slice(0, i).join(" "), b = w.slice(i).join(" ");
      const d = Math.max(x.measureText(a).width, x.measureText(b).width);
      if (d < bestD) { bestD = d; best = [a, b]; }
    }
    return best;
  };
  titles.forEach((t, i) => {
    const ls = lines(t);
    x.font = SIZE + "px BL";
    const W = Math.ceil(Math.max(...ls.map((l) => x.measureText(l).width))) + 6, LH = Math.round(SIZE * 1.15), H = LH * ls.length + 8;
    c.width = W; c.height = H;
    x.font = SIZE + "px BL"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#fff";
    ls.forEach((l, k) => x.fillText(l, W / 2, 4 + LH * (k + 1) - Math.round(SIZE * 0.25)));
    const im = x.getImageData(0, 0, W, H), d = im.data;
    for (let p = 0; p < d.length; p += 4) { const on = d[p + 3] > 110; d[p] = 236; d[p + 1] = 228; d[p + 2] = 210; d[p + 3] = on ? 255 : 0; }
    x.putImageData(im, 0, 0);
    out[String(i + 1).padStart(2, "0")] = c.toDataURL("image/png");
  });
  return JSON.stringify(out);
})()
""" % json.dumps(titles)

r = subprocess.run([sys.executable, str(ROOT / "tests/cdp.py"), page.as_uri(), str(out / "titles"), js], capture_output=True, text=True, timeout=180)
line = next((l for l in r.stdout.splitlines() if l.startswith("step 1 {")), None)
if not line:
    sys.exit("drawing failed:\n" + r.stdout[-2000:] + r.stderr[-2000:])
imgs = json.loads(line[len("step 1 "):])
dest = out / "titles-preview" if preview else ROOT / "game/art"
dest.mkdir(exist_ok=True)
for k, v in imgs.items():
    (dest / f"title-{k}.png").write_bytes(base64.b64decode(v.split(",", 1)[1]))
print(f"wrote {len(imgs)} titles to {dest.relative_to(ROOT)} using {font.name}")
