// Map journey: between chapters the View map comes up by itself and the dwarf walks the road, then the title card.
// Run: python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/mj "$(cat tests/map-journey.js)"
// The step ends in the middle of a first-time journey (II -> III) so the screenshot shows the road drawing itself.
(async () => { try {
  const M = window.__game, VM = window.viewMap, w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  const ok = (c, m) => log.push((c ? "ok   " : "FAIL ") + m);
  M.setVoices(false);
  window.addEventListener("error", (e) => log.push("PAGE ERROR " + e.message + " " + (e.error && e.error.stack || "").slice(0, 300)));
  const key = (k) => window.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }));
  const $ = (id) => document.getElementById(id);
  const settle = async (room) => {   // room: wait until the dwarf is really in it (the load has a gap where busy is false)
    for (let i = 0; i < 100; i++) {
      if (!$("card").hidden) $("card").click();
      else if (M.talking()) M.advance();
      else if (!M.busy && !VM.playing && (!room || M.L.id === room)) break;
      await w(100);
    }
    await w(150);
  };
  const seen = (...ids) => { M.S.flags.seen = {}; ids.forEach((i) => (M.S.flags.seen[i] = { k: "", n: 0 })); };
  // Wrap showJourney's done callback count by calling the journey directly with a counter.
  const run = (from, to) => { let n = 0; VM.journey(from, to, () => n++); return () => n; };
  for (let i = 0; i < 60 && !(M.L && M.L.player); i++) await w(250);
  await w(800); await settle();
  M.S.items.length = 0; for (const k in M.S.flags) delete M.S.flags[k];
  await w(100);
  const vis = () => !$("mapView").hidden;

  // 1. without the map: straight to the card, no overlay
  seen("tavern");
  M.goLevel("glassHall", "tavern"); await w(150);
  ok(!VM.playing && !vis(), "no map: no journey");
  ok(!$("card").hidden || M.busy, "no map: the title card / travel starts straight away");
  await settle("glassHall");
  ok(M.L.id === "glassHall", "no map: arrived in glassHall");
  let c = run(1, 2); ok(c() === 1 && !VM.playing, "no map: showJourney calls done at once, exactly once");

  // 2. first arrival with the map: plays, ends in the title card, then the room
  M.S.flags.got_map = 1; seen("tavern", "glassHall");
  const t0 = performance.now();
  M.goLevel("poppyHill", "glassHall"); await w(300);
  ok(VM.playing && vis() && M.busy, "first arrival: journey is playing, map up, game busy");
  ok($("card").hidden, "first arrival: no title card yet");
  ok(document.querySelectorAll("#mapView .dot.jd").length > 3 && !!document.querySelector("#mapView .you"), "first arrival: road dots and the dwarf are there");
  const shown = () => [...document.querySelectorAll("#mapView .dot.jd")].filter((d) => d.style.visibility !== "hidden").length;
  const s1 = shown(); await w(500); ok(shown() > s1, "first arrival: the road keeps drawing in (" + s1 + " -> " + shown() + ")");
  ok(!document.querySelector('#mapView .mk[data-ch="3"]'), "first arrival: chapter III marker not there yet");
  ok(window.viewMap.painted().reached === 2 && !window.viewMap.painted().drawn.includes(3), "first arrival: road inked only to II, III's landmark not drawn yet");
  // non-interactive
  const mk1 = document.querySelector('#mapView .mk[data-ch="1"]'); mk1 && mk1.click();
  ok(VM.playing || !$("card").hidden, "marker click does not travel");
  ok(M.L.id === "glassHall" || !VM.playing, "still in glassHall while playing");
  key("m"); key("ArrowLeft"); await w(50);
  ok(VM.playing, "M and arrows do nothing but stay swallowed");
  ok(getComputedStyle($("mapClose")).display === "none" && getComputedStyle($("mapView").querySelector(".mk")).pointerEvents === "none", "Close button hidden, markers inert");
  const tj = performance.now(); while (VM.playing && performance.now() - tj < 6000) await w(30);
  ok(!VM.playing, "journey ends by itself");
  ok(window.viewMap.painted().drawn.includes(3) && window.viewMap.painted().reached === 3, "arrival: III's landmark and the road to it are drawn");
  const took = performance.now() - t0; ok(took > 1800 && took < 3500, "first-time journey takes about 2-3 s (" + Math.round(took) + " ms)");
  await w(300);
  ok(!$("card").hidden, "ends in the title card");
  await settle("poppyHill");
  ok(M.L.id === "poppyHill" && !vis(), "arrived in poppyHill, overlay closed");

  // 3. skip by click, and by Enter
  seen("tavern", "glassHall", "poppyHill");
  M.goLevel("hutWood", "poppyHill"); await w(300); // chapter V, but IV never visited: road runs through IV
  ok(VM.playing, "skip test: journey playing");
  const dotsPath = document.querySelectorAll("#mapView .dot.jd").length;
  const nearIV = [...document.querySelectorAll("#mapView .dot.jd")].some((d) => Math.hypot(parseFloat(d.style.left) - VM.pos[4][0], parseFloat(d.style.top) - VM.pos[4][1]) < 1.2);
  // every dot lies on the road polyline, and the dots run from place III to place V without cutting corners
  const onRoad = (x, y) => VM.road.some((p, i) => { if (!i) return false; const q = VM.road[i - 1], dx = p[0] - q[0], dy = p[1] - q[1], t = Math.max(0, Math.min(1, ((x - q[0]) * dx + (y - q[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(q[0] + dx * t - x, q[1] + dy * t - y) < 0.05; });
  const jd = [...document.querySelectorAll("#mapView .dot.jd")].map((d) => [parseFloat(d.style.left), parseFloat(d.style.top)]);
  ok(jd.length > 5 && jd.every(([x, y]) => onRoad(x, y)), "journey dots all lie on the road polyline (" + jd.length + " dots)");
  ok(Math.hypot(jd[0][0] - VM.pos[3][0], jd[0][1] - VM.pos[3][1]) < 0.1 && Math.hypot(jd[jd.length - 1][0] - VM.pos[5][0], jd[jd.length - 1][1] - VM.pos[5][1]) < 0.1, "dots run from place III to place V");
  ok(jd.some(([x, y]) => Math.hypot(x - VM.pos[3][0], y - VM.pos[3][1]) > 3) && Math.max(...jd.map(([x, y], i) => i ? Math.hypot(x - jd[i - 1][0], y - jd[i - 1][1]) : 0)) < 3.2, "dots are evenly spaced along the road, not jumping");
  ok(nearIV, "non-adjacent trip (III to V) follows the road through chapter IV's place (" + dotsPath + " dots)");
  $("mapView").click(); await w(150);
  ok(!VM.playing && !vis(), "click skips the journey");
  ok(!$("card").hidden, "after the skip the title card plays");
  await settle("hutWood"); ok(M.L.id === "hutWood", "arrived in hutWood after a skipped journey (is " + M.L.id + ", busy " + M.busy + ", card hidden " + $("card").hidden + ")");
  seen("tavern", "glassHall", "poppyHill", "hutWood");
  M.goLevel("tavern", "hutWood"); await w(300);
  ok(VM.playing, "return: journey playing");
  key("Enter"); await w(150);
  ok(!VM.playing && !$("card").hidden, "Enter skips straight to the card");
  await settle("tavern");
  M.goLevel("hutWood", "tavern"); await w(300);
  ok(VM.playing, "journey playing again"); key("Escape"); await w(100); ok(!VM.playing, "Escape skips");
  await settle("hutWood");

  // 4. returning to a visited chapter: road already there, quicker, nothing new drawn
  seen("tavern", "glassHall", "poppyHill", "hutWood");
  M.goLevel("glassHall", "hutWood"); await w(200);
  ok(VM.playing && shown() === document.querySelectorAll("#mapView .dot.jd").length, "return: the whole road is already there");
  ok(!!document.querySelector('#mapView .mk[data-ch="2"]') && !document.querySelector('#mapView .mk.pop'), "return: marker II already exists, nothing pops in");
  const t1 = performance.now(); while (VM.playing && performance.now() - t1 < 3000) await w(50);
  const dur = performance.now() - t1 + 200; ok(dur < 1600, "return journey is quick (~" + Math.round(dur) + " ms)");
  await settle("glassHall"); ok(M.L.id === "glassHall", "return: arrived in glassHall");

  // 5. travel picked from the map itself also journeys
  key("m"); await w(150); ok(VM.isOpen, "map opens (no journey running)");
  document.querySelector('#mapView .mk[data-ch="1"]').click(); await w(250);
  ok(!VM.isOpen && VM.playing, "picking a place on the map: map closes and the journey plays");
  await settle("tavern"); ok(M.L.id === "tavern", "travel from the map arrived in the tavern");

  // 6. done fires exactly once, even if skipped repeatedly or called while one is playing
  c = run(2, 5); const c2 = run(3, 4); await w(100);
  ok(c2() === 1, "a second journey while one plays just calls done at once");
  key("Enter"); key(" "); $("mapView").click(); await w(300);
  ok(c() === 1 && !VM.playing, "done fired exactly once after repeated skips");
  c = run(1, 99); ok(c() === 1, "unknown chapter: done at once");
  c = run(2, 2); ok(c() === 1, "same chapter: done at once");
  await w(100); ok(M.busy === false, "busy given back after skipped journeys");

  // 7. screenshot: leave a first-time journey playing mid-way (needs II -> III style fresh chapter)
  seen("tavern"); await settle();
  M.goLevel("poppyHill", "tavern"); await w(1000);
  window.requestAnimationFrame = () => 0;   // freeze the frame for the screenshot (last thing the test does)
  ok(VM.playing, "screenshot: journey mid-way (I -> III)");
  return log.join("\n") + "\nRESULT: " + (log.some((l) => l.startsWith("FAIL")) ? "FAIL" : "PASS");
} catch (e) { return "ERR " + e.stack; } })()
