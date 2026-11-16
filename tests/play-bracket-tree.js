// Plays the bracket tree (Chapter XIII, between the spring and the grotto mouth) from the top: real keys,
// a real Space hop and a real click on a shelf, the pale shelf folding under Sir Wendeline (and the way on
// shut until she's found a grey one), the hazelnut, a sneeze by the puffballs and then hops between bursts,
// the squirrel, the floor, out to the grotto mouth and back (dusk, the rope, the bonus), and up to the spring.
// Each step is its own argument, so cdp.py takes a screenshot after each. Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=bracketTree" tests/out/bt-$RANDOM \
//     "$(cat tests/play-bracket-tree.js)" "BT.step(2)" "BT.step(3)" "BT.step(4)" "BT.step(5)" "BT.step(6)" "BT.step(7)" "BT.step(8)"
(async () => {
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy && window.__game.L.id === "bracketTree"); i++) await w(100);
  const M = window.__game;
  const BT = window.BT = { log: [], fails: 0 };
  const log = BT.log;
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) BT.fails++; return ok; };
  const note = (s) => log.push(s + " | " + M.L.id + " | " + M.goal() + " | items: " + M.S.items.join(","));
  const drain = async (pick) => {
    for (let i = 0; i < 120 && M.talking(); i++) {
      const ch = [...document.querySelectorAll(".choice")];
      if (ch.length) (ch.find((c) => pick && c.textContent.includes(pick)) || ch[0]).click(); else M.advance();
      await w(50);
    }
  };
  const settle = async (pick) => { for (let i = 0; i < 30 && (M.busy || M.talking()); i++) { await drain(pick); await w(120); } await w(300); };
  const until = async (cond, ms, talk = true) => { for (let t = 0; t < ms; t += 100) { if (cond()) return true; if (talk && M.talking()) await drain(); await w(100); } return cond(); };
  const shown = (h) => !h.show || h.show();
  const hot = (name) => M.L.hots.find((o) => o.userData.hot.name === name && shown(o.userData.hot))?.userData.hot;
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const hold = async (k, ms) => { key("keydown", k); await w(ms); key("keyup", k); await w(100); };
  const T = () => M.L.tree, PL = () => T().PL, F = () => M.S.flags;
  const btn = (cls) => { const b = document.querySelector("." + cls); return b && !b.hidden ? b : null; };
  // Walk on (down the tree) with the key until he's at the edge of his shelf.
  const toEdge = async () => { key("keydown", "ArrowDown"); await until(() => PL().s >= T().SH[PL().k].b - 0.25 || PL().k === T().SQ_K && PL().s >= T().SQ_S - 0.7, 8000); key("keyup", "ArrowDown"); await w(150); };
  const landed = async (k, ms = 4000) => until(() => PL().k === k && !PL().air, ms);
  // Wait until the one behind has hopped onto shelf k (or further) and stopped.
  const crewOn = async (c, k, ms = 15000) => until(() => c.k >= k && !c.air && !c.sag, ms);
  const steps = {};

  // ---- 1. the top: keys, a Space hop, a click on a shelf ----
  steps[1] = async () => {
    const p = M.DEBUG_POINTS.find((c) => c.name === "Ch XIII: top of the bracket tree");
    if (!check(!!p, "checkpoint: top of the bracket tree")) return;
    M.debugJump(p.room, p.flags, p.items);
    await until(() => M.L.id === "bracketTree" && !M.busy, 15000); await w(600); await settle();
    M.setVoices(false);
    await w(800);
    note("start");
    check(M.DEBUG_POINTS.filter((c) => /bracket tree/.test(c.name)).length >= 5, "checkpoints: top, puffballs, squirrel, down, dusk");
    check(PL().k === 0 && PL().s < 1, "starts at the top, on the lip of the gorge");
    check(!!hot("Path back to the spring"), "the way back to the spring is there");
    check(!hot("The merchants' road"), "no road yet");
    // (a slow headless browser can take a moment to get going after the jump: hold each key until he moves)
    const holdTill = async (k, cond, ms = 4000) => { key("keydown", k); await until(cond, ms, false); key("keyup", k); await w(150); };
    const s0 = PL().s;
    await holdTill("ArrowDown", () => PL().s > s0 + 0.3); check(PL().s > s0 + 0.3, "ArrowDown goes on (" + s0.toFixed(2) + " to " + PL().s.toFixed(2) + ")");
    const s1 = PL().s; await holdTill("ArrowUp", () => PL().s < s1 - 0.2); check(PL().s < s1 - 0.2, "ArrowUp goes back");
    const s2 = PL().s; await holdTill("h", () => PL().s > s2 + 0.2); check(PL().s > s2 + 0.2, "h goes on");
    const s3 = PL().s; await holdTill("k", () => PL().s < s3 - 0.2); check(PL().s < s3 - 0.2, "k goes back");
    const s4 = PL().s; await holdTill("ArrowLeft", () => PL().s > s4 + 0.2); check(PL().s > s4 + 0.2, "ArrowLeft goes on");
    const s5 = PL().s; await holdTill("ArrowRight", () => PL().s < s5 - 0.2); check(PL().s < s5 - 0.2, "ArrowRight goes back");
    await toEdge();
    check(!!btn("bJump"), "at the edge, a Hop button shows");
    key("keydown", " "); key("keyup", " ");
    check(await landed(1), "Space hops down to the next shelf");
    check(PL().k === 1 && T().SH[1].ys[0] < T().SH[0].ys[0], "...which is lower down");
    // A real click on the next shelf down (the upper one of the first fork) from the edge.
    await toEdge();
    const cam = M.L.cams.find((c) => c.when()).c, cv = document.getElementById("c"), r = cv.getBoundingClientRect();
    // Aim at the middle of the lower, grey shelf of the first fork. (THREE itself is not a global: borrow a vector.)
    const mesh = T().SH[2].groups[1].children[0], q = M.L.player.root.position.clone();
    T().hold = true; await w(200);
    try { mesh.geometry.computeBoundingBox(); mesh.geometry.boundingBox.getCenter(q); mesh.localToWorld(q); q.project(cam); }
    finally { T().hold = false; }
    const hover = document.getElementById("hover");
    cv.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: r.left + (q.x + 1) / 2 * r.width, clientY: r.top + (1 - q.y) / 2 * r.height }));
    await w(100);
    const seen = hover.textContent;
    check(seen === "Old grey bracket" || seen === "Pale new bracket", "hovering a shelf names it: \"" + seen + "\"");
    cv.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.left + (q.x + 1) / 2 * r.width, clientY: r.top + (1 - q.y) / 2 * r.height }));
    await until(() => PL().air || PL().k === 2, 3000);
    check(PL().air || PL().k === 2, "a click on the next shelf hops onto it");
    await landed(2);
    // (back up to the fork's edge for the next step, to try the pale shelf)
    key("keydown", "ArrowUp"); await until(() => PL().k === 1 && !PL().air, 5000); key("keyup", "ArrowUp");
    await toEdge();
    note("at the first fork");
  };

  // ---- 2. the pale shelf: it holds him, but folds under Sir Wendeline ----
  steps[2] = async () => {
    check(!!btn("bHi") && !!btn("bLo"), "at a fork: buttons for the upper and the lower shelf");
    check(T().SH[2].kinds[0] === "soft" && T().SH[2].kinds[1] === "woody", "the first fork: pale above, grey below");
    btn("bHi").click();
    check(await landed(2), "he hops onto the pale shelf, and it holds him");
    check((PL().pick[2] ?? 0) === 0, "...the upper one");
    // Go on a little so the company follow.
    await toEdge();
    const kn = T().knight;
    await until(() => kn.sag || kn.refused, 20000);
    check(!!(kn.sag || kn.refused), "Sir Wendeline tries the pale shelf, and it folds under her");
    await until(() => F().sawSag, 6000); await settle();
    check(!!F().sawSag, "she grumbles about pudding");
    await until(() => kn.refused && !kn.air, 6000);
    check(kn.k === 1 && !!kn.refused, "she's back up on the shelf above, and won't try that one again");
    check(/grey/.test(M.goal()), "the goal says to find her grey shelves: " + M.goal());
    // He carries on alone to the end of the stretch: the way on is shut without her.
    for (const k of [3, 4, 5, 6, 7]) {
      await toEdge();
      if (T().isFork(k)) btn("bHi").click(); else key("keydown", " "), key("keyup", " ");
      await landed(k); await settle();
    }
    await toEdge();
    const before = T().counts.refusedGate;
    key("keydown", " "); key("keyup", " "); await w(300);
    check(T().counts.refusedGate > before && PL().k === T().NUT_K, "at the end of the stretch: can't go on without her");
    check(/stuck/.test(document.querySelector(".bToast").textContent), "the hint line says she's stuck: " + document.querySelector(".bToast").textContent);
    note("stuck");
  };

  // ---- 3. back up, and the grey way down ----
  steps[3] = async () => {
    key("keydown", "ArrowUp");
    await until(() => PL().k === 1 && !PL().air, 30000);
    key("keyup", "ArrowUp");
    check(PL().k === 1, "back up the tree to the first fork (scrambling up each shelf)");
    await toEdge();
    btn("bLo").click(); await landed(2);
    check(PL().pick[2] === 1 && T().SH[2].kinds[1] === "woody", "this time, the lower grey shelf");
    const kn = T().knight;
    // On down: the grey one at each fork.
    for (const k of [3, 4, 5, 6, 7]) {
      await toEdge();
      if (T().isFork(k)) { const pick = T().woodyPick(k); btn(pick ? "bLo" : "bHi").click(); }
      else { key("keydown", " "); key("keyup", " "); }
      await landed(k); await settle();
    }
    check(await crewOn(kn, T().NUT_K, 45000), "Sir Wendeline follows him down the grey shelves (grumbling)");
    await settle();
    check(!!F().grumble_2 || !!F().grumble_4 || !!F().grumble_6, "she grumbled on the way");
    // The hazelnut in the bark.
    const nut = hot("Something in the bark");
    check(!!nut, "something wedged in the bark");
    M.act(nut); await until(() => F().got_hazelnut, 8000); await settle();
    check(M.S.items.includes("hazelnut"), "took the hazelnut");
    await toEdge();
    key("keydown", " "); key("keyup", " ");
    check(await landed(T().PUFF0), "with her on the last shelf, the way on is open: hop down to the puffballs");
    await until(() => M.talking(), 2000); await settle();
    check(!!F().puffSeen && !!F().treeS1, "the puffballs are shown");
    note("puffballs");
  };

  // ---- 4. the puffballs: a sneeze, then hops between bursts ----
  steps[4] = async () => {
    await toEdge();
    const k0 = PL().k;
    // Hop just before a burst: he sneezes, and it blows him back up.
    await until(() => { const n = T().nextHitIn(); return n > 0.22 && n < 0.32; }, 15000, false);
    T().jump(0);
    await until(() => T().counts.sneezes > 0, 2000, false);
    check(T().counts.sneezes > 0, "hopping just before a burst: a sneeze");
    await until(() => !PL().air && PL().fall <= 0, 3000); await settle();
    check(PL().k <= k0, "...and he's blown back up the tree (shelf " + PL().k + ")");
    // Now properly: just after each burst.
    let hops = 0;
    for (let n = 0; n < 12 && PL().k < T().SQ_K; n++) {
      await toEdge();
      await until(() => T().nextHitIn() > 0.7 && T().safe(), 15000, false);
      const sn = T().counts.sneezes, k = PL().k;
      T().jump(0);
      await until(() => !PL().air, 3000, false); await settle();
      if (PL().k === k + 1 && T().counts.sneezes === sn) hops++;
    }
    check(PL().k === T().SQ_K, "hopped down past the puffballs, between bursts (" + hops + " clean hops)");
    check(T().puffs.length >= 10, "puffballs on the trunk: " + T().puffs.length);
    await until(() => F().squirrelAsked, 4000); await settle();
    check(!!F().squirrelAsked && !!F().treeS2, "the squirrel scolds the company");
    note("squirrel");
  };

  // ---- 5. the squirrel ----
  steps[5] = async () => {
    await toEdge();
    key("keydown", " "); key("keyup", " "); await w(300);
    check(PL().k === T().SQ_K && !PL().air, "the squirrel won't let him by");
    const sq = hot("Red squirrel");
    check(!!sq && !!sq.use.hazelnut, "the squirrel can be given the hazelnut");
    M.say(sq.use.hazelnut()); await settle();
    check(!!F().squirrelPaid && !M.S.items.includes("hazelnut"), "gave it back its own nut");
    await w(1500);
    await toEdge();
    key("keydown", " "); key("keyup", " ");
    check(await landed(T().LAST), "hop down to the floor of the gorge");
    await until(() => F().treeDown, 20000); await settle();
    check(!!F().treeDown, "everyone is down; the road");
    check(!!hot("The merchants' road"), "the way on along the road shows");
    note("down");
  };

  // ---- 6. out to the grotto mouth, and back at dusk ----
  steps[6] = async () => {
    M.act(hot("The merchants' road"));
    await until(() => M.L.id === "grottoMouth" && !M.busy, 20000); await w(500);
    check(M.L.id === "grottoMouth", "the road leads on to the grotto mouth");
    const first = (M.L.onEnter || [])[0];
    check(first && /foot of the tree/.test(first[1]), "the grotto mouth's first line follows on from the tree");
    await settle();
    check(window.__song.MUSIC.ch === 14 || window.__song.MUSIC.next === 14, "the Chapter XIV song starts at the grotto mouth");
    const back = hot("Path to the bracket tree");
    check(!!back && back.go === "bracketTree", "the way back is the bracket tree");
    M.act(back);
    await until(() => M.L.id === "bracketTree" && !M.busy, 20000); await w(800); await settle();
    check(!!F().back_bracketTree, "leaving marked the tree as done: dusk");
    check(PL().k === T().LAST, "coming back from the grotto, he's at the foot of the tree");
    check(hot("Sleeping squirrel") !== undefined, "the squirrel is asleep");
    const puff = hot("Glowing puffball");
    check(!!puff, "the puffballs glow");
    M.act(puff); await settle();
    check(!!F().pokedPuff, "the bonus: poking a glowing puffball");
    // Walk up a few shelves to look at the rope.
    key("keydown", "ArrowUp"); await until(() => PL().k <= T().NUT_K - 2, 30000); key("keyup", "ArrowUp"); await w(800);
    note("dusk");
  };

  // ---- 7. up to the spring (every hop by itself now), and down from the spring again ----
  steps[7] = async () => {
    const s0 = PL().s;
    M.act(hot("Path back to the spring"));
    await until(() => M.L.id === "akalea" && !M.busy, 60000);
    check(M.L.id === "akalea", "up the tree to the spring: easy with the rope (from s=" + s0.toFixed(1) + ")");
    await w(500); await settle();
    const on = hot("Path to the gorge");
    check(!!on && on.go === "bracketTree", "the spring's way on goes to the bracket tree");
    M.act(on);
    await until(() => M.L.id === "bracketTree" && !M.busy, 20000); await w(800); await settle();
    check(PL().k === 0, "from the spring he's at the top of the tree");
    key("keydown", "ArrowDown"); await until(() => PL().k >= 2, 8000); key("keyup", "ArrowDown");
    check(PL().k >= 2, "on the second visit the hops happen by themselves");
    note("back at the top");
  };

  steps[8] = async () => {
    log.push(BT.fails ? `RESULT: FAIL (${BT.fails})` : "RESULT: PASS");
  };

  BT.step = async (n) => {
    const start = log.length;
    try { await steps[n](); } catch (e) { log.push("ERROR in step " + n + ": " + e.stack); BT.fails++; }
    return log.slice(start).join("\n");
  };
  return BT.step(1);
})()
