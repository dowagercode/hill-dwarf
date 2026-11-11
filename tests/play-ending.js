// The kept dagger, the wet scarf on Poppy Hill, and the new ending: into the phenomenon, then waking at home.
// Run: python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/ending "$(cat tests/play-ending.js)"
(async () => { try {
  const w = (ms) => new Promise((r) => setTimeout(r, ms)), log = []; let fails = 0;
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await w(100);
  const M = window.__game; M.setVoices(false);
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const until = async (cond, ms) => { for (let t = 0; t < ms; t += 100) { if (cond()) return true; await w(100); } return cond(); };
  const card = () => { const c = document.getElementById("card"); if (c && !c.hidden) c.click(); };
  const arrive = async (room) => { for (let i = 0; i < 250 && (M.L.id !== room || M.busy); i++) { card(); await w(100); } return M.L.id === room; };
  const drain = async (pick) => { for (let i = 0; i < 120 && M.talking(); i++) {
    const ch = [...document.querySelectorAll(".choice")];
    if (ch.length) (ch.find((c) => c.textContent.includes(pick)) || ch[0]).click(); else M.advance();
    await w(50); } };
  const hot = (name) => M.L.hots.find((o) => o.userData.hot.name === name && (!o.userData.hot.show || o.userData.hot.show()))?.userData.hot;
  const jump = async (name) => { const p = M.DEBUG_POINTS.find((c) => c.name === name); if (!check(!!p, "checkpoint: " + name)) return; M.debugJump(p.room, p.flags, p.items); await arrive(p.room); await drain(); await w(300); };
  const text = (lines) => lines.filter(Array.isArray).map((l) => l[1]).join(" | ");
  const use = async (name, item, pick) => { const h = hot(name); if (!check(!!(h && h.use && h.use[item]), `${item} can be used on "${name}" in ${M.L.id}`)) return ""; const l = h.use[item](); M.say(l); await w(60); await drain(pick); await w(200); return text(l); };

  // ---- the dagger is kept ----
  await jump("Ch 1: have sharp knife");
  await use("Map above the hearth", "sharpKnife");
  check(M.S.flags.mapClean && M.S.items.includes("sharpKnife"), "the map is clean and the dagger is still in the drawer");
  check((await use("Old Moss", "sharpKnife")).includes("far table"), "Old Moss has something to say about it");
  await jump("Ch II: The Glass Road");
  check(M.S.items.includes("sharpKnife"), "a later checkpoint gets the dagger too");

  // ---- Poppy Hill: the wet scarf has to be on his nose ----
  await jump("Ch III: The Poppy Hill");
  check(!!hot("Path to the ice caves") && !hot("Path to the ice caves").go, "the way on is shut at first");
  M.L.poppy.drowse(0.995);
  check(await until(() => M.talking(), 8000), "with a bare nose he falls asleep in the poppies");
  await drain(); await w(200);
  check(M.L.poppy.drowse() < 0.5 && M.S.items.includes("scarf"), "Orrin wakes him, and hands over the scarf");
  await use("Brook", "scarf");
  check(M.S.flags.scarfOn && !M.S.items.includes("wetScarf"), "soaked in the brook, the scarf goes on his face, not in the drawer");
  await use("Sir Wendeline", "mallet"); await w(400);
  check(!!hot("Path to the ice caves").go, "scarf on and Wendeline awake: the way on is open");
  M.goLevel("caveMouth", "poppyHill"); await arrive("caveMouth"); await drain();
  check(!M.S.flags.scarfOn && M.S.items.includes("wetScarf"), "leaving the hill, the scarf comes off into the drawer");
  M.goLevel("poppyHill", "caveMouth"); await arrive("poppyHill"); await drain();
  check(!hot("Path to the ice caves").go && /scarf/i.test(M.goal()), "back on the hill with a bare nose: the way is shut and the goal says why");
  M.S.sel = "wetScarf"; await w(250);
  const self = hot("The dwarf"); M.S.sel = null;
  if (check(!!self, "holding the scarf, the dwarf himself can be clicked")) { M.say(self.use.wetScarf()); await drain(); await w(300); }
  check(M.S.flags.scarfOn && !!hot("Path to the ice caves").go, "scarf back on: the way is open again");

  // ---- the dagger's uses that do something ----
  await jump("Ch IX: at the tower door, unlocked");
  const rope = hot("Rope");
  if (check(!!(rope && rope.use && rope.use.sharpKnife), "the rope on the walls takes the dagger")) {
    const l = rope.use.sharpKnife();
    check(text(l).includes("tavern dagger") && !text(l).includes("She pulls a pin") && l.some((x) => typeof x === "function"), "the dwarf cuts it himself, and the brazier still goes out");
  }
  await jump("Ch XI: lost twice (Orrin's hint)");
  if (hot("Dead tree")) { await use("Dead tree", "sharpKnife"); check(M.S.items.includes("pipe"), "he whittles a pipe from the dead tree"); }
  else log.push("  (no dead tree at this checkpoint)");

  // ---- the ending ----
  await jump("Ch XVIII: Orrin defeated");
  M.act(hot("Bloominglightmatter")); await w(100); await drain();
  check(await arrive("bloomInside"), "the dwarf steps into the Eye");
  check(await until(() => M.talking(), 8000), "the story inside begins by itself");
  check(M.L.noMap === true && !M.L.player.root.visible, "inside: a cutscene (no map, the walking dwarf hidden)");
  await drain();
  check(await arrive("mushHome"), "the light goes white and he wakes in the toadstool house");
  check(await until(() => M.talking(), 8000), "Sir Wendeline wakes him");
  const first = document.getElementById("boxText").textContent; await w(400);
  await drain(); await w(400);
  const f = M.S.flags;
  check(f.tripped === 1 && f.homeOwned && f.roadsOpen && !f.dozing, "flags: been inside once, the house is his, the roads are open (" + first.slice(0, 20) + ")");
  check(!document.getElementById("credits").hidden, "the credits roll");
  document.getElementById("creditsClose").click();
  check(document.getElementById("c").style.filter === "", "the picture's colours are back to normal");
  // every road open, and a way home
  document.getElementById("mapBtn").click(); await w(400);
  check(document.querySelectorAll("#mapMarks .mk").length === 18, "the map shows all eighteen places");
  check(document.getElementById("mapHome").hidden, "no Home button while at home");
  document.querySelector('#mapMarks .mk[data-ch="4"]').click(); await w(300);
  const pick = document.querySelector('#mapRooms button[data-room="iceCave"]'); if (pick) pick.click();
  check(await arrive(pick ? "iceCave" : "caveMouth"), "travelled to the ice caves by map");
  await drain(); await w(300);
  document.getElementById("mapBtn").click(); await w(400);
  check(!document.getElementById("mapHome").hidden, "away from home, the map has a Home button");
  document.getElementById("mapHome").click();
  check(await arrive("mushHome"), "Home button: back in the toadstool house");
  await drain(); await w(300);
  // the pipe goes back in
  const chair = hot("Armchair and pipe");
  if (check(!!chair, "the armchair and pipe are by the hearth")) {
    M.act(chair); await w(100); await drain("Light the pipe");
    check(await arrive("bloomInside"), "lighting the pipe goes back inside");
    await until(() => M.talking(), 8000); await drain();
    check(await arrive("mushHome"), "and he wakes at home again");
    await until(() => M.talking(), 8000); await drain(); await w(300);
    check(M.S.flags.tripped === 2 && document.getElementById("credits").hidden, "second time: no credits again");
  }
  // the dagger in his own table
  await use("Table", "sharpKnife");
  check(M.S.flags.daggerInTable && !M.S.items.includes("sharpKnife") && !!hot("Dagger in the table"), "the dagger stands in his own table");
  M.act(hot("Dagger in the table")); await w(100); await drain(); await w(200);
  check(!M.S.flags.daggerInTable && M.S.items.includes("sharpKnife"), "and comes out again");
  log.push("RESULT: " + (fails ? "FAIL (" + fails + ")" : "PASS"));
  return log.join("\n");
} catch (e) { return "ERROR " + e.stack; } })()
