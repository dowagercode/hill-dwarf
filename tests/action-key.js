// Action key: walk up to a thing with the keys, press Space/Enter/e (or click the prompt) to use it.
// Two steps (the first ends with the prompt showing, for the screenshot); split at the STEP 2 line:
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/ak \
//     "$(sed '/^\/\/\/\/ STEP 2/,$d' tests/action-key.js)" "$(sed '1,/^\/\/\/\/ STEP 2/d' tests/action-key.js)"
(async () => { try {
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  const ok = (c, m) => log.push((c ? "ok   " : "FAIL ") + m);
  M.setVoices(false);
  const $ = (id) => document.getElementById(id);
  const key = (k) => window.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  const up = (k) => window.dispatchEvent(new KeyboardEvent("keyup", { key: k, bubbles: true }));
  const hold = async (k, ms) => { key(k); await w(ms); up(k); await w(250); };
  const prompt = () => ($("actBtn").hidden ? "" : $("actBtn").textContent);
  const settle = async () => { for (let i = 0; i < 60 && (M.busy || M.talking()); i++) { if (M.talking()) M.advance(); await w(100); } await w(300); };
  for (let i = 0; i < 60 && !(M.L && M.L.player); i++) await w(250);
  await w(800); await settle();
  const pt = M.DEBUG_POINTS.find((c) => /Ch 1: chapter done/.test(c.name));
  M.debugJump(pt.room, pt.flags, pt.items); await w(1500); await settle();
  M.S.sel = null;
  const P = () => M.L.player.pos;
  // Far from everything: nothing happens.
  P().set(0, -0.2); M.L.player.target = null; await w(300);
  ok(prompt() === "", "no prompt away from things (" + prompt() + ")");
  key(" "); key("Enter"); key("e"); await w(500);
  ok(!M.talking() && !M.busy && M.L.id === "tavern", "action key far from everything does nothing");
  // Walk to the road door with the keys.
  const door = M.L.hots.find((o) => o.userData.hot.go === "glassHall").userData.hot;
  P().set(1.5, 1.4); M.L.player.target = null;
  for (let i = 0; i < 40 && Math.hypot(P().x - door.stand[0], P().y - door.stand[1]) > 0.5; i++) await hold("ArrowRight", 250);
  await w(300);
  ok(prompt() === "Space: " + door.name, "prompt shows the door: " + JSON.stringify(prompt()) + " at " + P().x.toFixed(2) + "," + P().y.toFixed(2));
  key("ArrowLeft"); await w(150); ok(prompt() === "", "prompt hidden while walking"); up("ArrowLeft"); await w(300);
  P().set(...door.stand); M.L.player.target = null; await w(300);
  ok(prompt() !== "", "prompt back when idle at the door");
  window.__log = log;
  return log.join("\n");
} catch (e) { return "ERROR " + e.stack; } })()
//// STEP 2
(async () => { try {
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  const ok = (c, m) => log.push((c ? "ok   " : "FAIL ") + m);
  const $ = (id) => document.getElementById(id);
  const key = (k) => window.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  const prompt = () => ($("actBtn").hidden ? "" : $("actBtn").textContent);
  const settle = async () => { for (let i = 0; i < 60 && (M.busy || M.talking()); i++) { if (M.talking()) M.advance(); await w(100); } await w(300); };
  const P = () => M.L.player.pos, hotOf = (n) => M.L.hots.find((o) => o.userData.hot.name === n).userData.hot;
  // Space at the door goes through it.
  key(" "); await w(300);
  for (let i = 0; i < 40 && M.L.id === "tavern"; i++) await w(150);
  await settle();
  ok(M.L.id === "glassHall", "Space at the road door goes to glassHall (now " + M.L.id + ")");
  // Back in the tavern: Old Moss, Enter, then Space advances the dialogue.
  const pt = M.DEBUG_POINTS.find((c) => /Ch 1: chapter done/.test(c.name));
  M.debugJump(pt.room, pt.flags, pt.items); await w(1500); await settle();
  const moss = hotOf("Old Moss");
  P().set(moss.stand[0] + 0.3, moss.stand[1]); M.L.player.target = null; await w(300);
  ok(prompt() === "Space: Old Moss", "prompt for Old Moss: " + JSON.stringify(prompt()));
  key("Enter"); await w(600);
  ok(M.talking(), "Enter at Old Moss starts the talk");
  const t1 = $("boxText").textContent, nm = $("boxName").textContent;
  ok(nm === "Old Moss" && prompt() === "", "prompt hidden while talking");
  M.advance(); // finish typing
  key(" "); await w(300);
  ok(!M.talking() || $("boxText").textContent !== t1, "Space still advances dialogue");
  await settle();
  // Prompt click works (stand-in 'e' too).
  ok(prompt() === "Space: Old Moss", "prompt returns after talking");
  $("actBtn").click(); await w(600);
  ok(M.talking() && $("boxName").textContent === "Old Moss", "clicking the prompt talks to Old Moss");
  await settle();
  key("e"); await w(600);
  ok(M.talking(), "e works too"); await settle();
  // An item selected: prompt says Use ...
  M.S.items.push("whetstone"); M.S.sel = "whetstone"; await w(300);
  ok(/^Space: Use .+ on Old Moss$/.test(prompt()), "prompt with item selected: " + JSON.stringify(prompt()));
  key(" "); await w(600); await settle();
  ok(M.S.sel === null, "action key used the selected item like a click");
  // Hidden dwarf (cutscene): no prompt, no action.
  M.L.player.root.visible = false; await w(300);
  ok(prompt() === "", "no prompt while the dwarf is hidden");
  M.L.player.root.visible = true;
  return log.join("\n");
} catch (e) { return "ERROR " + e.stack; } })()
