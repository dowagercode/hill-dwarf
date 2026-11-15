// Turns on Auto play (debug panel) at Fast from a fresh game in the tavern, and checks it plays on through
// the chapters to the ending (waking at home, the credits). Prints each room it reaches, with the time,
// and ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// A step before this one can set window.__autoCfg = { jump: "<checkpoint name>", room: "<room id>", speed, want, ms }
// to start from a checkpoint instead, and to stop once room `want` is reached.
// Run (always on a random port, other sessions may be testing; it takes a while):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/auto-$RANDOM "$(cat tests/auto-play.js)"
(async () => { const log = []; try {
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy && window.__auto); i++) await w(100);
  const M = window.__game, AU = window.__auto, cfg = window.__autoCfg || {};
  let fails = 0;
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const until = async (cond, ms) => { for (let t = 0; t < ms; t += 200) { if (cond()) return true; await w(200); } return cond(); };
  M.setVoices(false);
  if (cfg.jump || cfg.room) {
    const p = cfg.jump && M.DEBUG_POINTS.find((c) => c.name === cfg.jump);
    if (cfg.jump && !check(!!p, "checkpoint: " + cfg.jump)) throw new Error("no checkpoint");
    if (p) M.debugJump(p.room, p.flags, p.items); else M.debugJump(cfg.room);
    await until(() => M.L.id === (p ? p.room : cfg.room) && !M.busy, 20000);
  } else {
    M.S.items.length = 0; for (const k in M.S.flags) delete M.S.flags[k];   // a fresh save
    M.S.flags.started = true; M.save();
  }
  const t0 = Date.now(), sec = () => ((Date.now() - t0) / 1000).toFixed(0) + "s";
  const rooms = [M.L.id];
  log.push("  start in " + M.L.id + " | " + M.goal());
  AU.start(cfg.speed || "fast");
  check(AU.on && !document.getElementById("autoTag").hidden, "auto play is on, and its indicator shows: " + document.getElementById("autoTag").textContent);
  const want = cfg.want;
  const limit = cfg.ms || 30 * 60000;
  let lastRoom = M.L.id;
  while (AU.on && Date.now() - t0 < limit) {
    if (M.L.id !== lastRoom) { lastRoom = M.L.id; rooms.push(lastRoom); log.push("  " + sec().padStart(5) + "  " + lastRoom + " | " + M.goal()); }
    if (cfg.want && M.L.id === want && !M.busy) break;
    await w(250);
  }
  const ended = !document.getElementById("credits").hidden || /the end/.test(AU.msg);
  log.push("  stopped after " + sec() + ": " + (AU.on ? "(still on)" : AU.msg) + " | in " + M.L.id + " | items: " + M.S.items.join(","));
  if (AU.on) AU.stop("");
  if (cfg.want) check(rooms.includes(want), "reached " + want);
  else {
    check(rooms.length >= 8, "played through " + rooms.length + " rooms");
    check(rooms.some((r) => /^mush(Home|Garden)$/.test(r)) && ended, "reached the ending: woke at home, the credits rolled");
  }
  check(!AU.on && document.getElementById("autoTag").textContent !== "", "auto play is off again, and says why");
  log.push(fails ? "RESULT: FAIL (" + fails + ")" : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack + "\nRESULT: FAIL"; } })()
