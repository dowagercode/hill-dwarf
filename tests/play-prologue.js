// Plays the prologue (the stormy wood, before Chapter I) from the first frame: the opening narration,
// the dwarf's close-up, the walk in from the trees, the goal line, the tavern door; then through the door
// into the tavern, where the Chapter I card and song must start. Also checks that the scene can't be
// disturbed (arrow keys, action key, View map) while it plays, and that the dwarf is not left in a solid.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=stormWood" tests/out/prologue-$RANDOM "$(cat tests/play-prologue.js)"
(async () => { const log = []; try {
  for (let i = 0; i < 100 && !(window.__game && window.__game.L); i++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, MUSIC = window.__song.MUSIC, w = (ms) => new Promise((r) => setTimeout(r, ms));
  let fails = 0;
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const until = async (cond, ms) => { for (let t = 0; t < ms; t += 100) { if (cond()) return true; await w(100); } return cond(); };
  const shown = (h) => !h.show || h.show();
  const hot = (name) => M.L.hots.find((o) => o.userData.hot.name === name && shown(o.userData.hot))?.userData.hot;
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  M.setVoices(false);
  for (const k in M.S.flags) delete M.S.flags[k];   // a fresh save
  M.S.items.length = 0;
  const P = () => M.L.player.pos;

  check(M.L.id === "stormWood", "the game opens in the stormy wood (room " + M.L.id + ")");
  check(M.goal() === "Get out of the rain.", "goal line: " + M.goal());
  check(!hot("Tavern door"), "the tavern door can't be used yet");

  // The scene's narration. Click Next when it is on screen; poke the arrow keys and the action key meanwhile.
  const said = [];
  let peekSeen = false, keyMoved = false;
  const t0 = Date.now();
  while (!M.S.flags.woodDone && Date.now() - t0 < 90000) {
    if (!document.querySelector("#peek").hidden) {   // the dwarf's close-up: look, then click it shut
      peekSeen = peekSeen || (document.querySelector("#peekImg").naturalWidth > 0 && document.querySelector("#peekCap").textContent === "The Hill Dwarf");
      await w(600); document.querySelector("#peek").click(); await w(300);
    } else if (M.talking()) {
      const txt = document.body.innerText;
      if (txt.includes("halls of stone") && !said.includes("N1")) said.push("N1");
      if (txt.includes("letter sealed with green wax") && !said.includes("N2")) said.push("N2");
      if (txt.includes("roof of good thick moss") && !said.includes("end")) said.push("end");
      M.advance(); await w(250);
    } else {
      // arrow keys while the scene plays must not move the dwarf by themselves
      if (M.L.player.root.visible && M.L.player.target && !keyMoved) {   // while the scripted walk is under way
        key("keydown", "ArrowLeft"); await w(100);
        const tg = M.L.player.target, scripted = !!tg && [[-2.5, -0.9], [-0.05, -2.9]].some(([x, z]) => Math.hypot(tg.x - x, tg.y - z) < 0.01);
        check(scripted, "arrow keys do not take over the scripted walk (walk target " + (tg ? tg.x.toFixed(2) + "," + tg.y.toFixed(2) : "none") + ")");
        key("keyup", "ArrowLeft"); keyMoved = true;
      }
      await w(150);
    }
  }
  check(!!M.S.flags.woodDone, "the scene finished by itself (flag woodDone)");
  check(said.includes("N1"), "opening narration: 'halls of stone' was said");
  check(peekSeen, "the Hill Dwarf close-up was shown");
  check(said.includes("N2"), "opening narration: 'letter sealed with green wax' was said");
  check(said.includes("end"), "the dwarf's line at the door was said");
  await until(() => !M.talking(), 5000); await w(1500);   // let the walk end
  check(M.L.player.root.visible, "the dwarf is on screen");
  const solidHit = M.hitsSolid(M.activeSolids(M.L), P().x, P().y);
  check(!solidHit, "the dwarf is not standing inside a solid (at " + P().x.toFixed(2) + "," + P().y.toFixed(2) + ")");
  check(!!hot("Tavern door"), "the tavern door is now clickable");
  check(!!hot("Sign") && !!hot("Window") && !!hot("Moon"), "sign, window and moon can be looked at");
  check(!M.L.noMap(), "the map/action key are allowed again once the scene is done");
  log.push("  goal now: " + M.goal());

  check(MUSIC.ch === "intro" && /intro\.mp3$/.test(MUSIC.el.src), "the prologue plays its own music (" + MUSIC.ch + ", " + MUSIC.el.src.split("/").pop() + ")");
  check(MUSIC.el.paused === false && MUSIC.el.volume > 0, "the intro music is sounding (volume " + MUSIC.el.volume.toFixed(3) + ")");

  // A look at the sign, to see the room is alive after the scene.
  M.act(hot("Sign")); await w(300);
  for (let i = 0; i < 30 && M.talking(); i++) { M.advance(); await w(100); }

  // The way in. The Chapter I card and song must start, and the tavern open.
  M.act(hot("Tavern door"));
  const sawCard = await until(() => !document.querySelector("#card").hidden, 8000);
  check(sawCard, "the Chapter I card appears at the tavern door");
  check(/CHAPTER I$/.test(document.querySelector("#card .num").textContent.trim()), "card says: " + document.querySelector("#card .num").textContent);
  check((MUSIC.next || MUSIC.ch) === 1, "Chapter I song selected (the intro music fades out first)");
  await until(() => M.L.id === "tavern" && !M.busy, 15000);
  check(MUSIC.ch === 1 && /01\.mp3$/.test(MUSIC.el.src), "song file: " + MUSIC.el.src.split("/").pop());
  check(M.L.id === "tavern", "arrived in the tavern (room " + M.L.id + ")");
  for (let i = 0; i < 80 && M.talking(); i++) { M.advance(); await w(100); }
  check(MUSIC.el.paused === false, "the song is playing");
  const at = P();
  check(Math.hypot(at.x - -3.6, at.y - -1.2) < 0.6, "the dwarf comes in at the tavern door side (" + at.x.toFixed(2) + "," + at.y.toFixed(2) + ")");
  check(M.goal() === "Find whoever sent the letter.", "Chapter I goal: " + M.goal());
  check(!!M.S.flags.woodDone && !M.S.flags.back_stormWood, "prologue flag kept, nothing else disturbed");
  // The intro must not repeat inside the tavern.
  check(!M.talking(), "no leftover intro lines in the tavern");

  log.push(fails ? "RESULT: FAIL (" + fails + ")" : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack; } })()
