// Runs the story files (game/*.js) in a sandbox with stand-in engine functions, and records every
// pixelSprite(name, rows, pal) call with the file and line it came from. Called by extract_sprites.py.
// usage: node extract_sprites.js <repo-root>   (prints JSON)
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.resolve(process.argv[2] || path.join(__dirname, "..", ".."));
const files = fs.readdirSync(path.join(root, "game")).filter((f) => f.endsWith(".js")).sort();

const found = [], made = new Set();
let current = null;
// A stand-in for anything the sandbox does not know: callable, indexable, never throws.
const stub = () => new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === "then" ? undefined : k === Symbol.iterator ? function* () {} : stub()),
  apply: () => stub(), construct: () => stub(), set: () => true,
});
const real = {
  console: { log() {}, warn() {}, error() {} },
  Math, JSON, Object, Array, String, Number, Boolean, Set, Map, Promise, Symbol, Date, RegExp, Error, parseInt, parseFloat, isNaN,
  setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, clearInterval() {},
  pixelSprite(name, rows, pal) {
    const m = (new Error().stack.split("\n").find((l) => /game[\/\\]\d/.test(l)) || "").match(/game[\/\\]([^:)]+):(\d+)/);
    made.add(name);
    found.push({ name, rows: [...rows], pal: { ...pal }, file: m ? "game/" + m[1] : "?", line: m ? +m[2] : 0 });
  },
  SPR: new Proxy({}, { get: (t, k) => (made.has(k) ? stub() : undefined) }),   // "if (!SPR.x) pixelSprite(...)" runs once per name
  LV: {}, IMAGES: stub(), THREE: stub(),
};
const sandbox = new Proxy(real, {
  has: () => true,
  get: (t, k) => (k in t ? t[k] : k === Symbol.unscopables ? undefined : (t[k] = stub())),
  set: (t, k, v) => ((t[k] = v), true),
});
const ctx = vm.createContext(sandbox);
const E = (src) => vm.runInContext(src, ctx, { timeout: 2000 });

const skipped = [];
for (const f of files) {
  if (process.env.DBG) console.error("load", f);
  if (f === "005-voice-lines.js") continue;       // generated; no sprites
  try { new vm.Script(fs.readFileSync(path.join(root, "game", f), "utf8"), { filename: "game/" + f }).runInContext(ctx, { timeout: 2000 }); }
  catch (e) { skipped.push(f + ": " + e.message); }
}
(async () => {
  const tryCall = async (label, fn) => {
    if (process.env.DBG) console.error("run", label);
    const timer = setTimeout(() => {}, 0);
    try { await Promise.race([Promise.resolve(fn()), new Promise((r) => setTimeout(r, 3000))]); } catch (e) { skipped.push(label + ": " + e.message); }
    clearTimeout(timer);
  };
  const names = E("typeof loadArt === 'function' ? 'loadArt' : ''");
  if (names) await tryCall("loadArt", () => E("loadArt()"));
  // Every room builder, and any other top-level function that mentions pixelSprite, runs once.
  const lvIds = Object.keys(real.LV);
  for (const id of lvIds) await tryCall("LV." + id, () => E("LV[" + JSON.stringify(id) + "]()"));
  const re = /^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm;
  for (const f of files) {
    const src = fs.readFileSync(path.join(root, "game", f), "utf8");
    for (const m of src.matchAll(re)) {
      const n = m[1];
      if (n === "loadArt") continue;
      const body = src.slice(m.index, m.index + 6000);
      if (/pixelSprite|sprite\(/.test(body)) await tryCall(n, () => E(n + "()"));
    }
  }
  // Keep one entry per name + identical drawing; name clashes with a different drawing get the file as a suffix.
  const out = [], seen = new Map();
  for (const s of found) {
    const sig = JSON.stringify([s.rows, s.pal]);
    const list = seen.get(s.name) || [];
    if (list.some((x) => x.sig === sig)) continue;
    const id = list.length ? s.name + "@" + s.file.replace(/^game\//, "").replace(/\.js$/, "") : s.name;
    list.push({ sig }); seen.set(s.name, list);
    out.push({ id, name: s.name, file: s.file, line: s.line, w: Math.max(...s.rows.map((r) => r.length)), h: s.rows.length, rows: s.rows, pal: s.pal });
  }
  process.stdout.write(JSON.stringify({ sprites: out, skipped }, null, 0));
})();
