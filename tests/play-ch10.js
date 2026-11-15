// Plays Chapter X (the belltower) from its first room: the real keys for walking, a real alcove dodge, a real
// jump (a failed one too), a real stab, the climb, the fire puzzle, the cutscene,
// the way out to the moors, then the return visit and its bonuses.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=belltower" tests/out/ch10 "$(cat tests/play-ch10.js)"
(async () => { const log = []; try {
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await new Promise((r) => setTimeout(r, 100));   // wait for the first room
  const M = window.__game;
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  let fails = 0;
  M.setVoices(false);
  for (const k in M.S.flags) delete M.S.flags[k];   // a fresh save, carrying what Chapter IX leaves
  M.S.items.length = 0; M.S.items.push("mallet", "husk");
  const f = M.S.flags;
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const note = (s) => log.push(s + " | " + M.L.id + " | " + M.goal());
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
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const hold = async (k, ms) => { key("keydown", k); await w(ms); key("keyup", k); await w(100); };
  const T = () => M.L.tower;
  const song = window.__song && window.__song.MUSIC.el;
  const use = async (name, item, pick) => {
    const h = hot(name);
    if (!check(!!h, `"${name}" is in ${M.L.id}`)) return;
    if (item) { if (!check(!!(h.use && h.use[item]), `${item} can be used on "${name}"`)) return; M.say(h.use[item]()); }
    else M.act(h);
    await w(60); await settle(pick);
  };

  // ---- the foot of the tower ----
  await settle(); note("start");
  check(M.L.id === "belltower" && T().mode === "climb", "start at the foot of the stair");
  check(!hot("Door to the moors"), "the door to the moors is not open yet");
  check(!!hot("Door to the castle walls"), "the way back to the castle walls is there");
  check(M.DEBUG_POINTS.filter((c) => /^Ch X/.test(c.name)).length >= 6, "checkpoints: start, halfway, top, before the spark, lit, return");
  check(T().beetles[0].active, "a beetle is on its way down already");

  // Keys: up/right climbs, down/left goes back. (the beetle is still far)
  const s0 = T().PL.s;
  await hold("ArrowUp", 900); check(T().PL.s > s0 + 0.3, "ArrowUp climbs (" + s0.toFixed(1) + " to " + T().PL.s.toFixed(1) + ")");
  const s1 = T().PL.s;
  await hold("ArrowLeft", 500); const s2 = T().PL.s; check(s2 < s1 - 0.2, "ArrowLeft goes back");
  await hold("l", 500); check(T().PL.s > s2 + 0.2, "l climbs");

  // A real click on a step further up the stair.
  {
    const cam = M.L.cams.find((c) => c.when()).c, cv = document.getElementById("c"), r = cv.getBoundingClientRect(), pp = M.L.player.root.position;
    let best = null, bd = 9;
    for (const o of M.L.hots) {
      const h = o.userData.hot; if (h.name !== "" || !h.run) continue;
      const p = o.getWorldPosition(o.position.clone()); p.y += 0.55;   // the mesh origin is the bottom of the step: aim at its top
      if (p.y < pp.y + 0.3 || p.distanceTo(pp) < 1.5 || p.distanceTo(pp) > 4.5) continue;
      const q = p.clone().project(cam), d = Math.hypot(q.x - 0.4, q.y + 0.4);
      if (q.z < 1 && Math.abs(q.x) < 0.85 && q.y > -0.8 && q.y < 0.6 && d < bd) { bd = d; best = q; }
    }
    if (best) {
      const ss = T().PL.s;
      cv.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.left + (best.x + 1) / 2 * r.width, clientY: r.top + (1 - best.y) / 2 * r.height }));
      await until(() => T().PL.goal !== null || T().PL.s > ss + 0.5, 2500);
      check(T().PL.s > ss || T().PL.goal !== null, "a click on a step sends the dwarf walking along the stair");
      await w(1200); T().PL.goal = null;
    } else check(false, "found a step to click on screen");
  }

  // Real alcove dodge: go to the first niche (s=9), duck in, let the beetle by.
  T().setS(T().ALCOVES[0].s - 1.5); await w(300);
  const b0 = T().beetles[0];
  await until(() => T().PL.s > T().ALCOVES[0].s - 0.6 || (key("keydown", "ArrowUp"), false), 15000); key("keyup", "ArrowUp");
  check(b0.active && b0.state === "walk" && b0.s > T().PL.s, "the beetle is still above, coming down (b=" + b0.s.toFixed(1) + ", dwarf=" + T().PL.s.toFixed(1) + ")");
  check(!document.querySelector(".tDuck").hidden, "the 'Duck into the niche' button shows beside a niche");
  key("keydown", " "); key("keyup", " "); await w(300);
  check(!!T().PL.alc, "Space ducks into the niche");
  await until(() => b0.s < T().PL.s - 1.2 || !b0.active, 40000);
  check(T().counts.dodged >= 1 && T().counts.shoved === 0, "the beetle clattered past (dodged " + T().counts.dodged + ", shoved " + T().counts.shoved + ")");
  await hold("ArrowUp", 300); check(!T().PL.alc, "walking steps out of the niche");
  await until(() => !b0.active, 20000);

  // Real jump: the loose stone shakes at times. Jump while it shakes: it crumbles and drops him back. Jump when steady: across.
  const g0 = T().GAPS[0];
  T().setS(g0.lo - 0.35); await w(600);
  check(!document.querySelector(".tJump").hidden, "the Jump button shows at the edge of the gap");
  await until(() => !T().stable(g0), 6000);
  const sBefore = T().PL.s;
  key("keydown", " "); key("keyup", " "); await w(200);
  check(T().counts.failed === 1 && T().PL.s < sBefore - 2, "jumping while the stone shakes: it crumbles and he slides back (s " + sBefore.toFixed(1) + " to " + T().PL.s.toFixed(1) + ")");
  await w(1800);
  await hold("ArrowUp", 4000);
  check(T().PL.s > g0.lo - 0.5 && !g0.crossed, "walks back up to the edge, and cannot walk across the gap (s=" + T().PL.s.toFixed(2) + ")");
  await until(() => T().stable(g0) && ((T().PL.s - g0.lo) > -1), 6000);
  key("keydown", " "); key("keyup", " ");
  check(await until(() => !!T().PL.air, 800), "Space on a steady stone: he leaps");
  check(await until(() => g0.crossed, 8000) && T().PL.s > g0.hi, "he lands on the far side (s=" + T().PL.s.toFixed(2) + ")");
  await w(1500);
  check(T().crew.every((c) => c.s !== undefined && c.s > g0.lo - 2), "the company follow");

  // Real stab: the second beetle, in the open (no niche close by).
  T().setS(31.5); T().PL.cool = 0; await w(300);
  const b1 = T().beetles[1];
  check(await until(() => b1.active, 6000), "a second beetle appears above");
  await until(() => b1.s - T().PL.s < 1.9, 30000);
  check(!document.querySelector(".tStab").hidden, "the 'Nevira: stab it' button shows when it's close (b-d=" + (b1.s - T().PL.s).toFixed(2) + ")");
  document.querySelector(".tStab").click(); await w(300);
  check(T().counts.stabbed === 1 && b1.state === "fall", "clicking it: Nevira stabs, the beetle tumbles off");
  await until(() => !b1.active, 6000); check(!b1.active, "the beetle is gone off into the drop");
  // Nevira has a short cooldown, and clicking her says so.
  T().PL.cool = 0;

  // A beetle that reaches him in the open shoves him back (nothing worse).
  T().setS(34); T().spawn(T().beetles[2]); T().beetles[2].s = 35.2; T().PL.cool = 99; await w(100);
  await until(() => T().counts.shoved >= 1, 8000);
  check(T().counts.shoved >= 1 && T().PL.s < 33, "a beetle that gets to him shoves him back down the stair (s=" + T().PL.s.toFixed(1) + ")");
  T().PL.cool = 0; T().beetles[2].active = false; T().beetles[2].state = "gone";

  // The rest: halfway, the other gaps, the top.
  T().beetles.forEach((b) => { b.done = true; b.active = false; b.state = "gone"; });
  T().setS(38.2); await w(500); check(!!f.towerHalf, "halfway: the flag is set");
  note("halfway");
  T().GAPS.forEach((g) => { g.crossed = true; });
  T().setS(T().S_TOP - 4); await w(300);
  await until(() => T().mode === "top" || (key("keydown", "ArrowUp"), false), 60000); key("keyup", "ArrowUp");
  check(T().mode === "top", "reached the top: the belfry");
  await settle(); await w(500);
  note("top");
  if (T().live()) {
    check(song.loop && !song.paused, "the song is left to play right through and loop (now " + song.currentTime.toFixed(1) + " s)");
  } else log.push("  --   music not live in this browser; song clock " + T().songT().toFixed(1));
  check(!!f.towerTop, "the top is saved");

  // ---- the fire ----
  check(!hot("Door to the moors"), "no way out yet");
  await use("Balefire"); check(!f.sparked, "the brazier is wet: no spark without shutting the louvre");
  await use("Balefire", "hairpin");   // no hairpin yet: the hot has a use for it but we don't own it
  check(!f.beaconLit, "not lit yet");
  await use("Orrin"); await use("Open louvre"); check(!!f.shutterShut, "Wendeline props her shield over the louvre");
  await use("Balefire"); check(!f.sparked && !M.S.items.includes("hairpin"), "flint needs steel");
  await use("Princess Nevira"); check(M.S.items.includes("hairpin") && !!f.got_hairpin, "Nevira lends her hairpin dagger");
  check(!f.sparked, "still not lit");
  const sparkAt = Date.now();
  M.say(hot("Balefire").use.hairpin());
  await w(100);
  // Watch for the green flare, then the roar, then the cutscene.
  let sawGreen = false, shots = new Set();
  for (let i = 0; i < 600 && !f.cutDone; i++) {
    if (M.talking()) { const t = document.querySelector("#boxText").textContent; if (/green as a bottle/.test(t)) { sawGreen = true; await w(300); } M.advance(); }
    shots.add(T().shot); await w(40);
  }
  check(sawGreen, "Orrin: 'Allow me.' The fire flares green for a moment");
  check(!!f.sparked && !!f.beaconLit, "the balefire is lit");
  check(["ext1", "ext2", "hills"].every((s) => shots.has(s)), "the cutscene ran: " + [...shots].join(", "));
  check(T().towersLit === 5, "five answering fires lit (" + T().towersLit + ")");
  await settle();
  if (song) check(song.paused, "the music stopped when the beacon lit"); await w(3000);
  if (song) check(song.paused, "and it stays stopped");
  check(!!f.cutDone && T().shot === "room", "back inside the belfry");
  check(!!hot("Door to the moors"), "the door to the moors is open");
  note("lit");

  // ---- out to the moors, and back ----
  // Nevira hasn't been answered yet: she stops him at the door, once, and offers to come.
  M.act(hot("Door to the moors"));
  check(await until(() => !!document.querySelector(".choice") || (M.talking() && (M.advance(), false)), 8000), "at the door Nevira speaks up, and there's a choice");
  { const opts = [...document.querySelectorAll(".choice")];
    check(opts.some((c) => c.textContent.includes("Come with us, Princess")) && opts.some((c) => c.textContent.includes("Say goodbye")), "come with us, or goodbye");
    const bye = opts.find((c) => c.textContent.includes("Say goodbye")); bye && bye.click(); }
  check(await until(() => (M.L.id === "fogMoor" && !M.busy) || (M.talking() && M.L.id === "belltower" && (M.advance(), false)), 30000), "out to the moors");
  check(!!f.neviraDecided && !f.neviraAlong, "goodbye: she stays, and the answer is remembered");
  await settle(); await w(2500);
  if (song) check(!song.paused && window.__song.MUSIC.ch === 11, "the moors' own song is playing (ch " + window.__song.MUSIC.ch + ", " + song.currentTime.toFixed(1) + " s)");
  check(!!f.back_belltower, "the belltower counts as solved");
  M.goLevel("belltower", "fogMoor");
  check(await until(() => M.L.id === "belltower" && !M.busy, 25000), "back in the belltower");
  await settle(); await w(800); note("return");
  check(T().mode === "top", "coming back from the moors puts him at the top");
  if (song) check(song.paused, "the music doesn't restart on the return visit");
  M.act(hot("Door to the moors")); await w(400);
  check(!document.querySelector(".choice") && !M.talking(), "the door doesn't ask about Nevira a second time");
  check(await until(() => M.L.id === "fogMoor" && !M.busy, 25000), "straight out to the moors");
  await settle();
  M.goLevel("belltower", "fogMoor");
  check(await until(() => M.L.id === "belltower" && !M.busy, 25000), "and back again"); await settle(); await w(800);

  // The bell, and the fires.
  await use("The great bell", null, "Count"); check(!!f.countedFires, "bonus: counted the answering fires");
  await use("The great bell", null, "Ring"); check(!!f.rangBell, "bonus: rang the great bell");
  // Down the stair on the quiet visit, to the castle walls.
  M.act(hot("Hatch down the stair")); await until(() => document.querySelector(".choice"), 3000);
  [...document.querySelectorAll(".choice")].find((c) => c.textContent.includes("Climb back down")).click();
  check(await until(() => T().mode === "climb" && !M.busy, 5000), "down the hatch to the stair");
  check(T().beetles.every((b) => !b.active), "no beetles on the quiet stair");
  await w(500);
  M.act(hot("Door to the castle walls"));
  check(await until(() => M.L.id === "rainCamp" && !M.busy, 40000), "down the stair and out to the castle walls (" + M.L.id + ")");
  await settle(); note("end");

  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack + "\nRESULT: FAIL"; } })()
