// Plays the Merchants' Highway (game/135-merchants-highway.js), the road between the raccoons' keep and the
// Spring of Akalea: out of the keep onto the road, the spring's path hidden, the three luck coins found one
// after another, the brambles opening, down to the spring and back, and the dwarf's button on the return visit.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=keep" tests/out/highway-$RANDOM "$(cat tests/play-highway.js)"
(async () => { const log = []; try {
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await w(100);
  const M = window.__game, f = () => M.S.flags;
  let fails = 0;
  M.setVoices(false);
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const until = async (cond, ms) => { for (let t = 0; t < ms; t += 100) { if (cond()) return true; await w(100); } return cond(); };
  const drain = async () => { for (let i = 0; i < 300 && (M.talking() || M.busy); i++) { const c = document.querySelector(".choice"); if (c) c.click(); else if (M.talking()) M.advance(); await w(50); } await w(200); };
  const hots = () => M.L.hots.map((o) => o.userData.hot).filter((h) => !h.show || h.show());
  const hot = (name) => hots().find((h) => h.name === name);
  const use = async (name) => { const h = hot(name); if (!check(!!h, `"${name}" is in ${M.L.id}`)) return; M.act(h); await until(() => M.talking(), 8000); await drain(); };
  const walkTo = async (room, h) => {
    M.act(h);
    for (let t = 0; t < 30000 && M.L.id !== room; t += 100) { const k = document.getElementById("card"); if (k && !k.hidden) k.click(); await w(100); }
    await w(500); await drain(); return M.L.id === room;
  };

  const cp = M.DEBUG_POINTS.find((c) => c.name === "Ch XII: rested till dawn");
  M.debugJump(cp.room, cp.flags, cp.items); await until(() => M.L.id === "keep" && !M.busy, 15000); await drain();
  check(!hots().some((h) => h.go === "akalea"), "the keep no longer leads straight to the spring");
  check(await walkTo("highway", hots().find((h) => h.go === "highway")), "the keep's way on leads to the highway");
  const MU = window.__song.MUSIC, AIR = window.__air.AIR;
  check(MU.ch === 13 || MU.next === 13, "the highway is Chapter XIII");
  check(MU.quiet && await until(() => MU.held && MU.el.paused, 6000), "but no song plays on the road");
  check(await until(() => AIR.ac && AIR.out.gain.value > 0.1, 6000), "birds and wind instead: " + (AIR.ac ? AIR.ac.state + ", gain " + AIR.out.gain.value.toFixed(2) : "none"));
  check(/Find the way/.test(M.goal()), "goal: " + M.goal());
  check(!hots().some((h) => h.go === "akalea"), "no way to the spring is shown yet");
  check(!!hot("Something shiny in the road") && !hot("Another glint, off the road") && !hot("A glint under the brambles"), "only the first coin shows");
  await use("Milestone"); await use("Cart ruts"); await use("Brambles"); await use("Orrin"); await use("Sir Wendeline");
  await use("Something shiny in the road");
  check(!!f().hwCoin1 && !!hot("Another glint, off the road") && !hot("A glint under the brambles"), "the first coin found: the second shows");
  await use("Another glint, off the road");
  check(!!f().hwCoin2 && !!hot("A glint under the brambles") && !f().foundSpring, "the second found: the third shows");
  await use("A glint under the brambles");
  check(!!f().foundSpring && hots().some((h) => h.go === "akalea"), "the third: the brambles open, and the path is there");
  check(/Take the path/.test(M.goal()), "goal: " + M.goal());
  check(hots().filter((h) => h.name === "Luck coin").length === 3, "the three coins stay where they are");
  check(await walkTo("akalea", hots().find((h) => h.go === "akalea")), "down the path to the spring");
  check(!MU.quiet && await until(() => !MU.held && !MU.el.paused && MU.el.volume > 0, 6000) && MU.ch === 13, "the spring's song starts at the spring");
  check(await until(() => !AIR.ac, 3000), "and the road's birds stop");
  check(await walkTo("highway", hots().find((h) => h.go === "highway")), "and back up to the highway");
  check(!!f().back_highway, "coming back: the room counts as solved");
  check(MU.quiet && await until(() => MU.held && MU.el.paused, 6000), "the song fades out again");
  check(await until(() => !!AIR.ac, 3000), "and the birds are back");
  M.act(hots().filter((h) => h.name === "Luck coin")[2]); await until(() => M.talking(), 8000); await drain();
  check(!!f().hwButton, "the dwarf leaves a button with the coins");
  check(M.DEBUG_POINTS.filter((c) => c.room === "highway").length >= 3, "checkpoints for the highway");
} catch (e) { log.push("  FAIL threw: " + (e && e.stack || e)); log.push("RESULT: FAIL (threw)"); return log.join("\n"); }
  const n = log.filter((l) => l.startsWith("  FAIL")).length;
  log.push(n ? `RESULT: FAIL (${n})` : "RESULT: PASS"); return log.join("\n");
})()
