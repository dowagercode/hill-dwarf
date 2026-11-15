// Plays Chapter XIII (the Spring of Akalea: the satyr's reed) and the return visit at dusk.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=akalea" tests/out/ch13-$RANDOM "$(cat tests/play-ch13.js)"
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
  await until(() => M.L && M.L.id === "akalea" && !M.busy, 15000); await w(800); await settle();
  M.S.items.length = 0; for (const k in M.S.flags) delete M.S.flags[k];
  M.S.items.push("mallet");
  const F = M.S.flags;
  note("start");
  check(!hot("Path to the gorge")?.go, "the way on is shut");
  await use("The spring"); check(!!F.triedDrink && !F.drankAkalea, "the still spring tastes of nothing");
  await use("Nymph of the spring"); check(!!F.metNaiad, "the nymph explains");
  await use("Orrin"); await use("Dancing nymph"); await use("Ring of mushrooms");
  await use("Satyr"); check(!!F.satyrAsked, "the satyr asks for a reed");
  note("asked");
  await use("Reeds");
  await use("Reeds", "mallet", "The ones at the edge"); check(M.S.items.includes("reed") && F.reedNote === "edge", "took a high reed");
  await use("Satyr", "reed"); check(!M.S.items.includes("reed") && !F.springSings, "the wrong reed squeaks and goes back");
  await use("Reeds", "mallet", "The fat ones"); check(M.S.items.includes("reed") && F.reedNote === "water", "took the low reed");
  note("reed");
  await use("Satyr", "reed"); check(!!F.springSings && !M.S.items.includes("reed"), "the satyr plays and the spring sings");
  const k = M.L.chars.find((c) => c.body.userData.hot?.name === "Nymph of the spring");
  let hops = 0; for (let i = 0; i < 30; i++) { if (k.hopT > 0) hops++; await w(100); }
  check(hops > 0, "the nymphs dance on the beat");
  await use("The spring"); check(!!F.drankAkalea && M.S.items.includes("springWater"), "drank, and got a flask of the water");
  check(hot("Path to the gorge")?.go === "bracketTree", "the way on is open, to the bracket tree");
  note("drank");

  M.goLevel("keep", "akalea"); await until(() => M.L.id === "keep" && !M.busy, 9000); await w(400); await settle();
  check(!!F.back_akalea, "leaving marks the spring as solved");
  M.goLevel("akalea", "keep"); await until(() => M.L.id === "akalea" && !M.busy, 9000); await w(400); await settle();
  await use("Satyr");
  await use("Ring of mushrooms", null, "Step into"); check(!!F.ringDanced, "the bonus: dancing in the faerie ring at dusk");
  note("back");
  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack + "\nRESULT: FAIL"; } })()
