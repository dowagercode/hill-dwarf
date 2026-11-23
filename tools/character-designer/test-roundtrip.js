// node tools/character-designer/test-roundtrip.js
// For every sprite in sprites.json: export it, read the text back, and check the rows, the palette and the
// order of the palette keys are identical. Also checks the real source text of simple sprites parses.
const fs = require("fs"), path = require("path");
const IO = require("./sprite-io.js");
const { sprites } = JSON.parse(fs.readFileSync(path.join(__dirname, "sprites.json"), "utf8"));
let bad = 0;
for (const s of sprites) {
  const text = IO.exportSource(s.name, s.rows, s.pal);
  let back;
  try { back = IO.parseSource(text); } catch (e) { console.log("FAIL parse", s.id, e.message); bad++; continue; }
  const same = back.name === s.name && JSON.stringify(back.rows) === JSON.stringify(s.rows) &&
    JSON.stringify(Object.entries(back.pal)) === JSON.stringify(Object.entries(s.pal));
  if (!same) { console.log("FAIL differs", s.id); bad++; }
  if (IO.exportSource(back.name, back.rows, back.pal) !== text) { console.log("FAIL second export differs", s.id); bad++; }
}
// the dwarf as it is written in game/010-settings.js
const src = fs.readFileSync(path.join(__dirname, "..", "..", "game", "010-settings.js"), "utf8");
const a = src.indexOf("const dwarfRows"), b = src.indexOf('pixelSprite("dwarf", dwarfRows, dwarfPal);');
const d = IO.parseSource(src.slice(a, b) + 'pixelSprite("dwarf", dwarfRows, dwarfPal);');
const ref = sprites.find((s) => s.id === "dwarf");
if (JSON.stringify(d.rows) !== JSON.stringify(ref.rows) || JSON.stringify(d.pal) !== JSON.stringify(ref.pal)) { console.log("FAIL real dwarf source"); bad++; }
// the exported dwarf matches the original text line by line (apart from the pal wrapping)
const exp = IO.exportSource("dwarf", ref.rows, ref.pal).split("\n").slice(0, 17).join("\n");
if (exp !== src.slice(a - 2, src.indexOf("const dwarfPal")).trimEnd()) { console.log("NOTE: rows block differs from game/010-settings.js text"); bad++; }
// errors are readable
for (const t of ['pixelSprite("x", mk(1), {})', 'pixelSprite("x", ["ab"], { ".": "#fff" })', "[", 'pixelSprite("x", ["a"], { ab: "#fff" })']) {
  try { IO.parseSource(t); console.log("FAIL should reject", t); bad++; } catch (e) { /* ok */ }
}
console.log(sprites.length + " sprites round-tripped, " + bad + " problems");
process.exit(bad ? 1 : 0);
