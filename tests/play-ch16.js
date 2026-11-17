// Plays the Tangled Wood (Chapter XVI, the maze before the Green King's hall): a wrong turn by click,
// the clues, the right path at each fork (the second fork by keyboard walking), into the hall, then
// back to the cleared wood and the frog's jig. Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing; the waits let the title card clear):
//   python3 build.py && W='new Promise(r=>setTimeout(()=>r("waited"),7000))' && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=weddingWood" tests/out/ch16-$RANDOM "$W" "$W" "$(cat tests/play-ch16.js)"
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
  const settle = async (pick) => { for (let i = 0; i < 40 && (M.busy || M.talking()); i++) { await drain(pick); await w(120); } await w(300); };
  const until = async (cond, ms) => { for (let t = 0; t < ms; t += 100) { if (cond()) return true; await w(100); } return cond(); };
  const shown = (h) => !h.show || h.show();
  const hot = (name) => M.L.hots.find((o) => o.userData.hot.name === name && shown(o.userData.hot))?.userData.hot;
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const F = () => M.S.flags;
  const note = (s) => log.push(s + " | " + M.goal() + " | step " + F().mazeStep + ", wrong " + (F().mazeWrong || 0));
  const use = async (name, pick) => {
    const h = hot(name);
    if (!check(!!h, `"${name}" is here`)) { log.push("       here: " + M.L.hots.filter((o) => shown(o.userData.hot)).map((o) => o.userData.hot.name).join(" / ")); return; }
    M.act(h); await w(60); await settle(pick);
  };
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const hold = async (k, ms) => { key("keydown", k); await w(ms); key("keyup", k); await w(150); };

  // Start fresh at the first fork.
  const start = M.DEBUG_POINTS.find((p) => p.room === "weddingWood");
  M.debugJump(start.room, {}, []);
  await until(() => M.L && M.L.id === "weddingWood" && !M.busy, 15000); await w(600); await settle();
  M.L.player.pos.set(0, 1.8); M.L.player.target = null;
  note("fork 1");
  check(!!hot("Left path") && !!hot("Right path") && !hot("Middle path"), "the first fork has two paths");
  check(!hot("Path to the Green King's hall"), "no way to the hall yet");
  await use("Green ribbon");
  await use("Orrin");

  // A wrong turn: back to the same stump.
  await use("Left path");
  await until(() => !M.busy, 4000); await settle();
  check(F().mazeWrong === 1 && !F().mazeStep, "the left path loops back to the first fork");
  check(!!hot("Hollow stump"), "...the same stump");
  note("after a wrong turn");

  // The right path, by click.
  await use("Right path"); await until(() => !M.busy, 4000); await settle();
  check(Number(F().mazeStep) === 1, "the right path leads on to the second fork");
  check(!!hot("Standing stone") && !!hot("Faint music") && !!hot("Middle path"), "second fork: the stone, the music, three paths");
  await use("Faint music");
  note("fork 2");

  // The second fork by keyboard: up the left-hand path, into its mouth at the back of the wood.
  M.L.player.pos.set(-6.4, -3.8); M.L.player.target = null; await w(200);
  await hold("k", 2500);
  await until(() => !M.busy, 4000); await settle();
  check(Number(F().mazeStep) === 2, "walking up into the left path with the keys takes it");
  check(F().mazeWrong === 1, "...and that was not a wrong turn");
  note("fork 3");

  // Third fork: Orrin's advice is wrong; the frog knows.
  await use("Orrin");
  await use("Right path"); await until(() => !M.busy, 4000); await settle();
  check(F().mazeWrong === 2 && Number(F().mazeStep) === 2, "the right path (Orrin's idea) loops back");
  check(!!F().orrinWrong, "...and Wendeline teases the wizard");
  await use("Frog in a hat");
  check(await until(() => !!F().frogGone, 12000), "the frog hops off up the middle path");
  check(!!hot("Frog prints"), "frog prints are left on the middle path");
  await use("Middle path");
  check(await until(() => M.L.id === "greenHall" && !M.busy, 8000), "the middle path comes out at the Green King's hall");
  await settle();
  check(!!F().mazeDone && !!F().back_weddingWood, "the maze is marked done");

  // Back to the wood: cleared, with the bonus.
  M.goLevel("weddingWood", "greenHall"); await until(() => M.L.id === "weddingWood" && !M.busy, 8000); await w(300); await settle();
  check(!hot("Left path") && !hot("Middle path"), "the fog has lifted: no more forks");
  check(!!hot("Path to the Green King's hall") && !!hot("Path to the village"), "both ways out are open");
  await use("Frog with a fiddle", "A jig");
  check(!!F().frogJig, "the bonus: the frog plays a jig");
  // Keyboard walking into the back of the cleared wood does nothing odd.
  M.L.player.pos.set(0, 0); M.L.player.target = null; await hold("k", 1500); await w(500);
  check(M.L.id === "weddingWood" && !M.talking(), "walking up in the cleared wood just walks");
  note("back");

  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack; } })()
