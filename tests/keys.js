// Checks keyboard walking in the tavern: arrows and h/j/k/l move the dwarf, not during talk, not while typing.
// Run: python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/keys "$(cat tests/keys.js)"
(async () => { try {
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  M.setVoices(false);
  for (let i = 0; i < 40 && (M.busy || M.talking()); i++) { if (M.talking()) M.advance(); await w(100); }
  const P = () => M.L.player.pos, at = () => P().x.toFixed(2) + "," + P().y.toFixed(2);
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const hold = async (keys, ms) => { keys.forEach((k) => key("keydown", k)); await w(ms); keys.forEach((k) => key("keyup", k)); await w(150); };
  M.L.player.pos.set(0, 0.5); M.L.player.target = null; await w(200);
  log.push("start " + at());
  for (const ks of [["ArrowRight"], ["h"], ["k"], ["j"], ["l"], ["ArrowUp", "ArrowRight"], ["ArrowLeft", "j"]]) {
    const a = P().clone(); await hold(ks, 500); const b = P();
    log.push(ks.join("+") + ": " + a.x.toFixed(2) + "," + a.y.toFixed(2) + " -> " + at() + "  target=" + M.L.player.target);
  }
  // scroll check
  const ev = new KeyboardEvent("keydown", { key: "ArrowDown", cancelable: true }); window.dispatchEvent(ev); key("keyup", "ArrowDown");
  log.push("ArrowDown defaultPrevented=" + ev.defaultPrevented);
  // hold far right: must stay inside L.walk
  await hold(["l"], 4000); log.push("after long l: " + at() + " walk=" + JSON.stringify(M.L.walk));
  // during dialogue
  M.say([["", "Test line one."], ["", "Test line two."]]); await w(100);
  const a = at(); await hold(["h"], 600); log.push("during talk h: " + a + " -> " + at() + " talking=" + M.talking());
  // input focus
  while (M.talking()) { M.advance(); await w(50); }
  const inp = document.createElement("input"); document.body.appendChild(inp); inp.focus();
  const b = at(); const e2 = new KeyboardEvent("keydown", { key: "h", bubbles: true, cancelable: true }); inp.dispatchEvent(e2); await w(400);
  inp.dispatchEvent(new KeyboardEvent("keyup", { key: "h", bubbles: true })); log.push("typing in input h: " + b + " -> " + at() + " prevented=" + e2.defaultPrevented);
  inp.remove();
  // shift+H not walking
  const c = at(); window.dispatchEvent(new KeyboardEvent("keydown", { key: "H", shiftKey: true })); await w(300); window.dispatchEvent(new KeyboardEvent("keyup", { key: "H", shiftKey: true })); log.push("shift+H: " + c + " -> " + at());
  await hold(["ArrowLeft"], 300);
  return log.join("\n");
} catch (e) { return "ERROR " + e.stack; } })()
