// scene-src.js: finds where an object was made in a room's source text, and writes the change report.
// No dependencies; works in the browser (window.SceneSrc) and in node (require), so it can be tested.
//
// The room source is the text of the room function (LV.<id> = () => { ... }). An object's original position is
// matched against the numbers in calls such as put(L, geo, mat, x, y, z, ry), group(L, x, y, z, ry),
// addChar(L, "key", x, z) or any helper call that is given the same x, y, z in a row. It is a best guess:
// positions that are worked out by code (loops, arrays) can't be found.
(function (root) {
  "use strict";
  const EPS = 1e-4;

  // ---------- reading calls ----------
  // Numbers the room defines for itself (const RW = 10, RD = 7;) so that "-RW / 2" can be worked out.
  function constants(text) {
    const env = {};
    const re = /(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*([^;,\n]+?)\s*(?=[,;\n])/g; let m;
    while ((m = re.exec(text))) { const v = evalNum(m[2], env); if (v != null && !(m[1] in env)) env[m[1]] = v; }
    // const RW = 10, RD = 7: the second and later names in one statement
    const re2 = /(?:const|let)\s+((?:[A-Za-z_$][\w$]*\s*=\s*[^;,\n[\]{}()]+,\s*)+[A-Za-z_$][\w$]*\s*=\s*[^;,\n[\]{}()]+)/g;
    while ((m = re2.exec(text))) m[1].split(",").forEach((p) => { const q = p.split("="); if (q.length === 2) { const v = evalNum(q[1], env); if (v != null && !(q[0].trim() in env)) env[q[0].trim()] = v; } });
    return env;
  }
  function evalNum(src, env) {
    let s = String(src).trim();
    if (!s || s.length > 60) return null;
    s = s.replace(/Math\.PI/g, "(" + Math.PI + ")");
    const names = s.match(/[A-Za-z_$][\w$]*/g) || [];
    for (const n of names) { if (!(env && n in env)) return null; }
    if (/[^\w$\s.+\-*/()]/.test(s)) return null;
    try {
      const v = new Function(...Object.keys(env || {}), "return (" + s + ");")(...Object.values(env || {}));
      return typeof v === "number" && isFinite(v) ? v : null;
    } catch { return null; }
  }
  // Skip a string or comment starting at i; returns the new index or i if there is none.
  function skipLit(t, i) {
    const c = t[i];
    if (c === '"' || c === "'" || c === "`") { let j = i + 1; while (j < t.length && t[j] !== c) j += t[j] === "\\" ? 2 : 1; return j + 1; }
    if (c === "/" && t[i + 1] === "/") { const e = t.indexOf("\n", i); return e < 0 ? t.length : e; }
    if (c === "/" && t[i + 1] === "*") { const e = t.indexOf("*/", i + 2); return e < 0 ? t.length : e + 2; }
    return i;
  }
  // Every call name(...) in the text, with its top-level arguments (start, end, text, value).
  function calls(text, env) {
    const out = [];
    for (let i = 0; i < text.length; i++) {
      const j = skipLit(text, i); if (j !== i) { i = j - 1; continue; }
      if (text[i] !== "(") continue;
      let k = i - 1; while (k >= 0 && /[\w$]/.test(text[k])) k--;
      const name = text.slice(k + 1, i); if (!name || /^\d/.test(name)) continue;
      // find the matching ")" and split the arguments at top-level commas
      const args = []; let depth = 0, start = i + 1, p = i + 1, end = -1;
      for (; p < text.length; p++) {
        const q = skipLit(text, p); if (q !== p) { p = q - 1; continue; }
        const ch = text[p];
        if (ch === "(" || ch === "[" || ch === "{") depth++;
        else if (ch === ")" || ch === "]" || ch === "}") {
          if (depth === 0) { end = p; break; }
          depth--;
        } else if (ch === "," && depth === 0) { args.push([start, p]); start = p + 1; }
      }
      if (end < 0) continue;
      if (end > start || args.length) args.push([start, end]);
      out.push({ name, open: i, close: end, args: args.map(([a, b]) => {
        let s = a, e = b; while (s < e && /\s/.test(text[s])) s++; while (e > s && /\s/.test(text[e - 1])) e--;
        return { start: s, end: e, text: text.slice(s, e), val: evalNum(text.slice(s, e), env) };
      }) });
    }
    return out;
  }
  const lineOf = (text, pos) => text.slice(0, pos).split("\n").length - 1;   // 0-based line within the text
  const near = (a, b) => a != null && Math.abs(a - b) < EPS;

  // ---------- finding an object ----------
  // o = { kind: "mesh"|"group"|"char", pos: [x,y,z], ry, charKey, player }.
  // partsFor(call, o): if this call made an object at o's original position, say which arguments are x, y, z, ry.
  function partsFor(c, o) {
    const [x, y, z] = o.pos;
    if (c.name === "put" || c.name === "group") {
      if (o.kind === "char" || (o.kind === "mesh" && c.name === "group") || (o.kind === "group" && c.name === "put")) return null;
      const b = c.name === "put" ? 3 : 1, get = (i) => (c.args[b + i] ? c.args[b + i].val : 0);   // a missing argument is 0, the default
      if (near(get(0), x) && near(get(1), y) && near(get(2), z) && near(get(3), o.ry))
        return { parts: { x: c.args[b], y: c.args[b + 1], z: c.args[b + 2], ry: c.args[b + 3] }, score: 100, how: c.name };
      return null;
    }
    if (c.name === "addChar") {
      if (o.kind !== "char") return null;
      if (near(c.args[2] && c.args[2].val, x) && near(c.args[3] && c.args[3].val, z)) {
        const k = c.args[1] && c.args[1].text.replace(/^["'`]|["'`]$/g, "");
        return { parts: { x: c.args[2], z: c.args[3] }, score: 100 + (o.charKey && k === o.charKey ? 5 : 0), how: "addChar" };
      }
      return null;
    }
    if (["newLevel", "cam", "mat", "solid", "solidCircle", "solidOf"].includes(c.name) || (o.kind === "char" && o.player)) return null;
    // any other (helper) call that is given x, y, z, or x, z, next to each other
    const v = c.args.map((a) => a.val);
    for (let i = 0; i + 2 < v.length; i++)
      if (near(v[i], x) && near(v[i + 1], y) && near(v[i + 2], z) && !(x === 0 && y === 0 && z === 0))
        return { parts: { x: c.args[i], y: c.args[i + 1], z: c.args[i + 2] }, score: 60, how: c.name + "(...)" };
    for (let i = 0; i + 1 < v.length; i++)
      if (near(v[i], x) && near(v[i + 1], z) && (y === 0 || o.kind === "char"))
        return { parts: { x: c.args[i], z: c.args[i + 1] }, score: 40, how: c.name + "(...)" };
    return null;
  }
  // The player's start place is written L.start = [x, z].
  function startPlace(text, o, env) {
    const m = /L\.start\s*=\s*\[\s*([^,\]]+?)\s*,\s*([^\]]+?)\s*\]/.exec(text);
    if (!m) return null;
    const a = evalNum(m[1], env), b = evalNum(m[2], env);
    if (!near(a, o.pos[0]) || !near(b, o.pos[2])) return null;
    const sx = m.index + m[0].indexOf(m[1]), sz = m.index + m[0].lastIndexOf(m[2]);
    return { line: lineOf(text, m.index), how: "L.start", score: 100, call: { name: "L.start", open: m.index },
      parts: { x: { start: sx, end: sx + m[1].length, text: m[1], val: a }, z: { start: sz, end: sz + m[2].length, text: m[2], val: b } } };
  }
  // Every call in the text that made o, best first (used when there is no stack line to go by, and by the tests).
  function find(text, o) {
    const env = constants(text), res = [];
    calls(text, env).forEach((c) => { const p = partsFor(c, o); if (p) res.push({ line: lineOf(text, c.open), call: c, ...p }); });
    if (o.player) { const s = startPlace(text, o, env); if (s) res.push(s); }
    return res.sort((a, b) => b.score - a.score || a.line - b.line);
  }
  // The call that starts at line `frame.line`, column `frame.col` (a stack line). `text` is a piece of the file that
  // starts at line `startLine`. Returns { line (0-based in text), call, parts, how, score } or null if that call
  // did not use o's numbers.
  function locate(text, startLine, frame, o) {
    const env = constants(text), lines = text.split("\n"), row = frame.line - startLine;
    if (row < 0 || row >= lines.length) return null;
    const pos = lines.slice(0, row).reduce((a, l) => a + l.length + 1, 0) + frame.col - 1;
    const near1 = calls(text, env).filter((c) => Math.abs(c.open - c.name.length - pos) <= 2 || (c.open >= pos && c.open - pos <= c.name.length + 2))
      .sort((a, b) => Math.abs(a.open - a.name.length - pos) - Math.abs(b.open - b.name.length - pos));
    for (const c of near1) { const p = partsFor(c, o); if (p) return { line: lineOf(text, c.open), call: c, ...p }; }
    if (o.player) { const s = startPlace(text, o, env); if (s) return s; }
    return null;
  }

  // ---------- writing numbers ----------
  const num = (v) => { const s = (Math.round(v * 1000) / 1000).toString(); return s === "-0" ? "0" : s; };
  function angle(v) {   // use Math.PI for the usual turns, so it reads like the rest of the room code
    const q = v / (Math.PI / 4), m = Math.round(q);
    if (Math.abs(q - m) < 1e-3 && m !== 0) {
      const sign = m < 0 ? "-" : "", a = Math.abs(m);
      if (a === 4) return sign + "Math.PI";
      if (a === 2) return sign + "Math.PI / 2";
      if (a === 1) return sign + "Math.PI / 4";
      if (a === 8) return sign + "Math.PI * 2";
      if (a % 2 === 0) return sign + "Math.PI * " + a / 2 + " / 2";
      return sign + "Math.PI * " + a + " / 4";
    }
    return num(v);
  }
  // The source line(s) of a candidate, and the same with the new numbers put in.
  function rewrite(text, cand, from, to) {
    const edits = [];
    const part = (key, a, b, fmt) => { const p = cand.parts[key]; if (p && !near(a, b)) edits.push({ start: p.start, end: p.end, s: fmt(b), key }); };
    part("x", from.x, to.x, num); part("y", from.y, to.y, num); part("z", from.z, to.z, num); part("ry", from.ry, to.ry, angle);
    // a part that doesn't exist yet (put(L, g, m) with no position) can't be edited in place
    const missing = ["x", "y", "z", "ry"].filter((k) => !cand.parts[k] && !near(from[k], to[k]) && !(k === "y" && cand.how === "addChar") && !(k === "ry" && (cand.how === "addChar" || cand.how === "L.start")) && !(k === "y" && cand.how === "L.start"));
    const spans = Object.values(cand.parts).filter(Boolean);
    let b = text.indexOf("\n", Math.max(...spans.map((p) => p.end))); if (b < 0) b = text.length;
    const a = text.lastIndexOf("\n", Math.min(...spans.map((p) => p.start))) + 1;
    const orig = text.slice(a, b);
    let out = text.slice(a, b), shift = 0;
    edits.sort((p, q) => p.start - q.start).forEach((e) => { out = out.slice(0, e.start - a + shift) + e.s + out.slice(e.end - a + shift); shift += e.s.length - (e.end - e.start); });
    return { oldText: orig, newText: out, edits, missing, firstLine: lineOf(text, a), lastLine: lineOf(text, b - 1 < a ? a : b - 1) };
  }

  // ---------- the report ----------
  // rooms: [{ id, edits: [{ obj, from, to, hit }] }] where hit = { file, line (1-based, of the call), text, startLine, loc } or null
  // (loc comes from locate(): { call, parts, ... } and text is the piece of the file it was found in).
  // where = text of "file:line" for edits that found their source; chain = other lines it passes through.
  function report(rooms) {
    const out = [], n = rooms.reduce((a, r) => a + r.edits.length, 0);
    out.push("Scene designer: " + n + " moved object" + (n === 1 ? "" : "s") + " in " + rooms.length + " room" + (rooms.length === 1 ? "" : "s") + ".");
    out.push("x is right, y is up, z is toward the camera (world units); ry is a turn around y in radians. File and line numbers are a best guess:");
    out.push("check them before pasting. Positions are for the game as it was built; rebuild (python3 build.py) before trusting them after you edit the files.");
    for (const r of rooms) {
      out.push("", "== " + r.id + (r.name ? " (" + r.name + ")" : "") + " ==");
      r.edits.forEach((e, k) => {
        const o = e.obj, f = e.from, t = e.to, ch = [];
        if (!near(f.x, t.x)) ch.push("x " + num(f.x) + " -> " + num(t.x));
        if (!near(f.y, t.y)) ch.push("y " + num(f.y) + " -> " + num(t.y));
        if (!near(f.z, t.z)) ch.push("z " + num(f.z) + " -> " + num(t.z));
        if (!near(f.ry, t.ry)) ch.push("ry " + num(f.ry) + " -> " + num(t.ry) + " (" + Math.round(t.ry * 180 / Math.PI * 10) / 10 + " deg)");
        const label = (o.kind === "char" ? "character " + (o.player ? "dwarf (start place)" : o.charKey) : o.kind + (o.geo ? " " + o.geo : "")) + (o.name ? ' "' + o.name + '"' : "");
        const h = e.hit;
        out.push("", (k + 1) + ". " + label + (h ? "  at " + h.file + ":" + h.line : e.where ? "  made at " + e.where : "  (source not found)"));
        out.push("   " + (ch.join(",  ") || "no change"));
        if (h) {
          const w = rewrite(h.text, h.loc, f, t);
          out.push("   was: " + w.oldText.trim());
          out.push("   now: " + w.newText.trim());
          if (w.missing.length) out.push("   (the call has no " + w.missing.join("/") + " argument yet; add it by hand)");
        } else if (e.where) out.push("   The position is worked out by code there (a loop or a list), so change it in that code. Use the numbers above.");
        else out.push("   This object was not made with put(), group() or addChar(), so its line can't be found. Use the numbers above.");
        if (e.same > 1) out.push("   (that line makes " + e.same + " objects in this room; this is one of them)");
      });
    }
    return out.join("\n");
  }

  const api = { find, locate, calls, rewrite, report, evalNum, constants, num, angle };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SceneSrc = api;
})(typeof window !== "undefined" ? window : globalThis);
