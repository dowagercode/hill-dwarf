// Plays Chapter XII (the raccoons in the keep, then the rest by the fire) and the return visit.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=keep" tests/out/ch12-$RANDOM "$(cat tests/play-ch12.js)"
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
  const use = async (name, item, pick) => {
    const h = hot(name);
    if (!check(!!h, `"${name}" is here`)) { log.push("       here: " + M.L.hots.filter((o) => shown(o.userData.hot)).map((o) => o.userData.hot.name).join(" / ")); return; }
    if (item) { if (!check(!!(h.use && h.use[item]), `${item} can be used on "${name}"`)) return; M.say(h.use[item]()); }
    else M.act(h);
    await w(60); await settle(pick);
  };
  const raccoonsShown = () => M.L.chars.filter((c) => c.body.userData.hot?.name === "Raccoon bandit" && c.root.visible).length;

  await until(() => M.L && M.L.id === "keep" && !M.busy, 15000); await w(800); await settle();
  M.S.items.length = 0; for (const k in M.S.flags) delete M.S.flags[k];
  M.S.items.push("mallet");
  const F = M.S.flags;
  note("start");
  check(!hot("Door to the merchants' highway")?.go, "the way on is shut");
  check(raccoonsShown() === 3, "three raccoons in the keep");
  await use("Orrin"); await use("Sir Wendeline");
  await use("Old shield"); check(M.S.items.includes("oldShield"), "took the old shield");
  await use("Moonlight", "oldShield"); check(!!F.triedShield && !F.raccoonsGone, "the dirty shield doesn't shine");
  await use("Raccoon bandit", "oldShield");
  await use("Rain barrel", "oldShield"); check(M.S.items.includes("brightShield") && !M.S.items.includes("oldShield"), "scrubbed the shield");
  note("polished");
  await use("Raccoon bandit", "brightShield"); check(!F.raccoonsGone, "the shield in the dark doesn't fool them");
  await use("Moonlight", "brightShield");
  check(!!F.raccoonsGone && !M.S.items.includes("brightShield"), "the spot of moonlight leads the raccoons out");
  await w(200); check(raccoonsShown() === 0, "...and they're gone");
  check(!!hot("Polished shield"), "the shield is back on the wall");
  check(!hot("Door to the merchants' highway")?.go, "the way on is still shut until they rest");
  note("raccoons gone");
  await use("The fire", null, "Do you miss home");
  check(!!F.rested, "rested by the fire till dawn");
  check(!!hot("Door to the merchants' highway")?.go, "the way on is open");
  check(hot("Sunlight") != null, "it's morning");
  note("rested");

  M.goLevel("akalea", "keep"); await until(() => M.L.id === "akalea" && !M.busy, 9000); await w(400); await settle();
  check(!!F.back_keep, "leaving marks the keep as solved");
  M.goLevel("keep", "akalea"); await until(() => M.L.id === "keep" && !M.busy, 9000); await w(400); await settle();
  check(M.L.chars.some((c) => c.body.userData.hot?.name === "Little raccoon" && c.root.visible), "a little raccoon came back");
  await use("Polished shield", null, "Flash"); check(!!F.kitGift, "the bonus: flash the shield for the little raccoon");
  await use("Little raccoon");
  note("back");
  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack + "\nRESULT: FAIL"; } })()
