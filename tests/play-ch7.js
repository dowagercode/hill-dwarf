// Plays Chapter VII (the beetle army on the old road) start to finish, then the return visit.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=beetleRoad" tests/out/ch7-$RANDOM "$(cat tests/play-ch7.js)"
(async () => { const log = []; try {
  for (let i = 0; i < 100 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms));
  let fails = 0;
  M.setVoices(false);
  M.S.items.length = 0; for (const k in M.S.flags) delete M.S.flags[k];
  M.S.items.push("mallet");

  const drain = async (pick) => {
    for (let i = 0; i < 80 && M.talking(); i++) {
      const ch = [...document.querySelectorAll(".choice")];
      if (ch.length) (ch.find((c) => pick && c.textContent.includes(pick)) || ch[0]).click(); else M.advance();
      await w(50);
    }
  };
  const settle = async (pick) => { for (let i = 0; i < 30 && (M.busy || M.talking()); i++) { await drain(pick); await w(120); } await w(300); };
  const until = async (cond, ms) => { for (let t = 0; t < ms; t += 100) { if (cond()) return true; await w(100); } return cond(); };
  const shown = (h) => !h.show || h.show();
  const hot = (name) => M.L.hots.find((o) => o.userData.hot.name === name && shown(o.userData.hot))?.userData.hot;
  // The click area on the dwarf only shows while it's of use (holding the shell, say), so find it directly.
  const dwarf = () => M.L.hots.find((o) => o.userData.hot.name === "The dwarf").userData.hot;
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const note = (s) => log.push(s + " | " + M.goal() + " | items: " + M.S.items.join(","));
  const use = async (name, item, pick) => {
    const h = hot(name);
    if (!check(!!h, `"${name}" is here`)) { log.push("       here: " + M.L.hots.filter((o) => shown(o.userData.hot)).map((o) => o.userData.hot.name).join(" / ")); return; }
    if (item) { if (!check(!!(h.use && h.use[item]), `${item} can be used on "${name}"`)) return; M.say(h.use[item]()); }
    else M.act(h);
    await w(60); await settle(pick);
  };
  const F = M.S.flags;

  // The #shot address loads the road itself; wait for that, rather than racing it.
  await until(() => M.L && M.L.id === "beetleRoad" && !M.busy, 15000); await w(800); await settle();
  M.L.player.pos.set(-3.4, 1.4);
  note("start");
  const b0 = M.L.march().beats; await w(1500);
  check(M.L.march().beats > b0 + 1, "the column marches on the beat");
  check(!hot("Path to the castle")?.go, "the castle path is shut");

  // Walk into the road: swept back.
  await use("The old road");
  check(await until(() => F.triedRoad, 8000), "stepping into the road gets the dwarf swept back");
  await settle();
  check(M.L.player.pos.x < 0.85, "...onto the near verge");
  await use("Orrin"); note("asked Orrin");

  // The stuck soldier, then Wendeline.
  await use("Soldier on its back"); check(!!F.triedFlip, "the dwarf can't turn the soldier alone");
  await use("Sir Wendeline");
  check(!!F.beetleRighted && !!F.saw_knock, "with Wendeline, the soldier is turned over and shows the knock");
  note("righted");
  await use("Empty shell"); check(M.S.items.includes("husk"), "took the empty shell");

  // Knock without the shell: no good.
  await use("The old road", "mallet");
  check(!F.beetlesPassed && M.L.player.pos.x < 0.85, "knocking without the shell doesn't work");
  await use("The old road", "husk");
  check(!F.huskOn && M.S.items.includes("husk"), "holding the shell out to the soldiers: they shove him back");
  await use("Beetle-shelled soldier", "husk");
  check(!F.huskOn && M.S.items.includes("husk"), "...same with a soldier");
  M.say(dwarf().use.husk()); await settle();
  check(!!F.huskOn && !M.S.items.includes("husk"), "the shell used on the dwarf: wearing it");
  await use("The old road"); check(!!F.triedKnuckles, "knuckles are too soft");
  note("in the shell");

  // The mallet: across.
  await use("The old road", "mallet");
  check(!!F.beetlesPassed, "the mallet knock halts the column and the company crosses");
  check(M.L.player.pos.x > 2.75, "the dwarf is on the far side");
  check(!!hot("Path to the castle")?.go, "the castle path is open");
  check(!!F.huskOn, "still in the shell on the far side");
  note("across");
  M.act(dwarf()); await settle();
  check(!F.huskOn && M.S.items.includes("husk"), "clicking the dwarf takes the shell off, into the drawer");

  // Back to the turnip field and return: the road is empty.
  M.goLevel("turnipField", "beetleRoad"); await until(() => M.L.id === "turnipField" && !M.busy, 8000); await w(400); await settle();
  check(!!F.back_beetleRoad, "leaving marks the road as solved");
  M.goLevel("beetleRoad", "turnipField"); await until(() => M.L.id === "beetleRoad" && !M.busy, 8000); await w(400); await settle();
  check(!hot("Beetle-shelled soldier"), "on the way back, the army has gone");
  await use("The empty road", null, "Knock twice"); check(!!F.knockedBack, "the bonus: knocking on the old shell gets an answer");
  check(M.S.items.includes("husk"), "the shell is still in the drawer");
  note("back");

  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack + "\nRESULT: FAIL"; } })()
