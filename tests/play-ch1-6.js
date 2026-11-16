// Plays Chapters I to VI in one go, from the tavern to the old road, leaving each room by its exit.
// Every chapter's puzzle is solved for real, except the turnip dash in Chapter VI: there it checks the
// calm hug and the hunt starting, then puts the dwarf at the gate during the freeze (see below).
// Prints a line per step and ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/ch1-6-$RANDOM "$(cat tests/play-ch1-6.js)"
(async () => { const log = []; try {
  // Wait for the game to load, and for its first room to be built.
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, MUSIC = window.__song && window.__song.MUSIC;
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  let fails = 0;
  M.setVoices(false);
  M.S.items.length = 0; for (const k in M.S.flags) delete M.S.flags[k];   // start from a fresh save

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
  // Leave by the exit that goes to room `to`, and wait until we're there.
  const leave = async (to) => {
    await settle();
    const o = M.L.hots.find((x) => x.userData.hot.go === to && shown(x.userData.hot));
    if (!check(!!o, `exit from ${M.L.id} to ${to} is open`)) return false;
    M.act(o.userData.hot);
    const ok = await until(() => M.L.id === to && !M.busy, 20000);
    await w(400); await settle();
    return check(ok, `arrived in ${to}`);
  };

  // ---- Chapter I: the Mossy Tavern ----
  await settle(); note("I   start");
  await use("Sir Wendeline");
  await use("Map above the hearth");
  await use("Whetstone"); await use("Dagger stuck in the table");
  M.combine("whetstone", "oldKnife"); await settle();
  await use("Map above the hearth", "sharpKnife");
  await use("Map above the hearth");
  await use("Sir Wendeline", "map"); note("I   done");
  check(!!M.S.flags.ch1done, "Chapter I finished");
  if (!await leave("glassHall")) throw new Error("stuck in Chapter I");

  // ---- Chapter II: the glass columns ----
  note("II  start");
  await use("Column with a star rune");
  await use("Orrin");
  await use("Waymark cairn");
  await use("Sir Wendeline", null, "Can I see");
  await use("Glass archway", "map");
  await use("Cracked column", "mallet");
  await use("Column with a mountain rune"); await use("Column with an anvil rune"); await use("Column with a star rune");
  check(await until(() => M.S.flags.glassSolved, 8000), "the glass arch opens");
  note("II  done");
  if (!await leave("poppyHill")) throw new Error("stuck in Chapter II");

  // ---- Chapter III: the poppy hill ----
  note("III start");
  await use("Orrin");                       // he hands over his scarf
  await use("Brook", "scarf");
  await use("Sir Wendeline", "mallet");
  check(await until(() => M.S.flags.poppiesDone, 3000), "the path through the poppies is safe");
  note("III done");
  if (!await leave("iceCave")) throw new Error("stuck in Chapter III");

  // ---- Chapter IV: the ice caves. The mirrors start at steps 1, 0, 2; all three need step 3. ----
  note("IV  start");
  await use("Sir Wendeline", null, "Can you reach");
  for (let i = 0; i < 2; i++) await use("First ice mirror");
  for (let i = 0; i < 3; i++) await use("Second ice mirror");
  await use("Third ice mirror");
  check(await until(() => M.S.flags.iceDoorOpen, 10000), "the ice door melts");
  note("IV  done");
  if (!await leave("hutWood")) throw new Error("stuck in Chapter IV");

  // ---- Chapter V: the crooked wood and the potion master's lab ----
  note("V   start");
  await use("The potion master's door");
  check(await until(() => M.L.id === "potionShop" && !M.busy, 20000) || (await settle(), M.L.id === "potionShop"), "knocking lets us into the lab");
  await settle(); await until(() => M.L.id === "potionShop" && !M.busy && !M.talking(), 10000); await settle();
  await use("Master Thistlebone");          // the rhyme, and he unlocks the cabinet
  M.act(hot("The Potion Master's Cabinet")); await w(600);
  check(!!document.querySelector("#cabinet:not([hidden])"), "the cabinet opens");
  for (const id of ["seed", "legs", "crow", "glow"]) { document.querySelector(`#cabinet .cabBtn[data-id="${id}"]`)?.click(); await w(150); }
  await w(800); await settle();
  check(!!M.S.flags.potionDone, "the tonic is brewed");
  note("V   done");
  if (!await leave("turnipField")) throw new Error("stuck in Chapter V");

  // ---- Chapter VI: the turnip field ----
  note("VI  start");
  check(M.L.phase === "calm" || !M.L.phase, "the turnips start out calm");
  // Calm: step out into the open and they hug you back to the fence.
  M.L.player.target = new (M.L.player.pos.constructor)(0, -1);
  check(await until(() => M.S.flags.saw_hug, 12000), "out in the open, the turnips hug the dwarf");
  await settle();
  check(M.L.player.pos.x < -3.7, "...and walk him back behind the fence");
  // Jump the song to just before the turn (1:04): the hunt starts.
  if (check(!!MUSIC && !MUSIC.el.paused, "the turnip song is playing")) {
    MUSIC.el.currentTime = 60;
    check(await until(() => M.L.phase === "hunt", 12000), "at 1:04 the turnips turn and the hunt starts");
    check(await until(() => window.__grossUp === "grossup-turnip", 3000), "the turn cuts to a gross-up of a turnip");
    await settle(); note("VI  hunt");
    // The quiet at 2:00: the turnips freeze. Rather than script the cover-to-cover dash, put the
    // dwarf at the gate side while they're frozen, which is a legal way through.
    MUSIC.el.currentTime = 119;
    check(await until(() => M.L.phase === "freeze", 12000), "at 2:00 the turnips freeze");
    await settle();
    M.L.player.pos.set(4.4, 1.2); M.L.player.target = null;
  }
  check(await until(() => M.S.flags.turnipsPassed, 5000), "the dwarf reaches the gate and the company gets through");
  note("VI  done");
  if (!await leave("beetleRoad")) throw new Error("stuck in Chapter VI");

  note("VII start");
  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack + "\nRESULT: FAIL"; } })()
