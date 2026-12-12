// Full screen on a screen wider than tall: the picture is wider than 4:3 (up to 16:9; 2:1 on a phone held sideways), the quest, doors and
// buttons are in one bar under it, the camera matches the picture's shape, --u follows the picture's height, and
// the debug panel shows over it. Upright on a phone, the old 4:3 picture with everything under it stays.
// Prints "RESULT: PASS" or "RESULT: FAIL (n)". Run at each size (CDP_VIEWPORT=1 gives the page exactly CDP_SIZE):
//   python3 build.py && CDP_VIEWPORT=1 CDP_SIZE=1440,900 CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/fullwide "$(cat tests/full-wide.js)"
//   CDP_MOBILE=1 CDP_SIZE=844,390 ... (a phone held sideways; also 667,375 and 932,430)
//   CDP_MOBILE=1 CDP_SIZE=375,667 ... (a phone held upright: unchanged)
// Headless, the Full screen button falls back to the stand-in (the browser refuses real full screen without a
// real click), so real full screen is not exercised here.
(async () => { const log = []; let fails = 0; try {
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (id) => document.getElementById(id);
  const ok = (c, m) => { log.push((c ? "  ok   " : "  FAIL ") + m); if (!c) fails++; return c; };
  M.setVoices(false);
  for (let i = 0; i < 60 && (M.busy || M.talking()); i++) { if (M.talking()) M.advance(); await w(100); }
  const game = $("game"), stage = $("stage");
  const upright = matchMedia("(orientation: portrait)").matches, sideways = matchMedia("(orientation: landscape) and (max-height: 540px)").matches;
  const rect = (el) => el.getBoundingClientRect();
  const aspect = () => { const r = rect(stage); return r.width / r.height; };
  const u = () => parseFloat(stage.style.getPropertyValue("--u"));
  const camA = () => M.cam && M.cam.aspect;
  log.push(`screen ${innerWidth}x${innerHeight}, ${upright ? "upright" : sideways ? "phone sideways" : "computer"}`);
  if (!game.classList.contains("full")) { $("fullBtn").click(); await w(600); }
  ok(game.classList.contains("full"), "full screen is on");
  await w(300);
  const s = rect(stage), a = aspect();
  log.push(`  picture ${Math.round(s.width)}x${Math.round(s.height)}, aspect ${a.toFixed(3)}, --u ${u().toFixed(3)}, camera aspect ${(camA() || 0).toFixed(3)}`);
  const hud = rect($("hud")), plinth = rect($("plinth"));
  if (upright) {
    ok(Math.abs(a - 4 / 3) < 0.01, "upright: the picture stays 4:3");
    ok(Math.abs(camA() - 4 / 3) < 1e-6, "upright: the camera stays 4:3");
    ok(hud.top >= s.bottom - 1 && plinth.top >= hud.bottom - 1, "upright: quest, then buttons, under the picture");
    ok(Math.abs(u() - s.width / 320) < 0.01, "upright: --u from the width, as before");
  } else {
    ok(a > 4 / 3 + 0.02, "the picture is wider than 4:3");
    ok(a < (sideways ? 2 : 16 / 9) + 0.01, "but no wider than " + (sideways ? "2:1 (a phone held sideways)" : "16:9"));
    ok(Math.abs(camA() - a) < 0.01, "the camera's aspect matches the picture");
    ok(Math.abs(u() - s.height / 240) < 0.01, "--u comes from the picture's height");
    ok(hud.top >= s.bottom && plinth.top >= s.bottom, "the quest and the buttons are under the picture");
    ok(plinth.left >= hud.right - 1, "the buttons are to the right of the quest");
    const bar = Math.max(hud.bottom, plinth.bottom) - s.bottom;
    log.push(`  bar ${Math.round(bar)}px under the picture`);
    ok(bar < (sideways ? 100 : 170), "the bar is short");
    ok(Math.max(hud.bottom, plinth.bottom) <= innerHeight + 1, "the bar is on the screen");
    const box = $("box"); M.say([["", "A line to see the dialogue box."]]); await w(400);
    const b = rect(box);
    ok(Math.abs((b.left + b.right) / 2 - (s.left + s.right) / 2) < 2, "the dialogue box is in the middle of the picture");
    ok(b.width <= s.height * 4 / 3 * 0.93, "the dialogue box is no wider than in a 4:3 picture");
    for (let i = 0; i < 20 && M.talking(); i++) { M.advance(); await w(100); }
  }
  // The debug panel: the Debug button opens it inside #game (so it shows in real full screen too), on top.
  const dbg = $("debug");
  ok(game.contains(dbg), "the debug panel is inside #game");
  $("debugBtn").click(); await w(300);
  const d = rect(dbg);
  ok(!dbg.hidden && d.width > 0 && d.height > 0, "Debug opens the panel");
  const top = document.elementFromPoint(d.left + d.width / 2, d.top + 20);
  ok(!!top && dbg.contains(top), "the panel is on top (" + (top ? top.id || top.tagName : "nothing") + ")");
  ok(d.bottom <= innerHeight + 1 && dbg.scrollHeight >= dbg.clientHeight && getComputedStyle(dbg).overflowY === "auto", "the panel fits the screen and scrolls");
  $("debugBtn").click(); await w(200);
  ok(dbg.hidden, "Debug closes it again");
  // Leaving full screen (not possible on a phone held sideways, where it is always on): back to 4:3.
  if (!sideways && !upright) {
    $("fullBtn").click(); await w(600);
    ok(!game.classList.contains("full"), "full screen is off again");
    ok(Math.abs(aspect() - 4 / 3) < 0.01 && Math.abs(camA() - 4 / 3) < 1e-6, "out of full screen: 4:3 picture and camera");
    ok(Math.abs(u() - rect(stage).width / 320) < 0.01, "out of full screen: --u from the width");
  }
} catch (e) { log.push("  FAIL error: " + e.message); fails++; }
  return log.join("\n") + "\nRESULT: " + (fails ? "FAIL (" + fails + ")" : "PASS");
})()
