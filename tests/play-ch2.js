// Plays Chapter II (the glass road) start to finish and returns the goal line after every step.
// Run: python3 build.py && python3 tests/cdp.py "file://$PWD/game.html#shot=glassHall" tests/out/ch2 "$(cat tests/play-ch2.js)"
(async () => { try {
  for (let i = 0; i < 100 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100));   // wait for the game to load
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  M.setVoices(false);
  M.S.items.length = 0; for (const k in M.S.flags) delete M.S.flags[k];
  M.S.flags.ch1done = true;
  const drain = async (pick) => {
    for (let i = 0; i < 80 && M.talking(); i++) {
      const ch = [...document.querySelectorAll(".choice")];
      if (ch.length) (ch.find((c) => c.textContent.includes(pick)) || ch[0]).click(); else M.advance();
      await w(50);
    }
  };
  const settle = async (pick) => { for (let i = 0; i < 30 && (M.busy || M.talking()); i++) { await drain(pick); await w(120); } await w(300); };
  M.goLevel("glassHall", "tavern"); await w(800); await settle();
  const hot = (name) => M.L.hots.find((o) => o.userData.hot.name === name && (!o.userData.hot.show || o.userData.hot.show()))?.userData.hot;
  const use = async (name, item, pick) => {
    const h = hot(name); if (!h) { log.push("MISSING " + name); return; }
    if (item) M.say(h.use[item]()); else M.act(h);
    await w(60); await settle(pick);
  };
  const note = (s) => log.push(s + " | " + M.goal() + " | items: " + M.S.items.join(","));
  note("start");
  await use("Column with a star rune"); note("knocked");
  await use("Orrin"); note("asked Orrin");
  await use("Waymark cairn"); note("cairn");
  await use("Sir Wendeline", null, "Can I see"); note("Wendeline");
  await use("Glass archway", "map"); note("map on arch");
  await use("Cracked column", "mallet"); note("chipped light");
  await use("Column with a mountain rune"); await use("Column with a star rune"); note("wrong order");
  log.push("exit before=" + !!hot("Road to the poppy hill"));
  await use("Column with a mountain rune"); await use("Column with an anvil rune"); await use("Column with a star rune"); note("right order");
  await w(4500);
  const pane = M.L.hots.find((o) => o.userData.hot.name === "Glass archway");
  log.push("exit after=" + !!hot("Road to the poppy hill") + " pane visible=" + pane.children[3].visible);
  return log.join("\n");
} catch (e) { return "ERROR " + e.stack; } })()
