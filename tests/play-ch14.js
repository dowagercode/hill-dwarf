// Plays Chapter XIV (the Grotto of Lost Souls: "Give them back") and the return visit.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=grottoMouth" tests/out/ch14-$RANDOM "$(cat tests/play-ch14.js)"
(async () => { const log = []; try {
  for (let i = 0; i < 100 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms));
  let fails = 0;
  M.setVoices(false);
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
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const note = (s) => log.push(s + " | " + M.goal() + " | items: " + M.S.items.join(","));
  const run = async (h, item, pick) => {
    if (item) { if (!check(!!(h.use && h.use[item]), `${item} can be used on "${h.name}"`)) return; M.say(h.use[item]()); }
    else M.act(h);
    await w(60); await settle(pick);
  };
  const use = async (name, item, pick) => {
    const h = hot(name);
    if (!check(!!h, `"${name}" is here`)) { log.push("       here: " + M.L.hots.filter((o) => shown(o.userData.hot)).map((o) => o.userData.hot.name).join(" / ")); return; }
    await run(h, item, pick);
  };
  const soul = (i) => M.L.souls[i].userData.hot;
  const flat = (lines) => lines.map((l) => (Array.isArray(l) ? l[1] : "")).join(" ");
  const go = async (to, from) => { M.goLevel(to, from); await until(() => M.L.id === to && !M.busy, 9000); await w(500); await settle(); };
  const F = M.S.flags;
  await until(() => M.L && M.L.id === "grottoMouth" && !M.busy, 15000); await w(800); await settle();
  M.S.items.length = 0; for (const k in F) delete F[k];
  M.S.items.push("mallet", "husk", "springWater");
  note("start");

  check(!M.L.hots.some((o) => o.userData.hot.thing), "nothing left behind at the mouth any more");
  check(!hot("Milestone") || /scratched/.test(flat(hot("Milestone").say())), "the milestone shows scratched names");
  await use("Under the arch"); await until(() => M.L.id === "grotto" && !M.busy, 9000); await w(600); await settle();
  check(M.L.id === "grotto", "went into the grotto");
  check(M.L.souls.length === 3, "three souls");
  const shut = M.L.hots.find((o) => o.userData.hot.name === "Door to the village" && shown(o.userData.hot));
  check(!!shut && !shut.userData.hot.go, "the way on is shut and dark");
  await run(shut.userData.hot);

  // The three things are hidden behind stalagmites. Before the souls are met, they're only noticed.
  const thing = (k) => M.L.hots.find((o) => o.userData.hot.thing === k && shown(o.userData.hot))?.userData.hot;
  check(["boot", "hat", "doll"].every((k) => thing(k) && thing(k).name === "Something behind the stalagmites"), "three things hidden behind the stalagmites");
  const spots = ["boot", "hat", "doll"].map((k) => thing(k).stand);
  check(spots.every((a, i) => spots.every((b, j) => i === j || Math.hypot(a[0] - b[0], a[1] - b[1]) > 5)), "each hidden in a different part of the cave: " + JSON.stringify(spots));
  check(spots.every(([x, z]) => M.navCheck(x, z).ok), "each can be walked to");
  await run(thing("hat")); check(!F.metSouls && !M.S.items.includes("hat") && !F.got_hat, "before the souls, the hat is only noticed");
  check(thing("hat") && thing("hat").name === "Pointed blue hat", "once seen, it shows its name: " + (thing("hat") || {}).name);

  // Meet the souls; the water runs through before they have their things.
  await run(soul(0)); check(!!F.metSouls, "talking to a soul sets metSouls");
  await run(soul(1)); await run(soul(2));
  await run(soul(0), "springWater"); check(!F.named_pell && !F.thing_pell, "water before the thing: nothing to hold on to");
  const oh = flat(hot("Orrin").say()); check(/stalagmites/.test(oh), "Orrin points at the stalagmites: " + oh);
  await use("Orrin"); note("met");
  check(/stalagmites/.test(M.goal()), "the goal says where to look: " + M.goal());

  // Find the three things.
  await run(thing("boot")); check(M.S.items.includes("boot") && !!F.got_boot, "took the boot");
  await run(thing("hat")); check(M.S.items.includes("hat") && !!F.got_hat, "took the hat");
  await run(thing("doll")); check(M.S.items.includes("doll") && !!F.got_doll, "took the doll");
  check(!thing("boot") && !thing("hat") && !thing("doll"), "all three found: the hiding places are empty");
  note("things");

  // Wrong gives: the company forgets.
  await run(soul(0), "boot"); check(M.S.items.includes("boot") && F.forgot === 1 && !F.thing_pell, "wrong give: kept, forgot=1");
  await run(soul(1), "doll"); await run(soul(2), "hat");
  check(F.forgot === 3, "three wrong gives, forgot=3");
  check(/\.\.\./.test(M.goal()), "the goal line loses words: " + M.goal());
  const wl = flat(hot("Sir Wendeline").say()); check(/begins with a W/.test(wl), "Wendeline loses his name: " + wl);
  const ol = flat(hot("Orrin").say()); check(/Match them up/.test(ol), "Orrin hints at matching: " + ol);
  // The dwarf's own sip.
  M.S.sel = "springWater"; await w(300);
  await use("The dwarf", "springWater"); M.S.sel = null;
  check(F.forgot === 0 && M.S.items.includes("springWater"), "the dwarf's sip resets forgot and keeps the flask");
  check(!/\.\.\./.test(M.goal()), "the goal line is whole again: " + M.goal());

  // Right gives, then water.
  await run(soul(0), "hat"); check(!!F.thing_pell && !M.S.items.includes("hat"), "hat to the shepherd");
  await run(soul(1), "boot"); check(!!F.thing_marrow, "boot to the carter");
  const sh = M.L.souls[0].children.filter((c) => c.visible).length;
  check(M.L.souls[0].children.length >= 4 && sh >= 3, "the hat shows on the soul");
  await run(soul(2), "doll"); check(!!F.thing_ansa && M.S.items.join() === "mallet,husk,springWater", "doll to the little one; only mallet, husk, flask left");
  const col = (i) => M.L.souls[i].children[0].material.uniforms.uColor.value;
  check(!F.named_pell && col(0).b > col(0).r - 0.01, "before its name, the light is cold blue");
  await run(soul(0), "springWater"); check(!!F.named_pell && !F.soulsFreed, "Pell has his name");
  check(M.S.items.includes("springWater"), "the flask is not used up");
  note("one named");
  await run(soul(1), "springWater");
  await run(soul(2), "springWater"); check(!!F.soulsFreed, "all three named: souls freed");
  await w(2500);
  check(col(0).r > col(0).b + 0.2, "warm gold light");
  check(M.L.souls.every((g) => g.userData.hot.name !== "Lost soul"), "the souls now have their names");
  const a = M.L.souls[0].position.x; await w(2500);
  check(M.L.souls[0].position.x > 0, "the lights drift to the far side (x=" + a.toFixed(2) + ")");
  check(!!hot("Door to the village")?.go, "the way on to the village is open");
  check(M.S.items.includes("springWater"), "still has the flask");
  note("freed");

  await go("grottoMouth", "grotto");
  check(!!F.back_grotto, "leaving marks the grotto as solved");
  const ms = flat(hot("Milestone").say()); check(/Old Pell/.test(ms) && /Marrow/.test(ms) && /Little Ansa/.test(ms), "the milestone shows three crossed-off names");
  await go("grotto", "grottoMouth");
  check(!M.L.souls.some((g) => shown(g.userData.hot)), "the souls are gone on the return visit");
  check(!!hot("Little light"), "a little light stayed");
  const stm = M.L.hots.filter((o) => o.userData.hot.name === "Stalagmite").map((o) => o.userData.hot);
  check(stm.length === 5, "five stalagmites");
  await use("Little light");
  for (let k = 0; k < 3; k++) await run(stm[k], "mallet");
  check(!!F.grottoPlayed, "the bonus: three notes, the little light dances");
  note("back");
  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack + "\nRESULT: FAIL"; } })()
