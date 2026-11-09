"""Draws every chapter title in 16-bit pixel blackletter and saves game/art/title-NN.png,
plus the "Hill Dwarf" logo on the stone lintel above the game (game/art/lintel-logo.png).

usage: python3 tools/make_titles.py [font.ttf] [--preview]
The font is only used to draw the pictures; it is not copied into the game.
Default font: UnifrakturCook Bold (tools/fonts/, SIL Open Font License): true fraktur whose
capitals stay readable at 24px, where fancier blackletters smear into blobs.
Each title gets stepped gold bands, a dark outline and a drop shadow, like a 16-bit title screen.
Uses the headless browser from tests/cdp.py to draw the text.
"""
import base64, json, os, re, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
args = [a for a in sys.argv[1:] if not a.startswith("--")]
font = Path(args[0] if args else ROOT / "tools/fonts/UnifrakturCook-Bold.ttf")
preview = "--preview" in sys.argv

src = (ROOT / "game/015-chapters.js").read_text()
block = src[src.index("const CHAPTERS = ["):src.index("];", src.index("const CHAPTERS = ["))]
titles = re.findall(r'^\s*"((?:[^"\\]|\\.)*)",', block, re.M)
assert len(titles) == 18, len(titles)
# [file name, text, font size in pixels, widest line before splitting]
jobs = [[f"title-{i + 1:02d}", t, 24, 250] for i, t in enumerate(titles)] + [["lintel-logo", "Hill Dwarf", 32, 999]]

out = ROOT / "tests/out"; out.mkdir(parents=True, exist_ok=True)
page = out / "titles.html"
b64 = base64.b64encode(font.read_bytes()).decode()
page.write_text(f"""<!doctype html><meta charset="utf-8"><style>@font-face {{ font-family: BL; src: url(data:font/ttf;base64,{b64}); }}
body {{ background: #000; margin: 0; }}</style><body><canvas id="c"></canvas>""")

# Each title: drawn at the font's own pixel size, split onto two lines if long, snapped to hard
# on/off pixels, then coloured: gold bands from light (top) to dark (bottom) on each line,
# a 1px dark outline, and a dark red shadow one pixel down and right.
js = r"""
(async () => {
  await document.fonts.load("24px BL");
  const jobs = %s, PAD = 3, out = {};
  let SIZE, MAXW;
  const BANDS = [[255, 244, 200], [246, 220, 150], [226, 186, 96], [184, 136, 58]];
  const OUTLINE = [36, 20, 10], SHADOW = [92, 30, 16];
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
  for (const [name, t, size, maxw] of jobs) {
    SIZE = size; MAXW = maxw;
    await document.fonts.load(SIZE + "px BL");
    const ls = lines(t);
    x.font = SIZE + "px BL";
    const LH = SIZE + 2;
    const W = Math.ceil(Math.max(...ls.map((l) => x.measureText(l).width))) + PAD * 2 + 2, H = LH * ls.length + PAD * 2 + 2;
    c.width = W; c.height = H;
    x.font = SIZE + "px BL"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#fff";
    ls.forEach((l, k) => x.fillText(l, Math.round(W / 2), PAD + LH * (k + 1) - Math.round(SIZE * 0.22)));
    const im = x.getImageData(0, 0, W, H), d = im.data;
    const on = new Uint8Array(W * H);
    for (let p = 0; p < W * H; p++) on[p] = d[p * 4 + 3] > 110 ? 1 : 0;
    const at = (px, py) => px >= 0 && py >= 0 && px < W && py < H && on[py * W + px];
    // Top and bottom of the ink on each line, for the gold bands.
    const span = ls.map(() => [1e9, -1]);
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) if (on[py * W + px]) {
      const k = Math.min(ls.length - 1, Math.max(0, Math.floor((py - PAD) / LH))); span[k][0] = Math.min(span[k][0], py); span[k][1] = Math.max(span[k][1], py);
    }
    const put = (p, rgb) => { d[p * 4] = rgb[0]; d[p * 4 + 1] = rgb[1]; d[p * 4 + 2] = rgb[2]; d[p * 4 + 3] = 255; };
    for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
      const p = py * W + px;
      if (on[p]) {
        const k = Math.min(ls.length - 1, Math.max(0, Math.floor((py - PAD) / LH))), [t0, t1] = span[k];
        put(p, BANDS[Math.min(BANDS.length - 1, Math.floor((py - t0) / Math.max(1, t1 - t0 + 1) * BANDS.length))]);
      } else if (at(px - 1, py) || at(px + 1, py) || at(px, py - 1) || at(px, py + 1)) put(p, OUTLINE);
      else if (at(px - 1, py - 1) || at(px - 2, py - 1) || at(px - 1, py - 2) || at(px - 2, py - 2)) put(p, SHADOW);
      else d[p * 4 + 3] = 0;
    }
    x.putImageData(im, 0, 0);
    out[name] = c.toDataURL("image/png");
  }
  return JSON.stringify(out);
})()
""" % json.dumps(jobs)

r = subprocess.run([sys.executable, str(ROOT / "tests/cdp.py"), page.as_uri(), str(out / "titles"), js], capture_output=True, text=True, timeout=180)
line = next((l for l in r.stdout.splitlines() if l.startswith("step 1 {")), None)
if not line:
    sys.exit("drawing failed:\n" + r.stdout[-2000:] + r.stderr[-2000:])
imgs = json.loads(line[len("step 1 "):])
dest = out / "titles-preview" if preview else ROOT / "game/art"
dest.mkdir(exist_ok=True)
for k, v in imgs.items():
    (dest / f"{k}.png").write_bytes(base64.b64decode(v.split(",", 1)[1]))
print(f"wrote {len(imgs)} pictures to {dest.relative_to(ROOT)} using {font.name}")
