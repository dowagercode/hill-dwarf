#!/usr/bin/env python3
"""Refreshes the sprite list for the character designer.

Scans game/*.js for every pixelSprite(name, rows, pal) call (including ones whose rows are built by helper
code, such as the turnips and beetles), and writes:
  sprites.json  the list (name, source file and line, rows, palette)
  sprites.js    the same list as a script, so index.html also works when opened straight from disk

    python3 tools/character-designer/extract_sprites.py

Needs node (the story files are run once in a sandbox by extract_sprites.js; nothing else is touched).
"""
import json
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent

try:
    res = subprocess.run(["node", str(HERE / "extract_sprites.js"), str(ROOT)], capture_output=True, text=True, timeout=300)
except FileNotFoundError:
    sys.exit("node was not found. Install node, or keep the sprites.json that is already here.")
if res.returncode != 0:
    sys.exit("extract_sprites.js failed:\n" + res.stderr)
data = json.loads(res.stdout)
sprites = data["sprites"]
(HERE / "sprites.json").write_text(json.dumps({"sprites": sprites}, indent=1) + "\n")
(HERE / "sprites.js").write_text("// Written by extract_sprites.py. Do not edit.\nwindow.SPRITES_DATA = " + json.dumps({"sprites": sprites}) + ";\n")
print(f"wrote {len(sprites)} sprites to sprites.json and sprites.js")
for s in data["skipped"]:
    print("  note:", s)
