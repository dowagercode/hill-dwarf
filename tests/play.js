// Plays Chapter I start to finish and returns the goal line after every step.
// Run: python3 build.py && python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/run "$(cat tests/play.js)"
(async () => { try {
  const w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await w(100);   // wait for the first room (a busy computer loads slowly)
  const M = window.__game;
  M.setVoices(false);
  M.S.items.length = 0; for (const k in M.S.flags) delete M.S.flags[k];   // start from a fresh save
  const drain = async (pick) => {
    for (let i = 0; i < 60 && M.talking(); i++) {
      const ch = [...document.querySelectorAll(".choice")];
      if (ch.length) (ch.find((c) => c.textContent.includes(pick)) || ch[0]).click(); else M.advance();
      await w(50);
    }
  };
  const settle = async () => { for (let i = 0; i < 30 && (M.busy || M.talking()); i++) { await drain(); await w(120); } await w(300); };
  const go = async (id) => { M.goLevel(id, M.L.id); await w(600); await settle(); };
  const hot = (name) => M.L.hots.find((o) => o.userData.hot.name === name && (!o.userData.hot.show || o.userData.hot.show()))?.userData.hot;
  const use = async (name, item) => {
    const h = hot(name); if (!h) { log.push("MISSING " + name + " in " + M.L.id); return; }
    if (item) M.say(h.use[item]()); else M.act(h);
    await w(60); await settle();
  };
  const note = (s) => log.push(s + " | " + M.L.id + " | " + M.goal() + " | items: " + M.S.items.join(","));
  await settle(); note("start");
  await use("Sir Wendeline"); note("met heroes");
  await use("Map above the hearth"); note("tried map");
  await use("Whetstone"); await use("Dagger stuck in the table"); note("took both");
  M.combine("whetstone", "oldKnife"); await settle(); note("combined");
  await use("Map above the hearth", "sharpKnife"); note("scraped");
  await use("Map above the hearth"); note("took map");
  await use("Sir Wendeline", "map"); note("gave map");
  log.push("exit shown=" + !!hot("Road to the glass columns") + " card=" + !!document.querySelector("#card .blt").textContent);
  return log.join("\n");
} catch (e) { return "ERROR " + e.stack; } })()
