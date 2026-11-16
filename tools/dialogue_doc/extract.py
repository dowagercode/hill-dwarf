# Pull every dialogue line from game/*.js, in source order, into JSON: [{file, title, lines:[[lineno, speaker, text]]}]
import re, json, sys, pathlib
root = pathlib.Path(sys.argv[1])
pair = re.compile(r'\[\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"\s*\]')
cast = set(re.findall(r'^\s*"?([A-Z][\w\x27 ]*?)"?\s*:\s*\{', (root / "game/010-settings.js").read_text().split("const CAST = {",1)[1].split("};",1)[0], re.M))
out = []
for f in sorted((root / "game").glob("*.js")):
    if f.name.startswith("005-"): continue
    src = f.read_text()
    first = src.split("\n", 1)[0]
    title = re.sub(r"^//\s*\S+\.js:\s*", "", first).rstrip(".")
    lines = []
    for m in pair.finditer(src):
        sp, tx = (json.loads('"' + g + '"') for g in m.groups())
        if (sp == "" or sp in cast or any(sp.startswith(c) for c in cast)) and re.search(r"[A-Za-z]", tx):
            lines.append([src.count("\n", 0, m.start()) + 1, sp, tx])
    if lines: out.append({"file": f.name, "title": title, "lines": lines})
json.dump(out, open(sys.argv[2], "w"), indent=0)
print(len(cast), "speakers;", sum(len(c["lines"]) for c in out), "lines in", len(out), "files")
print(sorted(cast))
