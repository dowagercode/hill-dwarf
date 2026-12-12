"""Builds the game into one HTML file: game.html.

Joins the engine (engine/) and your story (game/) into template.html, tucks every
picture in game/art/ into the page, and bakes in three.js and the pixel font,
so game.html runs anywhere with no internet (for example, on an iPad).

    python3 build.py
"""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent

# The engine comes first, then your story files (game/*.js, in name order), then the parts that start the game.
ENGINE_FIRST = ["engine.js", "textures.js", "core.js"]
ENGINE_LAST = ["debug.js", "designer.js", "runtime.js"]
game_files = sorted((ROOT / "game").glob("*.js"))
assert game_files, "no story files in game/"
parts = [ROOT / "engine" / n for n in ENGINE_FIRST] + game_files + [ROOT / "engine" / n for n in ENGINE_LAST]
# Each file starts with a "// ==== game/020-tavern.js ====" line, so the scene designer can tell which file a line of code came from.
code = "\n".join(f"// ==== {p.relative_to(ROOT).as_posix()} ====\n" + p.read_text() for p in parts)

template = (ROOT / "template.html").read_text()
marker = "// __GAME_CODE__ (build.py fills this in from engine/ and game/)"
assert marker in template, "game code marker missing from template.html"
out = template.replace(marker, code)

# Every picture in game/art/ becomes IMAGES["its-file-name"] (no extension).
kinds = {".jpg": "jpeg", ".jpeg": "jpeg", ".png": "png", ".gif": "gif", ".webp": "webp"}
images = {}
for f in sorted((ROOT / "game" / "art").glob("*")):
    if f.suffix.lower() in kinds:
        images[f.stem] = f"data:image/{kinds[f.suffix.lower()]};base64," + base64.b64encode(f.read_bytes()).decode()
out = out.replace("__IMAGES__", json.dumps(images))

# Bake three.js into the page.
three = (ROOT / "vendor" / "three.module.js").read_text()
exp = re.search(r"export\s*\{([^}]*)\};?\s*$", three)
names = []
for part in exp.group(1).split(","):
    part = part.strip()
    if not part:
        continue
    if " as " in part:
        local, public = [x.strip() for x in part.split(" as ")]
        names.append(f"{public}: {local}")
    else:
        names.append(part)
three_inline = "const THREE = (() => {\n" + three[: exp.start()] + "\nreturn { " + ", ".join(names) + " };\n})();"
import_line = 'import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";'
assert import_line in out, "three.js import line not found"
out = out.replace(import_line, three_inline)

# Bake the fonts into the page: the pixel font for the interface, a blackletter for the titles.
def face(family, file):
    data = base64.b64encode((ROOT / "vendor" / file).read_bytes()).decode()
    return (f'@font-face {{ font-family: "{family}"; font-style: normal; font-weight: 400; '
            f'src: url(data:font/woff2;base64,{data}) format("woff2"); }}')
font_css = ("<style>" + face("Press Start 2P", "press-start-2p-latin.woff2")
            + face("Title Blackletter", "grenze-gotisch-600-latin.woff2") + "</style>")
out = re.sub(r'<link rel="preconnect"[^>]*>\s*<link href="https://fonts.googleapis.com[^>]*>', lambda m: font_css, out)
assert "fonts.googleapis.com" not in out and "cdn.jsdelivr.net" not in out, "something still loads from the internet"

(ROOT / "game.html").write_text(out)
print("wrote game.html,", len(out) // 1024, "KB")
