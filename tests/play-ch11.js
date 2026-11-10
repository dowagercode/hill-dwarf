// Plays Chapter XI (Running Through the Moonlit Fog): the three fog screens. Takes a wrong way on each of
// the three puzzle screens (each runs him in a circle, back to the dead tree, with a plainer hint each time),
// then the right way all through to the Keep Gate (Chapter XII's outdoor room), the knock, and in at the keep door;
// then back out the way he came: the fog has lifted, the stone-song bonus with the mallet, and the signpost to the gate.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=fogMoor" tests/out/ch11-$RANDOM "$(cat tests/play-ch11.js)"
(async () => { const log = []; try {
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await w(100);
  const M = window.__game;
  let fails = 0;
  M.setVoices(false);
  const heard = [];   // every line shown in the talk box
  const hear = () => { const t = document.querySelector("#boxText").textContent; if (!document.querySelector("#box").hidden && t && heard[heard.length - 1] !== t) heard.push(t); };
  const listen = setInterval(hear, 20);
  for (let i = 0; i < 80 && (M.busy || M.talking()); i++) { if (M.talking()) M.advance(); await w(100); }
  for (const k in M.S.flags) delete M.S.flags[k];   // a fresh save, as if arriving from the belltower
  M.S.items.length = 0; M.S.items.push("mallet", "husk");
  const drain = async () => { for (let i = 0; i < 80 && M.talking(); i++) { hear(); M.advance(); await w(60); hear(); } };
  const settle = async () => { for (let i = 0; i < 60 && (M.busy || M.talking()); i++) { await drain(); await w(120); } await w(300); };
  const until = async (cond, ms) => { for (let t = 0; t < ms; t += 100) { if (cond()) return true; await w(100); } return cond(); };
  const shown = (h) => !h.show || h.show();
  const hots = () => M.L.hots.map((o) => o.userData.hot).filter(shown);
  const hot = (name) => hots().find((h) => h.name === name);
  const wayHot = (dir) => hots().find((h) => h.way === dir);
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const F = () => M.S.flags, P = () => M.L.player.pos;
  const said = (re) => heard.some((t) => re.test(t));
  const lines = () => JSON.stringify(heard.filter((t, i) => !(heard[i + 1] || "").startsWith(t)));
  const note = (s) => log.push(s + " | " + M.L.id + " | " + M.goal() + " | lost " + (F().fogLost || 0));
  // Take a way: walk to its stand point (really walking, so solids and followers are exercised), then act.
  const take = async (dir, to) => {
    const h = wayHot(dir);
    if (!check(!!h, `${M.L.id}: there is a way ${dir}`)) return false;
    const nc = M.navCheck(...h.stand); check(nc.ok, `${M.L.id}: the ${dir} way's stand point is free and reachable`);
    M.L.player.target = P().clone().set(...h.stand);
    await until(() => !M.L.player.target, 15000);
    heard.length = 0;
    M.act(h);
    await w(400);
    const ok = await until(() => M.L.id === to && !M.busy, 20000);
    await w(300); await settle();
    return check(ok, `took the ${dir} way: now in ${M.L.id} (wanted ${to})`);
  };
  const stonesSeen = () => M.L.hots.filter((o) => o.userData.hot.way && o.children.some((c) => c.material && c.material.uniforms.map.value && c.geometry.type === "CylinderGeometry"))
    .map((o) => o.children.find((c) => c.geometry.type === "CylinderGeometry").material.uniforms.uFogAmt.value);

  // ---- screen 1: the dead tree ----
  M.goLevel("fogMoor", "belltower");
  await until(() => M.L.id === "fogMoor" && !M.busy, 30000); await w(400); await settle();
  note("start");
  check(M.L.id === "fogMoor", "in the moors");
  check(said(/Somebody marked a road/), "the opening story played (" + heard.length + " lines)");
  check(/^Run! Follow the standing stones/.test(M.goal()), "goal: " + M.goal());
  check(["left", "ahead", "right"].every((d) => !!wayHot(d)), "three ways on: left, ahead, right");
  check(new Set(["left", "ahead", "right"].map((d) => wayHot(d).name)).size === 1, "all three ways have the same name (\"" + wayHot("left").name + "\"), so the name gives nothing away");
  check(!!hot("Sir Wendeline") && !!hot("Orrin") && !!hot("Dead tree"), "the company and the dead tree are here");
  check(!!hot("Path to the belltower") && !hot("Path to the abandoned keep"), "the way back to the belltower is open; no shortcut to the keep yet");
  const kn = M.L.chars.find((c) => c.key === "knight"), wz = M.L.chars.find((c) => c.key === "wizard");
  check(kn.follow === M.L.player && wz.follow === kn, "Sir Wendeline follows the dwarf and Orrin follows her");
  check(M.L.player.speed > 3, "the dwarf runs (speed " + M.L.player.speed + ")");
  {
    const h = wayHot("ahead"); M.S.sel = null;
    const lines = h.use.mallet(); check(/No time for music/.test(lines[0][1]) && !F().fogTune, "the mallet on a stone during the chase: \"" + lines[0][1] + "\"");
  }

  // ---- wrong way 1: off into the scrub on screen 1 ----
  await take("left", "fogMoor");
  check(F().fogLost === 1 && F().fogLostAt === 1, "ran in a circle: fogLost " + F().fogLost + ", at screen " + F().fogLostAt);
  check(said(/The same dead tree/) && said(/run in a circle/), "he's told it's the same dead tree: " + lines());
  check(Math.hypot(P().x + 1.2, P().y - 0.4) < 1.5, "he arrives by the dead tree (" + P().x.toFixed(2) + ", " + P().y.toFixed(2) + ")");
  check(Math.hypot(kn.pos.x - P().x, kn.pos.y - P().y) < 3, "the company arrived with him");
  heard.length = 0; M.act(hot("Dead tree")); await w(100); await settle(); check(said(/You again/), "the dead tree: \"You again.\"");

  // ---- right way on 1, then wrong way 2: the row of trees on screen 2 ----
  await take("ahead", "fogMoor2");
  check(said(/shapes in it on every side/), "screen 2's story played");
  note("screen 2");
  await take("ahead", "fogMoor");
  check(F().fogLost === 2 && F().fogLostAt === 2, "the row of trees was wrong: fogLost " + F().fogLost + ", at screen " + F().fogLostAt);
  check(said(/Go only where they go/), "second circle: Orrin's hint: " + lines());

  // ---- right, right, then wrong way 3: the marsh light on screen 3 ----
  await take("ahead", "fogMoor2");
  check(heard.length === 0, "coming back to screen 2: its story doesn't replay (" + heard.length + " lines)");
  await take("left", "fogMoor3");
  check(said(/small green light/), "screen 3's story played");
  note("screen 3");
  // The stones only show when the moon breaks through.
  let lo = 9, hi = -9;
  for (let i = 0; i < 70; i++) { const v = Math.min(...stonesSeen()); lo = Math.min(lo, v); hi = Math.max(hi, v); await w(100); }
  check(stonesSeen().length === 5, "five standing stones in one of the ways (" + stonesSeen().length + ")");
  check(hi > 0.95 && lo < 0.35, "the stones are lost in the fog, then show when the moon breaks through (fog amount " + hi.toFixed(2) + " down to " + lo.toFixed(2) + ")");
  await take("ahead", "fogMoor");
  check(F().fogLost === 3 && F().fogLostAt === 3, "the marsh light was wrong: fogLost " + F().fogLost + ", at screen " + F().fogLostAt);
  check(said(/Don't follow a light that moves/), "third circle: the plainer hint for screen 3: " + lines());
  heard.length = 0; M.act(hot("Orrin")); await w(100); await settle();
  check(said(/Go only where they go/), "asking Orrin on screen 1 gives the stones hint");

  // ---- the full run: ahead, left, right, and in at the keep door ----
  await take("ahead", "fogMoor2");
  await take("left", "fogMoor3");
  await take("right", "keepGate");
  note("keep gate");
  check(said(/Out of the fog at last/), "the keep gate's story played");
  check(M.goal() === "Go into the keep.", "goal: " + M.goal());
  check(!wayHot("left") && !wayHot("ahead") && !wayHot("right"), "no more ways into the fog here");
  check(!F().fogDone && !F().back_fogMoor, "arriving at the gate doesn't finish the chase");
  check(Math.hypot(P().x - M.L.entries.fogMoor[0], P().y - M.L.entries.fogMoor[1]) < 0.6, "he stands at the gate's entry from the moors (" + P().x.toFixed(2) + ", " + P().y.toFixed(2) + ")");
  // Not yet in: the way back to the moors is shut.
  heard.length = 0;
  M.act(M.L.hots.map((o) => o.userData.hot).find((h) => h.go === "fogMoor" && shown(h)));
  await w(500); await settle();
  check(M.L.id === "keepGate" && !M.busy && said(/Back into the fog\? No\. In at the door/) && !F().fogDone, "the path back into the fog is shut until he's been in: " + lines());
  // Knock; the door opens on its own and he goes in.
  const door = hot("Into the keep");
  check(!!door && M.navCheck(...door.stand).ok, "the keep door is here and reachable");
  heard.length = 0;
  M.act(door);
  await drain();   // the knock story; its last line takes him in
  check(await until(() => M.L.id === "keep" && !M.busy, 30000), "knocked, and through the door: in the keep (Chapter XII)");
  await w(400); await settle();
  check(said(/invitation, or a trap/), "the knock story played");
  check(!!F().fogDone && !!F().back_fogMoor, "flags fogDone and back_fogMoor are set");

  // ---- back out: morning, the fog lifted ----
  heard.length = 0;
  const out = M.L.hots.map((o) => o.userData.hot).find((h) => h.go === "keepGate" && shown(h));
  check(!!out, "the keep has its way back to the gate");
  M.act(out);
  check(await until(() => M.L.id === "keepGate" && !M.busy, 30000), "back at the gate"); await settle();
  heard.length = 0;
  const gateBack = M.L.hots.map((o) => o.userData.hot).find((h) => h.go === "fogMoor" && shown(h));
  check(!!gateBack, "the gate has its path back to the moors");
  M.act(gateBack);
  check(await until(() => M.L.id === "fogMoor" && !M.busy, 30000), "back on the moors");
  await w(400); await settle();
  note("back");
  check(said(/Morning on the moors/) && !!F().backSaw_fogMoor, "the return story played: " + lines());
  check(M.L.fog[1] >= 10 && M.L.fog[0] !== 0x34425e, "the fog has lifted (fog starts at " + M.L.fog[1] + ")");
  check(!wayHot("left") && !wayHot("right") && !!wayHot("ahead") && wayHot("ahead").name === "Standing stone", "the wrong ways are gone; the stones are just stones now");
  check(!hot("Moon"), "no moon by day");
  check(/fog has lifted/.test(M.goal()), "goal: " + M.goal());
  const post = hot("Path to the abandoned keep");
  check(!!post && post.go === "keepGate" && M.navCheck(...post.stand).ok, "a signpost to the Keep Gate, reachable");
  check(!!hot("Path to the belltower"), "and the way back to the belltower");
  // the bonus
  heard.length = 0; M.act(wayHot("ahead")); await w(100); await settle();
  check(said(/what a mallet would make of it/) && M.L.id === "fogMoor", "looking at a stone: it hums, and he stays put");
  heard.length = 0; M.say(wayHot("ahead").use.mallet()); await w(100); await settle();
  check(!!F().fogTune && said(/all the way down the row/) && said(/No hard feelings/), "bonus: the mallet rings the row, and the marsh light comes out");
  await w(600);
  const wisp = M.L.scene.children.find((o) => o.isGroup && o.children.length === 2 && o.children[0].geometry.type === "SphereGeometry");
  check(!!wisp && wisp.visible, "the marsh light is bobbing along the stones");
  heard.length = 0; M.say(wayHot("ahead").use.mallet()); await w(100); await settle();
  check(said(/runs down the row again/), "ringing it again gives a short line");
  // and on to the keep by the signpost
  M.act(post);
  check(await until(() => M.L.id === "keepGate" && !M.busy, 30000), "the signpost leads to the Keep Gate");
  check(Math.hypot(P().x - M.L.entries.fogMoor[0], P().y - M.L.entries.fogMoor[1]) < 0.6, "and he arrives at its path from the moors");
  await settle();

  clearInterval(listen);
  log.push("RESULT: " + (fails ? "FAIL (" + fails + ")" : "PASS"));
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack; } })()
