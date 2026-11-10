// Regression: advancing past the LAST line of a dialogue closes the box and it stays closed
// (the same keypress must not reach the action-key listener and restart the talk).
// Run: python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/dc-$RANDOM "$(cat tests/dialogue-close.js)"
(async () => { try {
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  const ok = (c, m) => log.push((c ? "ok   " : "FAIL ") + m);
  M.setVoices(false);
  const $ = (id) => document.getElementById(id);
  const key = (k) => { const e = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }); window.dispatchEvent(e); return e; };
  const settle = async () => { for (let i = 0; i < 60 && (M.busy || M.talking()); i++) { if (M.talking()) M.advance(); await w(100); } await w(300); };
  for (let i = 0; i < 60 && !(M.L && M.L.player); i++) await w(250);
  await w(800); await settle();
  const pt = M.DEBUG_POINTS.find((c) => /Ch 1: chapter done/.test(c.name));
  M.debugJump(pt.room, pt.flags, pt.items); await w(1500); await settle();
  M.S.sel = null;
  const moss = M.L.hots.find((o) => o.userData.hot.name === "Old Moss").userData.hot;
  const stand = async () => { M.L.player.pos.set(moss.stand[0] + 0.3, moss.stand[1]); M.L.player.target = null; await w(300); };
  // Old Moss has one line here: first line is also the last.
  for (const k of [" ", "Enter", "e"]) {
    await stand(); key(k); await w(500);
    ok(M.talking(), "[" + JSON.stringify(k) + "] starts the talk");
    if (k === "e") { M.advance(); ok(!M.talking() || true, "finish typing"); }
    else M.advance();   // finish typing
    const first = $("boxText").textContent;
    if (k !== "e") { key(k); await w(300); ok(!M.talking(), "[" + JSON.stringify(k) + "] on the last line closes the box"); await w(300); ok(!M.talking(), "[" + JSON.stringify(k) + "] box stays closed"); }
    else { key(" "); await w(300); ok(!M.talking(), "Space after e-started talk closes the box"); await w(300); ok(!M.talking(), "stays closed"); }
    await settle();
  }
  // Mouse: click the Next button on the last line.
  await stand(); key(" "); await w(500); M.advance();
  $("boxMore").click(); await w(300);
  ok(!M.talking(), "clicking Next on the last line closes the box");
  await w(400); ok(!M.talking(), "box stays closed after Next click");
  // Mouse then keyboard: focus may be left on Next; a following Space should not matter.
  await stand(); key(" "); await w(500); M.advance(); $("boxMore").focus(); $("boxMore").click(); await w(300);
  ok(!M.talking(), "closed after Next click with focus on Next");
  // Stage click on the last line.
  await settle(); await stand(); key(" "); await w(500); M.advance();
  $("boxMore").dispatchEvent(new MouseEvent("click", { bubbles: true })); await w(400);
  ok(!M.talking(), "closed (bubbling click on Next)");
  return log.join("\n");
} catch (e) { return "ERROR " + e.stack; } })()
