// Plays Princess Nevira's optional company (game/215-nevira-company.js): with no invitation she is nowhere after
// the belltower; "Say goodbye" changes nothing; "Come with us" puts her in the rooms from Chapter XI on (checked in
// the moors, the grotto, the cliff of Horned Mountain, the battle on the mountaintop), following the dwarf, with
// that room's line; one Nevira only in the castle rooms and the belltower; sending her home removes her; and at the
// belltower she can be asked again.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=fogMoor" tests/out/nevira-$RANDOM "$(cat tests/play-nevira.js)"
(async () => { const log = []; try {
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms));
  let fails = 0;
  M.setVoices(false);
  const f = M.S.flags;
  for (const k in f) delete f[k];
  M.S.items.length = 0; M.S.items.push("mallet", "husk", "hairpin");
  Object.assign(f, { towerHalf: 1, towerTop: 1, shutterShut: 1, got_hairpin: 1, sparked: 1, beaconLit: 1, cutDone: 1 });
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const until = async (cond, ms) => { for (let t = 0; t < ms; t += 100) { if (cond()) return true; await w(100); } return cond(); };
  const drain = async (pick) => {
    for (let i = 0; i < 120 && M.talking(); i++) {
      const ch = [...document.querySelectorAll(".choice")];
      if (ch.length) (ch.find((c) => pick && c.textContent.includes(pick)) || ch[0]).click(); else M.advance();
      await w(50);
    }
  };
  const settle = async (pick) => { for (let i = 0; i < 30 && (M.busy || M.talking()); i++) { await drain(pick); await w(120); } await w(300); };
  const go = async (id, from) => {
    M.goLevel(id, from);
    await until(() => M.L.id === id && !M.busy, 40000); await w(900); await settle();
  };
  const nevs = () => M.L.chars.filter((c) => c.speaker === "Nevira");
  const here = () => nevs().filter((c) => c.root.visible && (!c.show || c.show()));
  const nevHot = () => { const o = M.L.hots.find((o) => o.userData.hot.name === "Princess Nevira" && (!o.userData.hot.show || o.userData.hot.show())); return o && o.userData.hot; };
  // Says the lines and records each one as it is shown (clicking the first choice if there are any).
  const read = async (lines, pick) => {
    const out = [], box = document.getElementById("boxText"), more = document.getElementById("boxMore");
    M.say(lines);
    for (let i = 0; i < 80 && M.talking(); i++) {
      const ch = [...document.querySelectorAll(".choice")];
      if (ch.length) { out.push("[choices: " + ch.map((c) => c.textContent).join(" | ") + "]"); (ch.find((c) => pick && c.textContent.includes(pick)) || ch[0]).click(); await w(60); continue; }
      for (let j = 0; j < 80 && more.hidden; j++) await w(50);
      out.push(box.textContent); M.advance(); await w(40);
    }
    return out.join("\n");
  };
  // Talk to her and pick a choice.
  const talk = async (pick) => {
    const h = nevHot();
    if (!check(!!h, "Nevira can be clicked in " + M.L.id)) return "";
    const box = document.getElementById("boxText");
    M.act(h);
    await w(120);
    let seen = [];
    for (let i = 0; i < 80 && M.talking(); i++) {
      const ch = [...document.querySelectorAll(".choice")];
      if (ch.length) { seen = ch.map((c) => c.textContent); const b = ch.find((c) => c.textContent.includes(pick)); if (!b) { check(false, `choice "${pick}" offered (got ${seen.join(" | ")})`); ch[0].click(); } else b.click(); await w(60); continue; }
      M.advance(); await w(40);
    }
    await settle();
    return seen.join(" | ");
  };
  const followCheck = async (what) => {
    const L = M.L, p = L.player.pos, c = here()[0];
    const tx = Math.max(L.walk[0] + 0.3, Math.min(L.walk[1] - 0.3, p.x + 2.2)), tz = Math.max(L.walk[2] + 0.3, Math.min(L.walk[3] - 0.3, p.y - 0.2));
    L.player.target = p.clone().set(tx, tz);
    await until(() => !L.player.target, 15000); await w(3000);
    const d = Math.hypot(c.pos.x - p.x, c.pos.y - p.y);
    check(d < 1.8, `${what}: Nevira keeps up with the dwarf (${d.toFixed(2)} away)`);
  };

  // ---- 1. No invitation: the moors without her, and the old line ----
  await until(() => M.L && M.L.id === "fogMoor" && !M.busy, 30000); await w(800); await settle();
  check(here().length === 0, "moors, never asked: no Nevira is shown");
  let t = await read(M.L.onEnter);
  check(t.includes("Nevira stays to bar the tower door. Her people will come to the fire."), "moors, never asked: the old opening line");
  check(!nevHot(), "moors, never asked: she can't be clicked");

  // ---- 2. At the belltower: goodbye changes nothing ----
  await go("belltower", "fogMoor");
  check(nevs().length === 1 && here().length === 1, "belltower: exactly one Nevira");
  let offered = await talk("Say goodbye");
  check(offered.includes("Come with us, Princess") && offered.includes("Say goodbye"), "belltower: she offers both choices");
  check(!f.neviraAlong, "belltower: after goodbye, not along");
  await go("fogMoor", "belltower");
  check(here().length === 0, "moors after goodbye: no Nevira");
  await go("keep", "keepGate");
  check(here().length === 0, "keep after goodbye: no Nevira");

  // ---- 3. Asking her along ----
  await go("belltower", "fogMoor");
  await talk("Come with us");
  check(f.neviraAlong === true, "belltower: after asking, neviraAlong is set");
  check(nevs().length === 1, "belltower: still exactly one Nevira");
  await go("fogMoor", "belltower");
  check(here().length === 1, "moors: one Nevira is with the dwarf");
  t = await read(M.L.onEnter);
  check(!t.includes("stays to bar") && t.includes("Nevira runs beside him"), "moors: the opening line has her coming along");
  let c = here()[0];
  const p0 = M.L.player.pos;
  check(Math.hypot(c.pos.x - p0.x, c.pos.y - p0.y) < 2.5, "moors: she starts near the dwarf");
  await followCheck("moors");
  t = await read(nevHot().say());
  check(t.includes("keep to the stones") || t.includes("tree"), "moors: her line is the moors' line (" + t.split("\n")[0].slice(0, 60) + ")");
  check(t.includes("Go home, Princess"), "moors: the talk offers to send her home");
  check(!!nevHot().use.sharpKnife && !!nevHot().use.mallet && !!nevHot().use.oldKnife, "moors: items can be used on her");

  await go("keep", "keepGate");
  check(here().length === 1, "keep: one Nevira");
  await go("grotto", "grottoMouth");
  check(here().length === 1, "grotto: one Nevira");
  t = await read(nevHot().say());
  check(t.includes("lost something") || t.includes("names"), "grotto: her grotto line (" + t.split("\n")[0].slice(0, 60) + ")");
  await followCheck("grotto");
  await go("village", "grotto");
  check(here().length === 1, "village: one Nevira");

  // special rooms
  await go("hornedMountain", "greenHall");
  check(here().length === 1, "Horned Mountain: one Nevira");
  c = here()[0]; const wz = M.L.chars.find((q) => q.key === "wizard");
  check(Math.hypot(c.pos.x - wz.pos.x, c.pos.y - wz.pos.y) < 1.3, "Horned Mountain: she stands with the wizard on the ledge");
  t = await read(nevHot().say()); check(t.includes("belltower was rude"), "Horned Mountain: her line");
  await go("weddingWood", "village");
  check(here().length === 1, "wedding wood: one Nevira");
  const kn = M.L.chars.find((q) => q.key === "knight"); c = here()[0];
  check(Math.hypot(c.pos.x - kn.pos.x, c.pos.y - kn.pos.y) < 1.3, "wedding wood: she stands by the knight");
  Object.assign(f, { revealed: 1, bloomOpen: 1 });
  await go("mountaintop", "hornedMountain");
  await w(3500);
  check(here().length === 1, "mountaintop (battle): one Nevira");
  c = here()[0];
  check(c.pos.x < -3 && !c.follow, `mountaintop (battle): she keeps out of the way (x ${c.pos.x.toFixed(2)})`);
  t = await read(nevHot().say()); check(!t.includes("[choices") && t.includes("useful at a distance"), "mountaintop (battle): a battle line, no send-home choice");
  delete f.revealed; delete f.bloomOpen;

  // castle rooms: still one
  for (const id of ["castleWalls", "princessRoom", "rainCamp"]) {
    await go(id, "belltower");
    check(nevs().length === 1 && here().length === 1, id + ": exactly one Nevira");
  }

  // ---- 4. Sending her home ----
  await go("grotto", "grottoMouth");
  check(here().length === 1, "grotto again: she is with the dwarf");
  await talk("Go home");
  check(f.neviraAlong === false, "grotto: sent home, neviraAlong is cleared");
  check(await until(() => here().length === 0, 12000), "grotto: she walks off and is gone");
  await go("village", "grotto");
  check(here().length === 0, "village after sending her home: no Nevira");

  // ---- 5. Asking again at the tower ----
  await go("belltower", "fogMoor");
  check(nevs().length === 1, "belltower: one Nevira after being sent home");
  offered = await talk("Come with us");
  check(f.neviraAlong === true, "belltower: asked again, she is along");
  await go("fogMoor", "belltower");
  check(here().length === 1, "moors: she is back with the dwarf");

  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack; } })()
