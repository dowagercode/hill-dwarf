// Plays the toadstool house (game/200-mushroom-home.js): to let before the end, the dwarf's after it;
// then the garden (plant, water, grow, pick, the runaway turnip), the frog's cart (sell, buy seed, tools,
// furnishings), the house (choosing things, the bed, Sir Wendeline's errands) and the Balefire Wireless.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/home "$(cat tests/play-home.js)"
(async () => { const log = []; try {
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms));
  let fails = 0;
  M.setVoices(false);
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const said = [];
  const drain = async (pick) => {
    for (let i = 0; i < 200 && M.talking(); i++) {
      const t = document.getElementById("boxText").textContent; if (t && said[said.length - 1] !== t) said.push(t);
      const ch = [...document.querySelectorAll(".choice")];
      if (ch.length) (ch.find((c) => pick && c.textContent.includes(pick)) || ch[ch.length - 1]).click(); else M.advance();
      await w(40);
    }
  };
  const settle = async (pick) => { for (let i = 0; i < 40 && (M.busy || M.talking()); i++) { await drain(pick); await w(100); } await w(200); };
  const until = async (cond, ms) => { for (let t = 0; t < ms; t += 100) { if (cond()) return true; await w(100); } return cond(); };
  const shown = (h) => !h.show || h.show();
  const hot = (name) => M.L.hots.find((o) => o.userData.hot.name.startsWith(name) && shown(o.userData.hot))?.userData.hot;
  const use = async (name, pick) => {
    const h = hot(name);
    if (!check(!!h, `"${name}" is in ${M.L.id}`)) return;
    M.act(h); await until(() => M.talking() || M.busy, 5000); await settle(pick);   // (he walks over first)
  };
  // Picks one choice after another by its text, then lets the rest play out.
  const menu = async (name, ...picks) => {
    const h = hot(name); if (!check(!!h, `"${name}" is in ${M.L.id}`)) return;
    M.act(h); await until(() => M.talking(), 5000);
    for (const p of picks) {
      for (let i = 0; i < 200 && M.talking() && !document.querySelector(".choice"); i++) { M.advance(); await w(40); }
      const b = [...document.querySelectorAll(".choice")].find((c) => c.textContent.includes(p));
      if (!check(!!b, `choice "${p}" is offered at "${name}"`)) break;
      b.click(); await w(80);
    }
    await settle();
  };
  const jump = async (name) => {
    const cp = M.DEBUG_POINTS.find((c) => c.name === name);
    if (!check(!!cp, "checkpoint: " + name)) return;
    M.debugJump(cp.room, cp.flags, cp.items);
    await until(() => M.L.id === cp.room && !M.busy, 15000); await settle(); await w(300);
  };
  const H = () => M.S.flags.home;
  const song = window.__song.MUSIC;

  // ---- before the end: to let ----
  await jump("Ch XVI: back in the cleared wood");
  check(!!hot("Toadstool house"), "the toadstool house stands in the cleared wood");
  await use("Toadstool house");
  check(!M.S.flags.homeOwned && M.L.id === "weddingWood" && !!M.S.flags.sawToLet, "it is to let, and locked");
  check(said.some((t) => /NO WIZARDS/.test(t)), "the sign says no wizards");
  check(!hot("Your toadstool house") && !M.L.hots.some((o) => o.userData.hot.go === "mushGarden" && shown(o.userData.hot)), "during the story there's no way to the house: it's only seen far off");

  // ---- after the end: the door opens ----
  await jump("Home: the door opens (after the end)");
  check(!M.L.chars.some((c) => c.key === "wizard" && c.root.visible), "Orrin is no longer waiting in the wood");
  await use("Toadstool house");
  await until(() => M.L.id === "mushGarden" && !M.busy, 8000); await settle();
  check(M.L.id === "mushGarden" && !!M.S.flags.homeGiven && !M.S.flags.homeOwned, "the Green King's note: he walks off up the path to the house");
  { // the walk up: thick fog at the way in, lifting as he nears the house
    const near = () => { const p = M.L.player.pos; return Math.hypot(p.x + 4.8, p.y - 0.65); };
    await w(400); const far = M.L.fog[2];
    check(far < 14 && near() > 3, "at the way in the fog is thick (fog ends at " + far.toFixed(1) + ")");
    M.L.player.target = M.L.player.pos.clone().set(-4.8, 1.0); await until(() => !M.L.player.target, 8000); await w(400);
    check(M.L.fog[2] > 40, "by the door it has lifted (fog ends at " + M.L.fog[2].toFixed(1) + ")");
    check(/try the door/.test(M.goal()), "the goal says to try the door: " + M.goal());
  }
  await use("Front door");
  await until(() => M.L.id === "mushHome" && !M.busy, 8000); await settle();
  check(M.L.id === "mushHome" && !!M.S.flags.homeOwned, "the snail knocker clicks, the door opens: the house is his, and he walks in");
  check(/Day 1 at the toadstool house/.test(M.goal()), "the goal line shows the day, acorns and basket: " + M.goal());
  check(M.DEBUG_POINTS.filter((c) => /^Home:/.test(c.name)).length >= 5, "checkpoints for the house");

  // ---- the garden: plant, water three times, pick ----
  await use("Back door to the garden");
  await until(() => M.L.id === "mushGarden" && !M.busy, 8000); await settle();
  check(M.L.id === "mushGarden", "out of the back door into the garden");
  check(said.some((t) => /Eight beds of dark earth/.test(t)), "now the garden tells its own story (the frog and his cart)");
  check(Math.hypot(M.L.player.pos.x - 1.33, M.L.player.pos.y + 2.53) < 0.6, "he comes out by the back door, beside the beds");
  const G = () => M.L.garden;
  check([0, 1, 2, 3, 4, 5, 6, 7].every((i) => G().stateOf(i) === "empty"), "eight empty beds");
  check(/Empty bed: plant turnips/.test(M.L.hots.find((o) => /bed/.test(o.userData.hot.name)).userData.hot.name), "a bed's label says what a click will do");
  for (let i = 0; i < 5; i++) { G().plotAct(i); await settle(); }
  check(G().stateOf(0) === "thirsty" && H().plots[0].c === "turnip", "planted turnips: thirsty");
  const grow = async () => { for (let k = 0; k < 3; k++) { for (let i = 0; i < 8; i++) if (G().stateOf(i) === "thirsty") G().plotAct(i); await w(100); window.__homeGrow(60); await w(200); } };
  G().plotAct(0); check(G().stateOf(0) === "growing", "watered: growing");
  await grow();
  check(G().stateOf(0) === "ripe" && G().stateOf(4) === "ripe", "three drinks later: ripe");
  for (let i = 0; i < 5; i++) { G().plotAct(i); await settle(); }
  check(H().crops.turnip === 4 && H().picked === 5, "picked five: four in the basket, and the fifth ran away (" + H().crops.turnip + ")");
  check(said.some((t) => /has legs/.test(t)), "the runaway turnip is told");

  // ---- the frog's cart ----
  await menu("The frog's cart", "Sell the harvest");
  check(H().acorns === 8 && !H().crops.turnip, "sold four turnips for 8 acorns");
  { // his purse shows on the talk window while he is at the cart, and goes down as he buys
    const purse = document.getElementById("homePurse");
    M.act(hot("The frog's cart")); await until(() => !!document.querySelector(".choice"), 5000); await w(200);
    check(!purse.hidden && /\b8 acorns/.test(purse.textContent), "at the cart the purse shows 8 acorns: " + purse.textContent);
    [...document.querySelectorAll(".choice")].find((c) => c.textContent.includes("Seeds and tools")).click(); await w(200);
    [...document.querySelectorAll(".choice")].find((c) => c.textContent.includes("Poppies seed")).click(); await w(300);
    check(!purse.hidden && /\b2 acorns/.test(purse.textContent), "after buying poppy seed for 6 it shows 2 acorns: " + purse.textContent);
    await settle(); await w(700);
    check(purse.hidden, "the purse is put away when the talk is over");
  }
  check(H().seeds.poppy === 1 && H().acorns === 2 && H().seed === "poppy", "bought poppy seed for 6");
  await menu("The frog's cart", "Seeds and tools", "Pumpkins seed");
  check(!H().seeds.pumpkin && H().acorns === 2, "not enough acorns for pumpkin seed: no sale");
  H().acorns = 200;
  await menu("The frog's cart", "Seeds and tools", "Seed drill");
  await menu("The frog's cart", "Seeds and tools", "watering can");
  await menu("The frog's cart", "Seeds and tools", "Wheelbarrow");
  check(H().tools.drill && H().tools.can && H().tools.barrow && H().acorns === 125, "bought the three tools");
  { // with two kinds of seed, an empty bed asks which to plant
    const bedHot = () => M.L.hots.find((o) => /bed/.test(o.userData.hot.name)).userData.hot;
    check(/choose what to plant/.test(bedHot().name), "with two seeds the bed's label says choose: " + bedHot().name);
    const pick = async (p) => {
      G().plotAct(0); await until(() => !!document.querySelector(".choice"), 5000); await w(150);
      const opts = [...document.querySelectorAll(".choice")].map((c) => c.textContent);
      const b = [...document.querySelectorAll(".choice")].find((c) => c.textContent.includes(p));
      check(!!b, `the bed offers "${p}" (${opts.join(" / ")})`); b && b.click(); await settle();
      return opts;
    };
    const opts = await pick("Leave it empty");
    check(/Poppies/.test(opts[0]) && opts.some((o) => /Turnips/.test(o)), "poppies (bought last) first, turnips too: " + opts.join(" / "));
    check(G().stateOf(0) === "empty", "leave it empty: nothing planted");
    await pick("Turnips");
  }
  check([0, 1, 2, 3, 4, 5, 6, 7].every((i) => G().stateOf(i) === "thirsty" && H().plots[i].c === "turnip") && H().seed === "turnip", "chose turnips: the seed drill plants every empty bed with them");
  H().plots = H().plots.map(() => null);
  G().plotAct(0, "poppy"); await settle();
  check([0, 1, 2, 3, 4, 5, 6, 7].every((i) => G().stateOf(i) === "thirsty" && H().plots[i].c === "poppy"), "the seed drill plants every empty bed (poppies)");
  G().plotAct(3);
  check([0, 1, 2, 3, 4, 5, 6, 7].every((i) => G().stateOf(i) === "growing"), "the long can waters every bed");
  await grow();
  G().plotAct(6); await settle();
  check(H().crops.poppy === 8 && H().plots.every((p) => !p), "the barrow brings in every ripe bed (8 poppies)");
  await menu("Seed box", "Turnips");
  check(H().seed === "turnip", "the seed box changes what gets planted");
  await menu("The frog's cart", "Things for the house", "Moss-green rug");
  check(H().own.rug_moss === 1 && H().set.rug === "moss" && H().acorns === 120, "bought a rug: it goes straight down");
  await menu("The frog's cart", "Things for the house", "More", "Patchwork quilt");
  check(H().own.quilt_patch === 1, "the second page of furnishings works");

  // ---- indoors ----
  await use("Back door of the house");
  await until(() => M.L.id === "mushHome" && !M.busy, 8000); await settle();
  await menu("Rug chest", "Bare boards");
  check(H().set.rug === "none", "the rug chest swaps the rug for bare boards");
  await menu("Rug chest", "Moss-green rug");
  check(H().set.rug === "moss", "and back again");
  await use("Mantel");
  check(H().set.mantel === "hat" || H().set.mantel === "bare", "Orrin's hat is on the mantel");
  // Sir Wendeline's errands: first turnips (none in the basket), so she asks; poppies come second.
  await use("Sir Wendeline");
  check(H().order === 0 && H().asked === 0, "Sir Wendeline asks for three turnips");
  H().crops.turnip = 3;
  await use("Sir Wendeline");
  check(H().order === 1 && H().acorns === 111 + 8 && !H().crops.turnip, "three turnips handed over: 8 acorns, next errand");
  await use("Sir Wendeline"); await use("Sir Wendeline");
  check(H().order === 2 && H().crops.poppy === 6, "two poppies for her helmet");
  // The bed.
  const day = H().day;
  H().plots[0] = { c: "turnip", s: 1, wet: true, t: 0 };
  await menu("Bed", "Sleep till morning");
  await until(() => H().day === day + 1 && !M.busy, 6000); await settle();
  check(H().day === day + 1 && H().plots[0].s === 2, "slept till morning: a new day, and the watered bed came on a stage");
  await menu("Bed", "Change the quilt", "Patchwork");
  check(H().set.quilt === "patch", "the quilt can be changed at the bed");

  // ---- the Balefire Wireless ----
  await menu("Balefire Wireless", "Request a song", "Poppies on the Hill");
  check(H().radio.on && H().radio.n === 3, "requested Poppies on the Hill");
  check(await until(() => song.ch === 3 && !song.next, 6000), "the wireless plays song 3 (now " + song.ch + ")");
  check(said.some((t) => /Do not listen lying down/.test(t)), "Wulfric introduces it");
  await menu("Balefire Wireless", "Request a song", "More songs", "More songs", "Bloominglightmatter");
  check(H().radio.n === 18, "the third page of songs: song 18");
  await until(() => song.ch === 18 && !song.next, 6000);
  // The song comes round: Wulfric links, reads an advert now and then, and plays another.
  const before = said.length; let ads = 0;
  for (let k = 0; k < 4; k++) {
    const was = H().radio.n;
    await until(() => song.ch === was && !song.next, 6000);
    window.__radioDue(); await until(() => M.talking(), 3000); await settle();
    check(H().radio.n !== was, "after the song, Wulfric plays a different one (" + was + " then " + H().radio.n + ")");
  }
  ads = said.slice(before).filter((t) => /Gerald|Thistlebone|Bog Brothers|Ice Elf Mirrors|Raccoon Brothers|Hobb|Mattresses|Guided tours|Mossy Tavern\./.test(t)).length;
  check(ads >= 2, "adverts play between songs (" + ads + " lines)");
  await menu("Balefire Wireless", "Turn it off");
  check(!H().radio.on, "the wireless turns off");
  check(await until(() => (song.next || song.ch) === 16, 3000), "and the wood's own song comes back");

  // ---- furnished: the housewarming ----
  await jump("Home: nearly furnished");
  check(!H().party && H().own.lantern_glow !== 1, "one thing still to buy");
  H().own.lantern_glow = 1;
  await use("Sir Wendeline");
  check(!!H().party && said.some((t) => /only have one stool/.test(t)), "everything bought: the housewarming");
  check(M.DEBUG_POINTS.find((c) => c.name === "Home: nearly furnished").flags.home.own.lantern_glow !== 1, "playing never changes a checkpoint");

  // ---- stepping outside: no title card, back in the wood ----
  await menu("Balefire Wireless", "Turn it off");
  M.act(hot("Front door"));
  check(await until(() => M.L.id === "mushGarden" && !M.busy, 8000), "the front door leads out in front of the house");
  await settle();
  check(Math.hypot(M.L.player.pos.x + 4.8, M.L.player.pos.y - 0.95) < 0.6, "he comes out by the front door");
  M.act(hot("Path to the Tangled Wood"));
  check(await until(() => M.L.id === "weddingWood" && !M.busy, 8000), "the path leads back to the wood");
  check(document.getElementById("card").hidden !== false, "no title card for stepping outside");
  check(!!hot("Your toadstool house"), "and the house is there to walk back into");

  log.push("RESULT: " + (fails ? "FAIL (" + fails + ")" : "PASS"));
} catch (e) { log.push("ERROR " + e.stack); } return log.join("\n"); })()
