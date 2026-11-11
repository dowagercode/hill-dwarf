// Plays Chapter XV (the Village: catch the peddler) and the return visit with the pie bonus.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=village" tests/out/run-$RANDOM "$(cat tests/play-ch15.js)"
(async () => { const log = []; try {
  for (let i = 0; i < 100 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms));
  let fails = 0;
  M.setVoices(false);
  const drain = async (pick) => {
    for (let i = 0; i < 120 && M.talking(); i++) {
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
  const act = async (h, pick) => { M.act(h); await w(60); await settle(pick); };
  const use = async (name, item, pick) => {
    const h = hot(name);
    if (!check(!!h, `"${name}" is here`)) { log.push("       here: " + M.L.hots.filter((o) => shown(o.userData.hot)).map((o) => o.userData.hot.name).join(" / ")); return; }
    if (item) { if (!check(!!(h.use && h.use[item]), `${item} can be used on "${name}"`)) return; M.say(h.use[item]()); await w(60); await settle(pick); }
    else await act(h, pick);
  };
  const villager = (i) => M.L.chars.filter((c) => c.speaker === "Villager")[i].body.userData.hot;
  const vchar = (i) => M.L.chars.filter((c) => c.speaker === "Villager")[i];
  const hintText = () => hot("Orrin").say().map((l) => l[1]).join(" ");
  await until(() => M.L && M.L.id === "village" && !M.busy, 15000); await w(800); await settle();
  M.S.items.length = 0; for (const k in M.S.flags) delete M.S.flags[k];
  M.S.items.push("mallet", "husk", "springWater");
  const F = M.S.flags;
  note("start");

  // The road on is shut.
  check(!hot("Path to the tangled wood")?.go, "the way on is shut");
  await use("Path to the tangled wood"); check(!F.villageCured, "the jealous villagers block the road");

  // Houses differ: the scene has four houses with doors
  for (const n of ["Red house", "Blue house", "Green house", "Yellow house"]) check(!!hot(n), `${n} door is here`);

  // Orrin steers to the villagers first.
  check(/Ask the villagers/i.test(hintText()), "Orrin's first hint says to ask the villagers");

  // A wrong door.
  await use("Blue house"); check(!F.foundPeddler, "a wrong door: shouted at through the door, nothing found");

  // Three clues.
  const hv = (i) => villager(i);
  await act(hv(0)); check(!!F.clueW, "villager 1: the weathercock clue");
  await act(hv(1)); check(!!F.clueS, "villager 2: the smoke clue");
  await act(hv(2)); check(!!F.clueF, "villager 3: the flower box clue");
  note("clues");
  check(/count/i.test(hintText()), "Orrin's hint now says to count the houses");
  await use("Village well", "springWater"); check(M.S.items.includes("springWater"), "springWater does nothing useful on the green well");
  await use("Village well");
  await use("Sir Wendeline"); check(!F.villageCured, "Sir Wendeline envies the beard");

  // Other wrong doors.
  await use("Red house"); await use("Green house");
  check(!F.foundPeddler, "still nothing at the wrong doors");

  // The right door.
  await use("Yellow house"); check(!!F.foundPeddler, "the yellow house: the peddler answers through a crack");
  note("found");

  // Tell them about the sack.
  await act(hv(0)); check(!!F.gone0, "villager 1 stomps off to the door");
  check(vchar(0).target || vchar(0).pos.x > 2, "villager 1 is on the way to house 4");
  await act(hv(1)); check(!!F.gone1 && !F.villageCured, "villager 2 stomps off too");
  await act(hv(2)); check(!!F.gone2, "villager 3 follows");
  check(!!F.villageCured && !!F.sackSplit, "the scene plays: the sack splits, the village is cured");
  await w(1500);
  const eyes = M.L.chars.filter((c) => c.speaker === "Villager").every((c) => c.body.material.uniforms.map.value === M.SPR.villagerOk.tex);
  check(eyes, "the villagers' eyes are ordinary again");
  check(!!hot("Path to the tangled wood")?.go, "the way on is open");
  note("cured");
  const pe = M.L.chars.find((c) => c.speaker === "Peddler");
  await until(() => !pe.root.visible, 20000); check(!pe.root.visible, "the peddler has slunk off");
  await use("Villager"); await use("Sir Wendeline");

  // A stuck save: all three told, scene not finished. Re-enter and knock.
  for (const k of ["villageCured", "sackSplit"]) delete F[k];
  M.goLevel("grotto", "village"); await until(() => M.L.id === "grotto" && !M.busy, 9000); await w(400); await settle();
  M.goLevel("village", "grotto"); await until(() => M.L.id === "village" && !M.busy, 9000); await w(400); await settle();
  check(!F.villageCured && /Knock/.test(M.goal()), "stuck save: the goal says to knock on the yellow door");
  await use("Yellow house"); check(!!F.villageCured && !!F.sackSplit, "stuck save: knocking plays the scene and cures the village");
  await until(() => !M.L.chars.find((c) => c.speaker === "Peddler").root.visible, 20000);

  // Leave and come back.
  M.goLevel("grotto", "village"); await until(() => M.L.id === "grotto" && !M.busy, 9000); await w(400); await settle();
  check(!!F.back_village, "leaving marks the village as solved");
  M.goLevel("village", "grotto"); await until(() => M.L.id === "village" && !M.busy, 9000); await w(400); await settle();
  check(!!hot("Table of pies"), "back: the pie table is set out");
  await use("Table of pies", null, "plum"); check(!!F.piePicked, "the bonus: the dwarf picks a pie");
  await use("Yellow house");
  note("back");
  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack + "\nRESULT: FAIL"; } })()
