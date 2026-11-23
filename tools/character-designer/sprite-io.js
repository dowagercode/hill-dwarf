// sprite-io.js: reads and writes pixelSprite(...) source text. No dependencies; works in the browser
// (window.SpriteIO) and in node (require) so it can be tested against every sprite in sprites.json.
(function (root) {
  "use strict";

  // ----- a small reader for JS literals (strings, arrays, objects, numbers, identifiers, comments) -----
  function tokenize(src) {
    const toks = []; let i = 0;
    while (i < src.length) {
      const c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      if (c === "/" && src[i + 1] === "/") { while (i < src.length && src[i] !== "\n") i++; continue; }
      if (c === "/" && src[i + 1] === "*") { const e = src.indexOf("*/", i + 2); i = e < 0 ? src.length : e + 2; continue; }
      if (c === '"' || c === "'" || c === "`") {
        let s = "", j = i + 1;
        while (j < src.length && src[j] !== c) {
          if (src[j] === "\\") {
            const n = src[j + 1];
            s += n === "n" ? "\n" : n === "t" ? "\t" : n;
            j += 2;
          } else s += src[j++];
        }
        if (j >= src.length) throw new Error("A string is not closed");
        toks.push({ t: "str", v: s, at: i }); i = j + 1; continue;
      }
      if (/[A-Za-z_$]/.test(c)) { let j = i; while (j < src.length && /[\w$]/.test(src[j])) j++; toks.push({ t: "id", v: src.slice(i, j), at: i }); i = j; continue; }
      if (/[0-9]/.test(c)) { let j = i; while (j < src.length && /[0-9a-fA-Fx.]/.test(src[j])) j++; toks.push({ t: "num", v: Number(src.slice(i, j)), at: i }); i = j; continue; }
      toks.push({ t: "p", v: c, at: i }); i++;
    }
    return toks;
  }

  // Parses one value starting at toks[k.i]. Identifiers are looked up in `env` (other consts in the pasted text).
  function parseValue(toks, k, env) {
    const t = toks[k.i];
    if (!t) throw new Error("The text ends too early");
    if (t.t === "str" || t.t === "num") {
      k.i++;
      if (t.t === "str" && toks[k.i] && toks[k.i].v === "+") throw new Error("Joined strings (a + b) are not supported. Paste the finished text.");
      return t.v;
    }
    if (t.t === "id") {
      k.i++;
      const nx = toks[k.i];
      if (nx && (nx.v === "(" || nx.v === ".") && nx.t === "p") throw new Error("Rows made by code (" + t.v + (nx.v === "(" ? "(...)" : "." + (toks[k.i + 1] || {}).v + "...") + ") can't be read. Paste the literal rows, or use the sprite list.");
      if (t.v === "true") return true; if (t.v === "false") return false; if (t.v === "null") return null;
      if (env && Object.prototype.hasOwnProperty.call(env, t.v)) return env[t.v];
      return { __ref: t.v };
    }
    if (t.v === "[") {
      k.i++; const out = [];
      for (;;) {
        const n = toks[k.i];
        if (!n) throw new Error("A list [ is not closed");
        if (n.v === "]") { k.i++; break; }
        if (n.v === ",") { k.i++; continue; }
        out.push(parseValue(toks, k, env));
      }
      return out;
    }
    if (t.v === "{") {
      k.i++; const out = {};
      for (;;) {
        const n = toks[k.i];
        if (!n) throw new Error("An object { is not closed");
        if (n.v === "}") { k.i++; break; }
        if (n.v === ",") { k.i++; continue; }
        if (n.v === "." && n.t === "p" && toks[k.i + 1] && toks[k.i + 2] && toks[k.i + 1].v === "." ) {   // ...spread
          k.i += 3; const sp = toks[k.i++]; const o = env && env[sp && sp.v];
          if (!o || typeof o !== "object") throw new Error("Can't read ...spread");
          Object.assign(out, o); continue;
        }
        if (!(n.t === "id" || n.t === "str" || n.t === "num")) throw new Error("Unexpected " + n.v + " in an object");
        const key = String(n.v); k.i++;
        const colon = toks[k.i];
        if (colon && colon.v === ":") { k.i++; out[key] = parseValue(toks, k, env); }
        else if (n.t === "id") out[key] = env && env[key];       // shorthand { a }
        else throw new Error("Expected : after " + key);
      }
      return out;
    }
    throw new Error("Unexpected '" + t.v + "'");
  }

  function checkSprite(rows, pal) {
    if (!Array.isArray(rows) || !rows.length || !rows.every((r) => typeof r === "string")) throw new Error("The rows must be a list of strings");
    if (!pal || typeof pal !== "object" || Array.isArray(pal)) throw new Error("The palette must be an object like { h: \"#3e3028\" }");
    for (const [k, v] of Object.entries(pal)) {
      if ([...k].length !== 1) throw new Error("Palette key '" + k + "' must be a single character");
      if (k === ".") throw new Error("'.' is reserved for transparent");
      if (typeof v !== "string") throw new Error("Palette colour for '" + k + "' must be a string");
    }
  }

  // Reads pasted text. Understands a pixelSprite("name", rows, pal) call (with the rows / pal written inline or as
  // consts above it), or just `const xRows = [...]; const xPal = {...};`, or a bare rows list followed by a palette object.
  // Returns { name, rows, pal } or throws an Error with a plain explanation.
  function parseSource(text) {
    const toks = tokenize(text);
    const env = {}; let call = null;
    for (let i = 0; i < toks.length; i++) {
      const t = toks[i];
      // const/let/var name = value
      if (t.t === "id" && /^(const|let|var)$/.test(t.v) && toks[i + 1] && toks[i + 1].t === "id" && toks[i + 2] && toks[i + 2].v === "=") {
        const k = { i: i + 3 };
        try { env[toks[i + 1].v] = parseValue(toks, k, env); i = k.i - 1; } catch (e) { if (/can't be read|not supported/.test(e.message)) env[toks[i + 1].v] = { __bad: e.message }; }
        continue;
      }
      if (t.t === "id" && t.v === "pixelSprite" && toks[i + 1] && toks[i + 1].v === "(" && !call) {
        const k = { i: i + 2 }; const args = [];
        for (;;) {
          const n = toks[k.i];
          if (!n) throw new Error("pixelSprite( is not closed");
          if (n.v === ")") break;
          if (n.v === ",") { k.i++; continue; }
          args.push(parseValue(toks, k, env));
        }
        call = args; i = k.i;
      }
    }
    let name, rows, pal;
    const bad = (v) => v && v.__bad;
    if (call) {
      [name, rows, pal] = call;
      const resolve = (v) => (v && v.__ref ? env[v.__ref] : v);
      rows = resolve(rows); pal = resolve(pal);
      if (typeof name !== "string") throw new Error("The first argument of pixelSprite must be the name in quotes");
      if (bad(rows)) throw new Error(rows.__bad);
      if (bad(pal)) throw new Error(pal.__bad);
      if (rows === undefined || rows && rows.__ref) throw new Error("The rows list isn't in the pasted text. Paste it too, or use the sprite list.");
      if (pal === undefined || pal && pal.__ref) throw new Error("The palette isn't in the pasted text. Paste it too, or use the sprite list.");
    } else {
      // no call: take the first list of strings and the first object
      const vals = Object.entries(env);
      const r = vals.find(([, v]) => Array.isArray(v) && v.every((x) => typeof x === "string"));
      const p = vals.find(([, v]) => v && typeof v === "object" && !Array.isArray(v) && !v.__bad && !v.__ref);
      if (r && p) { rows = r[1]; pal = p[1]; name = r[0].replace(/(Rows|Pal)$/, "") || "sprite"; }
      else {
        // bare literals: [ ... ] then { ... }
        const k = { i: 0 }; const vs = [];
        while (k.i < toks.length && vs.length < 2) { const n = toks[k.i]; if (n.v === ";" || n.v === ",") { k.i++; continue; } vs.push(parseValue(toks, k, env)); }
        [rows, pal] = vs; name = "sprite";
        if (!rows || !pal) throw new Error("Paste a pixelSprite(...) call, or the rows list and the palette");
      }
    }
    checkSprite(rows, pal);
    return { name, rows: rows.slice(), pal: Object.assign({}, pal) };
  }

  // ----- writing source text, in the style of game/010-settings.js -----
  const IDENT = /^[A-Za-z_$][\w$]*$/;
  function varBase(name) {
    const parts = String(name).split(/[^A-Za-z0-9]+/).filter(Boolean);
    let s = parts.map((p, i) => (i ? p[0].toUpperCase() + p.slice(1) : p)).join("");
    if (!s) s = "sprite";
    if (/^[0-9]/.test(s)) s = "s" + s;
    return s;
  }
  const q = (s) => JSON.stringify(s);

  // rows: array of strings (padded to a rectangle here). pal: object (key order is kept).
  function exportSource(name, rows, pal, opt) {
    opt = opt || {};
    const ind = opt.indent == null ? "  " : opt.indent;
    const base = varBase(name);
    const w = Math.max(...rows.map((r) => r.length));
    const out = [];
    out.push(ind + "const " + base + "Rows = [");
    for (const r of rows) out.push(ind + "  " + q(r.padEnd(w, ".")) + ",");
    out.push(ind + "];");
    // palette on lines of about 110 characters, like the source
    const items = Object.entries(pal).map(([k, v]) => (IDENT.test(k) ? k : q(k)) + ": " + q(v));
    const lines = []; let cur = "";
    for (const it of items) {
      const next = cur ? cur + ", " + it : it;
      if (cur && (ind + "const " + base + "Pal = { ").length + next.length > 110) { lines.push(cur + ","); cur = it; } else cur = next;
    }
    if (cur) lines.push(cur);
    if (lines.length <= 1) out.push(ind + "const " + base + "Pal = { " + (lines[0] || "") + " };");
    else {
      out.push(ind + "const " + base + "Pal = { " + lines[0]);
      for (let i = 1; i < lines.length; i++) out.push(ind + "     " + lines[i]);
      out[out.length - 1] += " };";
    }
    out.push(ind + "pixelSprite(" + q(name) + ", " + base + "Rows, " + base + "Pal);");
    return out.join("\n");
  }

  const api = { parseSource, exportSource, varBase };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.SpriteIO = api;
})(typeof window !== "undefined" ? window : globalThis);
