// Solid objects: the dwarf must walk around tables etc. (click-walking, key walking), and every visible
// hot object's stand point must be reachable from the room's start.
// Run: python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/solid "$(cat tests/solid.js)"
(async () => { try {
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await new Promise((r) => setTimeout(r, 100));   // wait for the first room
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  M.setVoices(false);
  for (let i = 0; i < 60 && (M.busy || M.talking()); i++) { if (M.talking()) M.advance(); await w(100); }
  const P = () => M.L.player.pos;
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  // the raw footprint (no padding) of the heroes' table: x -4.0..-1.2, z 0.15..1.05
  const inTable = (p) => p.x > -4.0 && p.x < -1.2 && p.y > 0.15 && p.y < 1.05;
  let bad = 0, samples = 0;
  const watch = setInterval(() => { samples++; if (inTable(P())) bad++; }, 16);
  // wait until the dwarf has stopped (a slow headless browser runs the game slower than the clock)
  const settleWalk = async (ms) => { for (let i = 0; i < ms / 100 && M.L.player.target; i++) await w(100); await w(100); };
  const walk = async (x, z, ms) => { P().set(-2.2, 2.0); M.L.player.target = P().clone().set(x, z); await settleWalk(ms); };
  // 1. click-walk straight through the table, to the far side
  await walk(-2.2, -0.8, 20000); log.push("click through table: end " + P().x.toFixed(2) + "," + P().y.toFixed(2) + (Math.hypot(P().x + 2.2, P().y + 0.8) < 0.1 ? "" : "  FAIL did not arrive"));
  // 2. click inside the table: goes to the nearest free point, not into it
  await walk(-2.6, 0.6, 20000); log.push("click inside table: end " + P().x.toFixed(2) + "," + P().y.toFixed(2) + (inTable(P()) ? "  FAIL inside" : ""));
  // 3. keys: hold up (away from the camera) into the table front, then slide sideways
  P().set(-2.2, 2.0); M.L.player.target = null; await w(100);
  key("keydown", "ArrowUp"); await w(2500); key("keyup", "ArrowUp"); await w(200);
  log.push("keys up into table: " + P().x.toFixed(2) + "," + P().y.toFixed(2) + (P().y < 1.05 ? "  FAIL too far" : ""));
  key("keydown", "ArrowUp"); key("keydown", "ArrowRight"); await w(2500); key("keyup", "ArrowUp"); key("keyup", "ArrowRight"); await w(200);
  log.push("keys up+right (slides round the corner): " + P().x.toFixed(2) + "," + P().y.toFixed(2) + (P().x < -1.5 ? "  FAIL did not slide" : ""));
  clearInterval(watch);
  log.push("table violations: " + bad + " of " + samples + " samples" + (bad ? "  FAIL" : ""));
  // 4. start inside a solid: walks out
  P().set(-2.6, 0.6); M.L.player.target = P().clone().set(-2.2, 2.0); await settleWalk(15000);
  log.push("start inside, walk out: " + P().x.toFixed(2) + "," + P().y.toFixed(2) + (Math.hypot(P().x + 2.2, P().y - 2.0) < 0.1 ? "" : "  FAIL stuck"));
  // 5. a follower (c.follow) goes round the table too
  const kn = M.L.chars.find((c) => c.key === "knight"); let kbad = 0;
  kn.pos.set(0.2, 2.4); kn.target = null; kn.follow = M.L.player; P().set(0.2, 2.0);
  const kwatch = setInterval(() => { if (inTable(kn.pos)) kbad++; }, 16);
  M.L.player.target = P().clone().set(-3.4, -0.9); await settleWalk(20000); await w(1500);
  clearInterval(kwatch); kn.follow = null; kn.target = null;
  log.push("follower: knight ended " + kn.pos.x.toFixed(2) + "," + kn.pos.y.toFixed(2) + ", violations " + kbad + (kbad ? "  FAIL" : "") + (Math.hypot(kn.pos.x - P().x, kn.pos.y - P().y) < 1.6 ? "" : "  FAIL did not keep up"));
  // 6. every visible hot object's stand point is reachable from the room's start
  let fails = 0, checked = 0;
  for (const id of Object.keys(M.LV)) {
    M.goLevel(id);   // building a big room is slow in a headless browser: wait for it
    for (let i = 0; i < 300 && (M.L.id !== id || M.busy); i++) await w(100);
    for (let i = 0; i < 30 && M.talking(); i++) { M.advance(); await w(100); }
    const L = M.L; if (L.id !== id) { log.push("FAIL could not enter " + id); fails++; continue; }
    P().set(...L.start); L.player.target = null;
    for (const o of L.hots) {
      const h = o.userData.hot; if (!h.stand || (h.show && !h.show())) continue;
      let st; try { st = h.stand; } catch (e) { continue; }
      checked++;
      const r = M.navCheck(st[0], st[1]);
      if (!r.ok) { fails++; log.push("FAIL " + id + ": '" + h.name + "' stand " + st.map((v) => v.toFixed(2)) + (r.inside ? " is inside a solid" : " unreachable") + " (goal " + r.goal.map((v) => v.toFixed(2)) + ")"); }
    }
    // the room's own entries too
    for (const [from, e] of Object.entries(L.entries)) { checked++; const r = M.navCheck(e[0], e[1]); if (!r.ok) { fails++; log.push("FAIL " + id + ": entry from " + from + " " + e + (r.inside ? " inside a solid" : " unreachable")); } }
  }
  log.push("stand points checked: " + checked + ", failures: " + fails);
  return log.join("\n");
} catch (e) { return "ERROR " + e.stack; } })()
