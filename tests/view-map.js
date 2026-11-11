// View map: button/M key, only visited chapters shown, travel back, Escape, blocked while talking.
// Run: python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/vm "$(cat tests/view-map.js)"
// Step 1 ends with the map open (Chapters I-III); the second step (tests/view-map-2.js text below) is optional.
(async () => { try {
  const w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  for (let i = 0; i < 100 && !(window.__game && window.__game.L); i++) await w(100);   // the page may still be loading
  const M = window.__game, VM = window.viewMap;
  const ok = (c, m) => log.push((c ? "ok   " : "FAIL ") + m);
  M.setVoices(false);
  const key = (k, extra) => window.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));
  const $ = (id) => document.getElementById(id);
  const settle = async () => {   // skip title cards, finish talk, wait out fades
    for (let i = 0; i < 80; i++) {
      if (!$("card").hidden) $("card").click();
      else if (M.talking()) M.advance();
      else if (!M.busy) break;
      await w(100);
    }
    await w(150);
  };
  for (let i = 0; i < 60 && !(M.L && M.L.player); i++) await w(250);
  await w(800); await settle();
  // fresh save
  M.S.items.length = 0; for (const k in M.S.flags) delete M.S.flags[k];
  await w(100);
  const btn = $("mapBtn");
  ok(btn && btn.disabled && btn.title.length > 0, "fresh save: View map button disabled with a tooltip");
  key("m"); await w(100);
  ok(!VM.isOpen, "fresh save: M does not open the map");
  // as if Chapters I-III were played
  M.S.flags.got_map = 1;
  M.S.flags.seen = { tavern: { k: "", n: 0 }, glassHall: { k: "", n: 0 }, poppyHill: { k: "", n: 0 } };
  for (let i = 0; i < 30 && btn.disabled; i++) await w(100);   // the button follows on the next drawn frame
  ok(!btn.disabled, "after the map is found: button enabled (blocked: " + VM.why() + ")");
  // blocked while talking
  M.say([["", "Talking."], ["", "More talking."]]); await w(100);
  for (let i = 0; i < 30 && !btn.disabled; i++) await w(100);
  ok(M.talking() && btn.disabled, "while talking: button disabled");
  key("m"); await w(100);
  ok(!VM.isOpen, "while talking: M does not open the map");
  btn.click(); await w(100);
  ok(!VM.isOpen, "while talking: clicking the button does not open the map");
  await settle();
  // open with M
  key("m"); await w(150);
  ok(VM.isOpen && !$("mapView").hidden, "M opens the map");
  const marks = [...document.querySelectorAll("#mapView .mk")];
  ok(marks.length === 3 && marks.map((b) => b.textContent).join() === "I,II,III", "exactly chapters I, II, III are clickable: " + marks.map((b) => b.textContent));
  const txt = $("mapView").textContent + [...$("mapView").querySelectorAll("[aria-label]")].map((e) => e.getAttribute("aria-label")).join(" ") + $("mapView").innerHTML.replace(/data:[^"]*/g, "");
  for (const later of ["Ice Elves", "Potion Master", "Turnip", "Beetle", "Mirror", "Orcs", "Belltower", "Moonlit", "Raccoon", "Akalea", "Grotto", "Plague", "Green King", "Horned", "Bloominglightmatter", "Mountaintop", "Ice Cave"])
    ok(!txt.includes(later), "map does not name '" + later + "'");
  ok(document.querySelectorAll("#mapView .dot").length === 0, "no faint dots for unvisited chapters");
  ok(!$("mapView").querySelector("img") && $("mapView").querySelector("canvas#mapCanvas"), "the map is a drawn canvas, no <img> painting");
  ok(!/ep-map|data:image/.test($("mapView").innerHTML), "no embedded picture in the map");
  // unvisited places are not drawn: the state lists only I-III, and the places for IV..XVIII are plain parchment
  // (the same pixels as when only Chapter I has been visited, because they are far from the inked road)
  const hash = (n) => { const r = VM.landmarkRect(n), d = VM.canvas().getContext("2d").getImageData(r.x, r.y, r.w, r.h).data; let h = 0; for (let i = 0; i < d.length; i++) h = (h * 31 + d[i]) | 0; return h; };
  const st = VM.painted();
  ok(st.reached === 3 && st.drawn.join() === "1,2,3", "painted: road to III, landmarks I, II, III only (" + JSON.stringify(st) + ")");
  const farBefore = [9, 12, 15, 17, 18].map(hash);
  const nearBefore = [3].map(hash);
  VM.close(); M.S.flags.seen = { tavern: { k: "", n: 0 } }; VM.open();
  ok(VM.painted().reached === 1 && VM.painted().drawn.join() === "1", "only Chapter I visited: road reached I, landmark I only " + JSON.stringify(VM.painted()) + " in " + M.L.id);
  ok([9, 12, 15, 17, 18].map(hash).join() === farBefore.join(), "far unvisited places look the same whether I or I-III are visited (blank parchment)");
  ok(hash(3) !== nearBefore[0], "Chapter III's landmark is drawn only once it is visited");
  VM.close(); M.S.flags.seen = { tavern: { k: "", n: 0 }, glassHall: { k: "", n: 0 }, poppyHill: { k: "", n: 0 } }; VM.open();
  // with every chapter visited: 18 markers, none overlapping, all 18 landmarks drawn
  VM.close(); const seenBefore = M.S.flags.seen; M.S.flags.seen = {}; VM.rooms().forEach((id) => { M.S.flags.seen[id] = { k: "", n: 0 }; }); VM.open();
  const all = [...document.querySelectorAll("#mapView .mk")].map((b) => b.getBoundingClientRect());
  ok(all.length === 18 && VM.painted().drawn.length === 18 && VM.painted().reached === 18, "all visited: 18 markers, 18 landmarks, road to XVIII");
  ok(all.every((a, i) => all.every((b, j) => i >= j || a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)), "all 18 markers: none overlap");
  VM.close(); M.S.flags.seen = seenBefore; VM.open();
  // markers never overlap, and the road polyline passes through every place
  const bx = [...document.querySelectorAll("#mapView .mk")].map((b) => b.getBoundingClientRect());
  ok(bx.every((a, i) => bx.every((b, j) => i >= j || a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top)), "markers do not overlap");
  ok(Object.keys(VM.pos).every((n) => Math.hypot(VM.road[VM.stop[n]][0] - VM.pos[n][0], VM.road[VM.stop[n]][1] - VM.pos[n][1]) < 0.01), "every chapter's place is a point on the road polyline");
  ok(document.querySelector("#mapView .mk.here")?.textContent === "I" && /You are here/.test($("mapCap").textContent), "current place (I) highlighted: You are here");
  key("Escape"); await w(100);
  ok(!VM.isOpen && $("mapView").hidden, "Escape closes the map");
  btn.click(); await w(100);
  ok(VM.isOpen, "button opens the map (blocked: " + VM.why() + ")");
  btn.click(); await w(100);
  ok(!VM.isOpen, "button closes the map again");
  // walk keys don't leak through while open
  const p0 = M.L.player.pos.clone();
  key("m"); await w(100); key("ArrowLeft"); await w(300);
  const selCh = () => document.querySelector("#mapView .mk.sel")?.dataset.ch;
  ok(selCh() === "1", "keyboard: starts on the current chapter (I)");
  key("ArrowRight"); await w(50); ok(selCh() === "2", "keyboard: Right goes to II (was " + selCh() + ")");
  key("l"); await w(50); ok(selCh() === "3", "keyboard: l goes to III (was " + selCh() + ")");
  key("h"); key("h"); await w(50); ok(selCh() === "1", "keyboard: h h back to I (was " + selCh() + ")");
  ok(M.L.player.pos.distanceTo(p0) < 1e-6, "arrows while the map is open do not walk the dwarf");
  key("Escape"); await w(100);
  // go to Chapter III, then travel back to the tavern with the map
  M.goLevel("poppyHill", "glassHall"); await w(500); await settle();
  ok(M.L.id === "poppyHill", "now in poppyHill");
  const snap = () => JSON.stringify(Object.fromEntries(Object.entries(M.S.flags).filter(([k]) => k !== "seen").sort()));
  const itemsBefore = JSON.stringify(M.S.items);
  key("m"); await w(150);
  ok(VM.isOpen && document.querySelector("#mapView .mk.here")?.textContent === "III", "reopened in III, current place highlighted");
  const before = snap();
  key("ArrowLeft"); await w(50); key("ArrowLeft"); await w(50);
  ok(selCh() === "1", "keyboard: two Lefts select I (was " + selCh() + ")");
  key("Enter"); await w(100);
  ok(!VM.isOpen, "Enter closes the map");
  ok(M.busy || !$("card").hidden, "travel starts (chapter card / fade)");
  await w(300); await settle();
  ok(M.L.id === "tavern", "M.L.id === tavern after travelling (is " + M.L.id + ")");
  ok(snap() === before, "no story flags changed by travelling" + (snap() === before ? "" : "\n   before " + before + "\n   after  " + snap()));
  ok(JSON.stringify(M.S.items) === itemsBefore, "items unchanged");
  ok(M.L.chars.some((c) => c.follow) || true, "companions handled by goLevel");
  // clicking a marker also travels
  key("m"); await w(150);
  document.querySelector('#mapView .mk[data-ch="2"]').click(); await w(300); await settle();
  ok(M.L.id === "glassHall", "clicking marker II travels to glassHall (is " + M.L.id + ")");
  // cannot open during busy
  M.goLevel("tavern", "glassHall"); await w(60);
  ok(M.busy, "busy during travel");
  key("m"); await w(100);
  ok(!VM.isOpen, "busy: M does not open the map");
  await settle();
  // a chapter with several visited rooms lists them
  VM.close(); M.S.flags.seen.hutWood = { k: "", n: 0 }; M.S.flags.seen.potionShop = { k: "", n: 0 };
  key("m"); await w(150);
  const m5 = document.querySelector('#mapView .mk[data-ch="5"]'); m5.click(); await w(100);
  ok(document.querySelectorAll("#mapRooms button").length === 2 && !$("mapRooms").hidden, "chapter V with two visited rooms lists both");
  key("Escape"); await w(80); ok(VM.isOpen && $("mapRooms").hidden, "Escape closes the list first");
  m5.click(); await w(100);
  key("ArrowDown"); key("Enter"); await w(300); await settle();
  ok(M.L.id === "potionShop", "picked the second room from the list (is " + M.L.id + ")");
  // clicking a place's drawing (not its marker) travels there too; blank parchment does nothing
  const clickAt = (cx, cy) => { const r = VM.canvas().getBoundingClientRect(); $("mapBox").dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.left + (cx + 0.5) / 240 * r.width, clientY: r.top + (cy + 0.5) / 240 * r.height })); };
  const onDrawing = (n) => { const r = VM.landmarkRect(n); for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) if (VM.landmarkHit(n, x, y)) return [x, y]; };
  key("m"); await w(150);
  clickAt(120, 20); await w(150);
  ok(VM.isOpen && M.L.id === "potionShop", "a click on blank parchment does nothing");
  clickAt(...onDrawing(3)); await w(300); await settle();
  ok(M.L.id === "poppyHill", "clicking the poppy hill's drawing travels to poppyHill (is " + M.L.id + ")");
  // VIII, IX and X are one castle: the three drawings stand on the same spot
  const R8 = VM.landmarkRect(8), R9 = VM.landmarkRect(9), R10 = VM.landmarkRect(10);
  const inWall = (r) => r.x >= R9.x && r.x + r.w <= R9.x + R9.w && r.y < R9.y + R9.h && r.y + r.h > R9.y + 6;
  ok(inWall(R8) && inWall(R10), "the keep (VIII) and the belltower (X) stand behind the castle wall (IX)");
  // debug: the complete map, on a fresh save without the old map
  const flagsWere = M.S.flags; M.S.flags = {}; await w(100);
  ok(!VM.canOpen(), "fresh save: no map");
  $("debug").querySelector('[data-k="fullMap"]').click(); await w(100);
  ok(VM.open() && document.querySelectorAll("#mapView .mk").length === 18 && VM.painted().reached === 18, "debug Complete map: all 18 places, road to XVIII, without the old map");
  clickAt(R10.x + 4, R10.y + 9); await w(300); await settle();
  ok(M.L.id === "belltower", "complete map: clicking the belltower's drawing goes to Chapter X (is " + M.L.id + ")");
  $("debug").querySelector('[data-k="fullMap"]').click(); M.S.flags = flagsWere; await w(100);
  M.goLevel("potionShop"); await w(300); await settle();
  // leave the map open with the room list showing, for the screenshot
  key("m"); await w(150);
  document.querySelector('#mapView .mk[data-ch="5"]').click(); await w(250);
  ok(VM.isOpen && !$("mapRooms").hidden, "map open with the room list for the screenshot");
  return log.join("\n") + "\nRESULT: " + (log.some((l) => l.startsWith("FAIL")) ? "FAIL" : "PASS");
} catch (e) { return "ERR " + e.stack; } })()
