// Plays Chapter XVII (Horned Mountain): the foot of the cliff (solids, cairns, exit), pitch 1 (a crumbling
// hold, the lichen holds, the gorse that rips out, the crack behind it), pitch 2 (the slick hold, the goat's
// scuffed holds, the juniper), pitch 3 (the ram butts him, he feeds it the gorse, up the gully), the way on to
// the mountaintop; then back: the return visit (morning, rope, goats, the ram bonus) and the way down.
// Also checks the View map names Chapter XVII, and the walking keys do nothing while he hangs on the cliff.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=hornedMountain" tests/out/ch17-$RANDOM "$(cat tests/play-ch17.js)"
(async () => { const log = []; try {
  for (let i = 0; i < 100 && !(window.__game && window.__game.L); i++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms));
  let fails = 0;
  M.setVoices(false);
  for (let i = 0; i < 80 && (M.busy || M.talking()); i++) { if (M.talking()) M.advance(); await w(100); }
  for (const k in M.S.flags) delete M.S.flags[k];   // start from a fresh save, as if arriving from the Green King's hall
  M.S.items.length = 0; M.S.items.push("mallet");
  M.S.flags.got_map = true;
  M.goLevel("hornedMountain", "greenHall"); await w(500);
  const drain = async (pick) => {
    for (let i = 0; i < 80 && M.talking(); i++) {
      const ch = [...document.querySelectorAll(".choice")];
      if (ch.length) (ch.find((c) => pick && c.textContent.includes(pick)) || ch[0]).click(); else M.advance();
      await w(50);
    }
  };
  const settle = async (pick) => { for (let i = 0; i < 60 && (M.busy || M.talking()); i++) { await drain(pick); await w(120); } await w(300); };
  const until = async (cond, ms) => { for (let t = 0; t < ms; t += 100) { if (cond()) return true; await w(100); } return cond(); };
  const shown = (h) => !h.show || h.show();
  const hot = (name) => M.L.hots.find((o) => o.userData.hot.name === name && shown(o.userData.hot))?.userData.hot;
  const holdHot = (id) => M.L.hots.find((o) => o.userData.hot.holdId === id && shown(o.userData.hot))?.userData.hot;
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const F = () => M.S.flags;
  const P = () => M.L.player.pos;
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const note = (s) => log.push(s + " | " + M.L.id + " | " + M.goal() + " | items: " + M.S.items.join(",") + " | falls " + (F().climbFalls || 0));
  const hold = async (id, pick) => {
    const h = holdHot(id);
    if (!check(!!h, `hold "${id}" is on the face`)) return false;
    M.act(h); await w(80); await settle(pick); return true;
  };
  const say = async (name, pick) => {
    const h = hot(name);
    if (!check(!!h, `"${name}" is here`)) { log.push("       here: " + M.L.hots.filter((o) => shown(o.userData.hot)).map((o) => o.userData.hot.name).join(" / ")); return; }
    M.act(h); await w(80); await settle(pick);
  };
  const leave = async (to) => {
    await settle();
    const o = M.L.hots.find((x) => x.userData.hot.go === to && shown(x.userData.hot));
    if (!check(!!o, `exit from ${M.L.id} to ${to} is open`)) return false;
    M.act(o.userData.hot);
    const ok = await until(() => M.L.id === to && !M.busy, 25000);
    await w(400); await settle();
    return check(ok, `arrived in ${to}`);
  };
  const ledge = () => Math.round(M.L.groundY(0, P().y) * 10) / 10;   // height up the face

  // ---- the foot of the cliff ----
  await until(() => M.L.id === "hornedMountain" && !M.busy, 20000); await settle();
  note("foot");
  check(M.L.id === "hornedMountain", "in Horned Mountain");
  check(/^Climb Horned Mountain/.test(M.goal()), "goal: " + M.goal());
  check(M.L.solids.length >= 3, "solid floor areas at the foot (" + M.L.solids.length + ": cairns and boulders)");
  check(M.L.solids.filter((s) => s.r && s.cz < 0.5 && s.cx > 1.5).length === 3, "three cairns up the right-hand side, none on the walk path");
  check(!!hot("Path to the green king's hall"), "the way back to the Green King's hall is open at the foot");
  check(!hot("Path to the mountaintop"), "no way up to the mountaintop yet");
  check(!!hot("Sir Wendeline") && !!hot("Orrin"), "the company is at the foot");
  const nc = M.navCheck(-3.4, 1.2); check(nc.ok, "the exit's stand point is free and reachable " + JSON.stringify(nc));
  // Walking keys do nothing on the face (he hangs on his holds); on the ground they walk.
  const x0 = P().x; key("keydown", "ArrowRight"); await w(800); key("keyup", "ArrowRight"); await w(200);
  check(P().x > x0 + 0.3, "arrow keys walk the dwarf along the foot (" + x0.toFixed(2) + " to " + P().x.toFixed(2) + ")");
  P().set(-2.4, 1.4); M.L.player.target = null;

  // ---- pitch 1: read the rock ----
  await hold("b");   // pale, fresh-broken: crumbles
  check(F().climbFalls === 1 && ledge() === 0, "the pale knob crumbled: he's back on the ground (falls " + F().climbFalls + ", height " + ledge() + ")");
  await hold("a"); check(Math.abs(ledge() - 1.4) < 0.1, "the lichen knob holds (height " + ledge() + ")");
  await hold("c"); check(Math.abs(ledge() - 2.85) < 0.1, "the lichen crack holds (height " + ledge() + ")");
  await hold("e"); check(!!F().gorsePulled && M.S.items.includes("gorse"), "the gorse rips out and he keeps it");
  check(Math.abs(ledge() - 2.85) < 0.1, "...and slides back to the crack below (height " + ledge() + ")");
  check(M.goal().includes("crack behind the gorse"), "goal: " + M.goal());
  await hold("e"); check(Math.abs(ledge() - 3.95) < 0.1, "the crack behind the gorse holds (height " + ledge() + ")");
  await say("Broad ledge"); check(!!F().climb1 && Math.abs(ledge() - 4.7) < 0.1, "up on the broad ledge: flag climb1, height " + ledge());
  note("broad ledge");
  check(!!hot("Sir Wendeline's rope"), "Wendeline's rope is tied on");
  check(!hot("Path to the green king's hall"), "the path back is out of reach from up here");
  // keys do nothing on the face
  const y0 = P().y, xx0 = P().x; key("keydown", "ArrowUp"); key("keydown", "ArrowLeft"); await w(600); key("keyup", "ArrowUp"); key("keyup", "ArrowLeft"); await w(200);
  check(Math.abs(P().y - y0) < 0.02 && Math.abs(P().x - xx0) < 0.02, "walking keys do nothing on the broad ledge");

  // ---- pitch 2: the goat's way ----
  await hold("m1"); check(ledge() === 4.7 || Math.abs(ledge() - 4.7) < 0.1, "the slick moss hold dumps him back on the ledge (height " + ledge() + ")");
  check(await until(() => F().scuff_w1 || F().scuff_w3, 40000), "the goat leaves hoof-scuffs on the wet rock (waited for the song's beat)");
  await hold("w1"); check(Math.abs(ledge() - 6.0) < 0.1, "a scuffed hold (w1) holds (height " + ledge() + ")");
  await hold("jn"); check(Math.abs(ledge() - 7.3) < 0.1, "the rooted juniper holds (height " + ledge() + ")");
  await hold("w3"); check(Math.abs(ledge() - 8.45) < 0.1, "the second wet hold (w3) holds (height " + ledge() + ")");
  await say("Narrow shelf"); check(!!F().climb2 && Math.abs(ledge() - 9.5) < 0.1, "up on the narrow shelf: flag climb2, height " + ledge());
  note("narrow shelf");

  // ---- pitch 3: the ram ----
  check(!!hot("Ram"), "the ram blocks the gully");
  await say("Gully to the summit"); check(F().ramButts >= 1 && !F().climbDone, "the ram butts him back (butts " + F().ramButts + ")");
  const g = hot("Ram"); check(!!(g.use && g.use.gorse), "the gorse can be used on the ram");
  M.S.sel = null; M.say(g.use.gorse()); await w(80); await settle();
  check(!!F().ramLured && !M.S.items.includes("gorse"), "he throws the ram the gorse: it's lured away and the gorse is used up");
  await say("Gully to the summit");
  check(await until(() => !!F().climbDone, 20000), "up the gully to the summit: flag climbDone");
  await settle(); note("summit");
  check(Math.abs(ledge() - 13.7) < 0.2, "he's on the summit (height " + ledge() + ")");
  check(!!hot("Path to the mountaintop"), "the path to the mountaintop is open");

  // ---- the View map names Chapter XVII ----
  check(!!window.viewMap && window.viewMap.canOpen(), "the View map can open up here (why: " + (window.viewMap && window.viewMap.why()) + ")");
  window.viewMap.open(); await w(300);
  check(window.viewMap.isOpen && document.querySelector("#mapView .mk.here")?.textContent === "XVII", "map: Chapter XVII is highlighted as 'You are here'");
  check(/Horned Mountain|Arduous Climb/i.test(document.querySelector("#mapCap").textContent) && /You are here/.test(document.querySelector("#mapCap").textContent), "map caption: " + document.querySelector("#mapCap").textContent.replace(/\s+/g, " "));
  window.viewMap.close(); await w(200);

  // ---- on to the mountaintop, and back ----
  await leave("mountaintop");
  check(M.L.id === "mountaintop" && !!F().back_hornedMountain, "left with the puzzle done: back_hornedMountain is set");
  await w(300); await settle();
  await leave("hornedMountain");
  note("back");
  check(!M.talking(), "the return lines were read and closed");
  check(!!F().backSaw_hornedMountain, "first visit back: the 'storm has blown itself out' lines played");
  check(!!hot("Goat kid") && !!hot("Mountain goat"), "back: the goats graze on the ledge");
  check(!!hot("Ram"), "back: the ram sits up on the summit");
  check(M.goal().includes("rope"), "back: goal: " + M.goal());
  check(Math.abs(ledge() - 13.7) < 0.2, "back: he arrives at the top of the climb (height " + ledge() + ")");
  // the bonus: butting heads with the ram
  await say("Ram", "Butt heads"); check(!!F().ramButted, "bonus: he butts heads with the ram (flag ramButted)");
  await say("Goat kid");
  // down the rope
  await say("Sir Wendeline's rope", "Climb down");
  check(await until(() => !M.busy && ledge() < 0.1, 15000), "he climbs down Wendeline's rope to the foot (height " + ledge() + ")");
  await settle();
  check(!!hot("Path to the green king's hall"), "back at the foot: the path to the Green King's hall is open");
  check(M.navCheck(...[-3.4, 1.2]).ok, "the exit is reachable again at the foot");
  window.viewMap.open(); await w(300);
  check(window.viewMap.isOpen && !!document.querySelector('#mapView .mk[data-ch="17"]'), "map opens again on the return visit, with Chapter XVII on it");
  window.viewMap.close(); await w(200);
  await leave("greenHall");

  log.push(fails ? "RESULT: FAIL (" + fails + ")" : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack; } })()
