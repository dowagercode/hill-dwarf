// Plays Chapter IX (the castle walls, a stealth section) from its start to the exit into the belltower,
// then comes back for the return visit and the bonus. Prints a line per step and ends with
// "RESULT: PASS" or "RESULT: FAIL (n)".
// It really gets caught (once without the basket, once in it), really hides, and checks the weather;
// but to keep it quick it sets positions, and holds the patrols still, to get along the walk.
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=rainCamp" tests/out/ch9-$RANDOM "$(cat tests/play-ch9.js)"
(async () => { const log = []; try {
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await w(100);   // wait for the first room
  const M = window.__game;
  let fails = 0;
  M.setVoices(false);
  for (const k in M.S.flags) delete M.S.flags[k];   // a fresh save
  M.S.items.length = 0; M.S.items.push("mallet");
  const f = M.S.flags;
  f.hintGust = true; f.hintCalm = true;   // Nevira's two one-time hints would otherwise interrupt the test

  const drain = async (pick) => {
    for (let i = 0; i < 100 && M.talking(); i++) {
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
    const o = M.L.hots.find((x) => x.userData.hot.go === to && shown(x.userData.hot))
      || (to === "rainCamp" && M.L.hots.find((x) => x.userData.hot.name === "Door to the castle walls" && shown(x.userData.hot)));
    if (!check(!!o, `exit from ${M.L.id} to ${to} is open`)) return false;
    M.act(o.userData.hot);
    const ok = await until(() => M.L.id === to && !M.busy, 25000);
    await w(400); await settle();
    return check(ok, `arrived in ${to}`);
  };

  const POSES = [Math.PI, Math.PI / 2, 0, -Math.PI / 2];
  const pose = async (i) => { M.L.forceT = M.L.ch9.poseTime(i); const o = M.L.ch9.orcs[2]; await until(() => Math.abs(Math.atan2(Math.sin(o.ang - POSES[i]), Math.cos(o.ang - POSES[i]))) < 0.08, 15000); };

  // ---- the start ----
  await settle(); note("IX start");
  let L = M.L, C = L.ch9;
  check(L.id === "rainCamp", "in the castle walls");
  check(C.knight.pos.x < -6 && C.wizard.pos.x < -6, "Sir Wendeline and Orrin wait at the storeroom door");
  check(C.nev.pos.x < -5, "Nevira is with the dwarf at the start");
  check(!!hot("Door to the storeroom") && !M.L.hots.find((o) => o.userData.hot.go === "belltower" && shown(o.userData.hot)), "the way back is open, the way on is not");
  check(!hot("Door to the tower stair"), "the tower door is shut");
  // every stand point (and the start, and the entries) is clear of the solids
  const act = M.activeSolids(L);
  const bad = L.hots.map((o) => o.userData.hot).filter((h) => h.stand && !/orc|Dwarf/i.test(h.name) && M.hitsSolid(act, h.stand[0], h.stand[1])).map((h) => h.name);
  check(bad.length === 0 && ![L.start, ...Object.values(L.entries)].some((e) => M.hitsSolid(act, e[0], e[1])), "stand points, start and entries are clear of solids" + (bad.length ? " (in a solid: " + bad.join(", ") + ")" : ""));
  L.freezePatrol = true;

  // ---- the weather follows the song ----
  L.forceT = 10; await w(3000);
  const R0 = C.orcs[0].Rnow;
  L.forceT = 27; await w(3500);
  check(C.gust > 0.9 && C.orcs[0].Rnow < R0 * 0.65, `a gust at the swell shrinks the torch wedge (${R0.toFixed(2)} -> ${C.orcs[0].Rnow.toFixed(2)})`);
  L.forceT = 100; await w(3500);
  check(C.calm > 0.9 && C.orcs[0].Rnow > R0 * 1.08, `the quiet middle eases the rain and widens the wedge (${C.orcs[0].Rnow.toFixed(2)})`);

  // ---- a real catch: standing in an orc's wedge ----
  await pose(0);   // the big orc faces left, down the walk
  const big = C.orcs[2];
  C.player.pos.set(big.x - 1.4, big.z + 0.1); C.player.target = null; C.nev.pos.set(big.x - 3.0, big.z);
  check(L.ch9.cones(C.player.pos.x, C.player.pos.y).includes(big), "the dwarf is standing in the big orc's wedge");
  if (!L.ch9.cones(C.player.pos.x, C.player.pos.y).includes(big)) log.push("       big orc at " + big.x.toFixed(1) + "," + big.z.toFixed(1) + " ang " + big.ang.toFixed(2) + " R " + big.Rnow.toFixed(2) + "; dwarf at " + C.player.pos.x.toFixed(1) + "," + C.player.pos.y.toFixed(1) + " talking=" + M.talking() + " busy=" + M.busy + " forceT=" + L.forceT + " said=" + (document.querySelector("#boxText")||{}).textContent);
  const c0 = f.catches || 0;
  check(await until(() => (f.catches || 0) > c0, 3000), "seen: the orc catches him");
  check(big.mark.visible && big.markKind === "!", "a '!' pops up over the orc");
  await settle();
  check(Math.hypot(C.player.pos.x - C.START[0], C.player.pos.y - C.START[1]) < 0.3, "marched back to the start of the walls");
  check(f.catches === 1, "the catches are counted (flag catches = " + f.catches + ")");
  const graceOver = () => until(() => C.orcs.every((o) => o.grace <= 0), 30000);   // the orcs glare at nothing for 5 s after a catch
  await graceOver(); await w(300);

  // ---- a real hide ----
  const alcove = C.HIDE[2];
  await pose(3);   // the big orc faces the parapet
  C.player.pos.set(alcove.x, alcove.z + 0.1); C.nev.pos.set(alcove.x + 0.2, alcove.z + 0.2);
  const out = [alcove.x + 0.75, alcove.z + 0.6];
  check(!C.inHide(...out), "a step out of the alcove is not hidden");
  check(C.cones(...out).length > 0, "that wedge reaches the alcove, so only the hiding saves him");
  await w(2500);
  check(L.hidden && !C.lockedUp && f.catches === 1, "hidden in the alcove, in the wedge, and not seen");
  const dim = C.player.body.material.uniforms.uColor.value.r;
  check(dim < 0.6, "the dwarf darkens while hidden (" + dim.toFixed(2) + ")");
  C.player.pos.set(...out); await w(200);
  const seen2 = await until(() => f.catches === 2, 3000);
  check(seen2, "a step out into the same wedge and he is seen");
  if (!seen2) log.push("       DBG2 alcove=" + alcove.x.toFixed(2) + "," + alcove.z.toFixed(2) + " r=" + alcove.r + " out=" + out.map((v) => v.toFixed(2)) + " dwarf=" + C.player.pos.x.toFixed(2) + "," + C.player.pos.y.toFixed(2) + " big x=" + big.x.toFixed(2) + " z=" + big.z.toFixed(2) + " ang=" + big.ang.toFixed(2) + " R=" + big.Rnow.toFixed(2) + " cones=" + C.cones(C.player.pos.x, C.player.pos.y).length + " sus=" + C.orcs.map((o) => o.sus.toFixed(2)) + " grace=" + C.orcs.map((o) => o.grace.toFixed(1)) + " catches=" + f.catches + " locked=" + C.lockedUp);
  await settle();

  // ---- the basket ----
  await graceOver();
  await use("Wicker basket"); check(M.S.items.includes("basket") && !!f.got_basket, "found the wicker basket");
  note("basket found");
  const dwarf = hot("Dwarf");
  check(!!(dwarf && dwarf.use && dwarf.use.basket), "the basket can be used on the dwarf");
  M.say(dwarf.use.basket()); await settle();
  check(C.basketOn && !C.nev.root.visible, "he wears it; Nevira ducks in under it too");
  check(C.player.body.material.uniforms.map.value === M.SPR.dwarfBasket.tex, "he looks like a basket");
  await pose(0);
  const park = () => { C.orcs[0].x = -3.2; C.orcs[1].x = -1.2; };   // marchBack puts a patrol next to the big orc; keep them away so only the big orc sees the basket
  park(); C.player.pos.set(big.x - 1.4, big.z + 0.1); await w(3000);
  check((f.catches || 0) === 2 && !C.lockedUp, "a basket standing still in the wedge is ignored");
  // keep the dwarf walking back and forth (+-0.6) around his spot, so he is always moving and always in the big orc's wedge
  const wiggle = async (cond, ms) => {
    const p = C.player, x0 = big.x - 1.4; let dir = -1;
    for (let t = 0; t < ms; t += 100) { if (cond()) return true; if (!p.target) { dir = -dir; p.target = new p.pos.constructor(x0 + 0.6 * dir, big.z + 0.1); } await w(100); }
    return cond();
  };
  park(); await wiggle(() => f.puzzled, 4000); C.player.target = null;
  check(f.puzzled === 1 && big.markKind === "?", "a moving basket gets a '?' and a puzzled orc");
  if (!(f.puzzled === 1 && big.markKind === "?")) log.push("       DBG " + C.orcs.map((o) => o.kind + " x=" + o.x.toFixed(1) + " z=" + o.z.toFixed(1) + " R=" + o.Rnow.toFixed(2) + " ang=" + o.ang.toFixed(2) + " mv=" + o.mv.toFixed(2) + " pz=" + o.pz.toFixed(1) + " grace=" + o.grace.toFixed(1)).join("; ") + " dwarf=" + C.player.pos.x.toFixed(1) + "," + C.player.pos.y.toFixed(1) + " puzzled=" + f.puzzled + " gust=" + C.gust.toFixed(2) + " calm=" + C.calm.toFixed(2) + " catches=" + f.catches + " forceT=" + L.forceT);
  await settle();
  const k0 = f.catches;
  park(); const caughtAgain = await wiggle(() => f.catches > k0, 4000);
  check(caughtAgain, "moving again while he stares: '!' and caught");
  await settle();
  // standing still through the stare fools them (once the orcs have stopped glaring after the catch)
  await until(() => C.orcs.every((o) => o.grace <= 0), 30000);
  C.player.pos.set(big.x - 1.4, big.z + 0.1); C.player.target = null; await w(300);
  if (!C.basketOn) { M.say(hot("Dwarf").use.basket()); await settle(); }
  park(); await wiggle(() => f.puzzled === 2, 4000); C.player.target = null; await settle();
  check(await until(() => f.basketFooled === 1, 20000), "standing still while the orc stares: 'Must have been the wind.'");
  if (!f.basketFooled) log.push("       " + C.orcs.map((o) => o.kind + " pz=" + o.pz.toFixed(1) + " grace=" + o.grace.toFixed(1) + " x=" + o.x.toFixed(1)).join("; ") + " puzzled=" + f.puzzled + " catches=" + f.catches + " talking=" + M.talking() + " lockedUp=" + C.lockedUp + " moving=" + !!C.player.target);
  await settle();
  M.say(hot("Dwarf").say()); await w(100); await drain("Take the basket off"); await settle();
  check(!C.basketOn && C.nev.root.visible, "took the basket off");

  // ---- along the walk, to the door ----
  L.noStealth = true;
  C.player.pos.set(C.DOOR_STAND[0] - 0.2, C.DOOR_STAND[1]); C.nev.pos.set(C.DOOR_STAND[0] - 0.9, C.DOOR_STAND[1] + 0.3); C.player.target = null;
  await w(1500);
  check(Math.abs(C.camX - 5.1) < 0.5, "the camera followed him along the walk (camX " + C.camX.toFixed(1) + ")");
  note("at the door");
  await use("Tower stair door"); check(!!f.unlocked, "Nevira unlocks the tower stair door with her key");
  check(!M.L.hots.find((o) => o.userData.hot.go === "belltower" && shown(o.userData.hot)), "but the way on is still shut: the others have not crossed");
  await use("Rope", null);
  // the dagger scene runs, the lights go out, the others cross in the dark
  check(await until(() => f.crossed, 40000), "dark crossing: the others clanked across and everyone is at the tower door");
  await settle();
  check(C.knight.pos.x > 5 && C.wizard.pos.x > 4.5, "Sir Wendeline and Orrin are at the door");
  check(!!M.L.hots.find((o) => o.userData.hot.go === "belltower" && shown(o.userData.hot)), "the tower stair is open");
  note("dark crossing done");

  // ---- up, and back for the return visit ----
  if (!await leave("belltower")) throw new Error("stuck on the walls");
  note("X start");
  if (!await leave("rainCamp")) throw new Error("can't get back to the walls");
  L = M.L; C = L.ch9;
  check(!!f.back_rainCamp, "the walls count as solved");
  await w(800);
  check(C.sleepers.every((s) => s.c.root.visible) && C.orcs.every((o) => !o.c.root.visible), "the orcs are asleep under the tarp");
  check(!L.scene.children.some((m) => m.isLineSegments && m.visible), "the rain has stopped");
  check(C.orcs.every((o) => !o.cone.visible), "no more wedges of light");
  note("IX return");
  await use("Sleeping big orc"); check(true, "looked at the sleeping big orc");
  check(M.S.items.includes("basket"), "still has the basket");
  await use("Sleeping big orc", "basket"); check(!!f.basketOrc && C.hat.visible && !M.S.items.includes("basket"), "bonus: the basket is on the big orc's head");

  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack + "\nRESULT: FAIL"; } })()
