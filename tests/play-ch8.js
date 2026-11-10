// Plays Chapter VIII from its first room (under the castle walls), through the storeroom cutscene and the rescue,
// to the way out onto the walls (Chapter IX),
// then goes back through all three rooms to check the return visits and their bonuses.
// Prints a line per step and ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=castleWalls" tests/out/ch8-$RANDOM "$(cat tests/play-ch8.js)"
(async () => { const log = []; try {
  for (let i = 0; i < 100 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100));   // wait for the game to load
  const M = window.__game;
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  let fails = 0;
  M.setVoices(false);
  for (let i = 0; i < 50 && M.busy; i++) await w(100);
  for (const k in M.S.flags) delete M.S.flags[k];   // start from a fresh save, carrying the mallet
  M.S.items.length = 0; M.S.items.push("mallet");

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
  const note = (s) => log.push(s + " | " + M.L.id + " | " + M.goal() + " | items: " + M.S.items.join(","));
  const use = async (name, item, pick) => {
    const h = hot(name);
    if (!check(!!h, `"${name}" is in ${M.L.id}`)) { log.push("       here: " + M.L.hots.filter((o) => shown(o.userData.hot)).map((o) => o.userData.hot.name).join(" / ")); return; }
    if (item) { if (!check(!!(h.use && h.use[item]), `${item} can be used on "${name}"`)) return; M.say(h.use[item]()); }
    else M.act(h);
    await w(60); await settle(pick);
  };
  const leave = async (to) => {
    await settle();
    const o = M.L.hots.find((x) => x.userData.hot.go === to && shown(x.userData.hot));
    if (!check(!!o, `exit from ${M.L.id} to ${to} is open`)) return false;
    M.act(o.userData.hot);
    const ok = await until(() => M.L.id === to && !M.busy, 20000);
    await w(400); await settle();
    return check(ok, `arrived in ${to}`);
  };
  const f = M.S.flags;

  // ---- under the castle walls ----
  await settle(); note("walls start");
  check(!hot("Coal chute") && !hot("Door to the passage"), "no way in yet");
  await use("Beetle sentry"); check(!!f.triedGate, "the sentries turn them back");
  await use("Coal hatch"); check(!!f.sawHatch, "the coal hatch is rusted shut");
  await use("Coal hatch", "mallet"); check(!!f.triedClang && !f.hatchOpen, "the mallet is too loud: a sentry looks, the hatch stays shut");
  await use("Orrin"); note("walls after clang");
  await use("Washing line"); check(M.S.items.includes("sheet"), "took a sheet off the washing line");
  await use("Coal hatch", "sheet"); check(!!f.hatchMuffled && !M.S.items.includes("sheet"), "sheet draped over the latch");
  await use("Coal hatch", "mallet"); check(!!f.hatchOpen, "the muffled knock opens the hatch");
  check(M.S.items.includes("mallet"), "still has the mallet");
  note("walls done");
  if (!await leave("castleStair")) throw new Error("stuck under the walls");

  // ---- the servants' passage ----
  note("passage start");
  check(!M.L.chars.find((c) => c.key === "knight").root.visible, "Wendeline is still outside");
  await use("Servants' slate");
  await use("Pantry door", null, "Listen");
  await use("Door to the back stair", null, "Listen"); check(!!f.heardPrincess, "heard the princess cry out up the back stair");
  await use("Door to the back stair", null, "Open"); check(!f.princessDoor && M.L.id === "castleStair", "won't go up without the others");
  await use("Barred side door"); check(!!f.companyIn && !!f.posternOpen, "let the others in");
  await w(300);
  check(M.L.chars.find((c) => c.key === "knight").root.visible, "Wendeline is inside now");
  await use("Pantry door", null, "Open"); check(!!f.warnedServants, "warned the servants hiding in the pantry");
  await use("Middle door", null, "Open"); check(!!f.brooms, "the brooms come out, and go back");
  // Opened by hand (not use()), so the test doesn't skip through the cutscene before checking it.
  M.act(hot("Door to the back stair")); await until(() => document.querySelector(".choice"), 3000);
  [...document.querySelectorAll(".choice")].find((c) => c.textContent.includes("Open")).click();
  await w(100); while (M.talking()) { M.advance(); await w(50); }
  check(await until(() => M.L.id === "princessRoom" && !M.busy, 10000), "went up the back stair to the storeroom");
  // The cutscene: the princess is pulled into the mirror, then the company bursts in on the music.
  check(await until(() => M.talking(), 5000) && M.L.portal().phase === "cut" && M.L.portal().shot === "hall", "the cutscene starts, in the corridor");
  check(!M.L.player.root.visible, "the dwarf isn't in the cutscene");
  await drain();
  check(["wait", "watch", "play"].includes(M.L.portal().phase), "the cutscene is over: waiting for the music, or the party watching");
  check(await until(() => M.L.portal().phase === "play", 70000), "the company bursts in (on: " + M.L.burstBy + ")");
  await settle();
  check(!!f.sheetBlown && await until(() => M.L.portal().open > 0.5, 8000), "the sheet is blown off, and the mirror is open");
  check(await until(() => M.L.portal().pull > 0, 5000), "the princess drifts toward the glass");

  // ---- the storeroom ----
  note("chamber start");
  check(!M.L.hots.find((o) => o.userData.hot.go === "rainCamp" && shown(o.userData.hot)), "the way to the tower stair is shut");
  await use("Dust sheet on the wardrobe"); check(!!f.triedSheet && !M.S.items.includes("dustSheet"), "can't reach the sheet by hand");
  await use("Sir Wendeline"); check(M.S.items.includes("dustSheet") && !!f.got_dustSheet, "Wendeline fetches the dust sheet");
  await use("Cursed mirror", "dustSheet"); check(!!f.lookedIn && !f.rescued, "covering it while looking: fails");
  await use("Cursed mirror", "dustSheet", "Shut your eyes"); check(!!f.mirrorCovered && !!f.rescued, "eyes shut, covered the mirror, rescued the princess");
  check(!M.S.items.includes("dustSheet"), "the sheet is used up");
  note("chamber done");

  // ---- coming back to each room ----
  if (!await leave("castleStair")) throw new Error("can't get back to the passage");
  check(!!f.back_princessRoom, "the storeroom counts as solved");
  await use("Servants' slate", null, "Write"); check(!!f.drewOnSlate, "passage bonus: wrote on the slate");
  if (!await leave("castleWalls")) throw new Error("can't get back outside");
  check(!!f.back_castleWalls, "back outside after the hatch");
  await use("Beetle sentry", null, "BOO"); check(!!f.booedSentry, "walls bonus: woke the dozing sentry");
  if (!await leave("castleStair")) throw new Error("can't get back in by the side door");
  check(!!f.back_castleStair, "the passage counts as solved");
  if (!await leave("princessRoom")) throw new Error("can't get back to the chamber");
  check(M.L.portal().open < 0.1, "the mirror is still covered on the way back");
  await use("Cursed mirror", null, "Peek"); check(!!f.peekedMirror, "storeroom bonus: peeked under the sheet");
  await use("Cursed mirror", null, "Knock"); check(!!f.knockedMirror, "storeroom bonus: knocked on the glass");
  note("returns done");
  if (!await leave("rainCamp")) throw new Error("stuck in Chapter VIII");
  note("IX  start");

  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack + "\nRESULT: FAIL"; } })()
