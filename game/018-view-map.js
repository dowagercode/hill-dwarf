// 018-view-map.js: the "View map" button (and the M key). Opens the dwarf's old map: a pixel-art parchment
// map drawn in code (game/018-view-map-art.js, no picture) with a marker for each chapter's place on
// the road. The road is inked up to the furthest chapter reached, and only places already visited (S.flags.seen) are shown and can be
// travelled to. It needs the old map from Chapter I (S.flags.got_map). Travelling just calls
// goLevel, so the chapter card and song play as usual and no story flags change.
// The journey: when the company moves into a different chapter (and the map is found), 015-chapters.js
// calls showJourney(from, to, done) before the card. The map comes up by itself, can't be used, and
// the little dwarf walks the drawn road (the polyline MAP_ROAD) from one chapter's place to the other, through the chapters between.
// A new chapter's stretch of road draws itself in dot by dot and its marker pops in at the end (~2.5s);
// a place already visited just gets the dwarf walking an existing road (~1s). Click, Enter, Space or
// Escape skips it. It is skipped without the map, with a missing MAP_POS, with "Skip title cards"
// (DBG.skipCards) or with prefers-reduced-motion. done() fires exactly once, whatever happens.
// A room can hold the map back during a cutscene with L.noMap = true (or a function returning true).
// A place can be picked by its marker or by clicking its drawing (the tavern, the castle keep, ...).
// After the ending (S.flags.roadsOpen, set when the dwarf wakes at home) every place on the road is shown and can be
// travelled to, visited or not; and once the toadstool house is his (S.flags.homeOwned) a Home button goes straight there.
// Debug: "Complete map" in the debug panel (DBG.fullMap) shows the finished map, every place open to
// travel to, with or without the old map in the bag.

{
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const st = document.createElement("style");
  st.textContent = `#mapView { position: fixed; inset: 0; z-index: 70; background: rgba(10, 6, 2, .94); display: flex; align-items: center; justify-content: center;
      font: 8px/1.4 var(--pxf); color: var(--btn-ink); }
    #mapView[hidden] { display: none; }
    #mapBox { position: relative; width: min(calc(100vw - 16px), calc(100vh - 16px)); aspect-ratio: 1; border: var(--p, 3px) solid var(--k0, #000); background: #cbb27c; touch-action: manipulation; }
    #mapBox > canvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; image-rendering: pixelated; user-select: none; }
    #mapView .mk { position: absolute; transform: translate(-50%, -50%); min-width: 26px; padding: 6px 4px 5px; font: inherit; font-size: 8px; text-align: center;
      image-rendering: pixelated; z-index: 2; }
    #mapView .mk.sel { background: var(--g3); outline: 3px solid #fff8d8; z-index: 4; }
    #mapView .mk.here { background: #b03a20; color: #fff4d8; box-shadow: inset 3px 3px 0 #e8683c, inset -3px -3px 0 #6a1808; animation: mkPulse 1.2s steps(2) infinite; }
    #mapView .mk.here.sel { background: #b03a20; }
    @keyframes mkPulse { 50% { transform: translate(-50%, -50%) scale(1.15); } }
    #mapView .dot { position: absolute; width: 7px; height: 7px; margin: -3px 0 0 -3px; z-index: 1; pointer-events: none; }
    #mapCap { position: absolute; right: 4%; bottom: 3%; max-width: 40%; z-index: 5; padding: 8px 12px; text-align: left;
      background: #2a1808; color: #f0e0b0; border: var(--p, 3px) solid #b88a2c; line-height: 1.6; }
    #mapCap b { color: #ffe878; }
    #mapClose { position: absolute; top: 3%; right: 3%; z-index: 6; }
    #mapHome { position: absolute; top: 3%; left: 3%; z-index: 6; }
    #mapHome[hidden], #mapView.jny #mapHome { display: none; }
    #mapRooms { position: absolute; z-index: 7; display: flex; flex-direction: column; gap: 4px; padding: 8px; min-width: 150px; transform: translate(-50%, 0);
      background: var(--btn-lo); border: var(--p, 3px) solid var(--k0, #000); }
    #mapRooms[hidden] { display: none; }
    #mapRooms .hd { color: #f0e0b0; padding: 0 2px 2px; }
    #mapRooms button { text-align: left; }
    #mapRooms button.sel { background: var(--g3); outline: 3px solid #fff8d8; }
    #mapRooms button.here { background: #b03a20; color: #fff4d8; }
    #mapView.jny .mk, #mapView.jny #mapClose, #mapView.jny #mapRooms { pointer-events: none; }
    #mapView.jny #mapClose, #mapView.jny #mapCap { display: none; }
    #mapView .dot.jd { width: 6px; height: 6px; margin: -3px 0 0 -3px; background: #a02a14; box-shadow: 0 0 0 1px #f2e2b0; }
    #mapView .you { position: absolute; width: 3px; height: 3px; z-index: 5; pointer-events: none; transform: translate(-6px, -21px);
      filter: drop-shadow(1px 0 0 #000) drop-shadow(-1px 0 0 #000) drop-shadow(0 1px 0 #000) drop-shadow(0 -1px 0 #000); animation: youHop .4s steps(1) infinite; }
    @keyframes youHop { 50% { transform: translate(-6px, -25px); } }
    #mapView .mk.pop { animation: mkPop .5s steps(4) 1; }
    @keyframes mkPop { 0% { transform: translate(-50%, -50%) scale(0); } 60% { transform: translate(-50%, -50%) scale(1.5); } 100% { transform: translate(-50%, -50%) scale(1); } }
    @media (max-width: 560px), (max-height: 560px) {   /* a small window: smaller markers, caption and button, so the landmarks show */
      #mapView .mk { min-width: 18px; padding: 4px 2px 3px; font-size: 6px; }
      #mapCap { font-size: 6px; padding: 5px 7px; max-width: 34%; }
      #mapClose { font-size: 6px; padding: 5px 6px; }
      #mapRooms { font-size: 6px; min-width: 110px; } #mapRooms button { font-size: 6px; }
    }
    #mapBtn[disabled] { opacity: .5; cursor: not-allowed; }`;
  document.head.appendChild(st);

  const ov = document.createElement("div"); ov.id = "mapView"; ov.hidden = true;
  ov.setAttribute("role", "dialog"); ov.setAttribute("aria-label", "Map of the journey");
  ov.innerHTML = `<div id="mapBox"><canvas id="mapCanvas" role="img" aria-label="Hand-drawn map: the road the company has walked, from the mossy tavern, with a landmark at each chapter's place"></canvas><div id="mapMarks"></div>
    <div id="mapRooms" hidden></div><div id="mapCap"></div><button id="mapHome" type="button" hidden>Home: the toadstool house</button><button id="mapClose" type="button">Close (Esc)</button></div>`;
  $("game").appendChild(ov);
  const marks = ov.querySelector("#mapMarks"), cap = ov.querySelector("#mapCap"), roomsEl = ov.querySelector("#mapRooms");

  const btn = document.createElement("button"); btn.id = "mapBtn"; btn.type = "button"; btn.textContent = "View map";
  $("readBtn").before(btn);

  // ---- what can be shown ----
  const full = () => typeof DBG !== "undefined" && !!DBG.fullMap;   // debug: the completed map
  const hasMap = () => full() || !!(S.flags && S.flags.got_map);
  const roomName = (id) => (typeof ROOM_NAMES !== "undefined" && ROOM_NAMES[id]) || (id === "tavern" ? "Mossy Tavern" : id.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()));
  const roadsOpen = () => !!(S.flags && S.flags.roadsOpen);            // after the ending: the whole road
  const visited = (id) => full() || roadsOpen() || (L && L.id === id) || !!(S.flags.seen && S.flags.seen[id]);
  // The chapters with at least one visited room, each with its visited rooms (in story-file order).
  function visitedChapters() {
    const out = [];
    for (let n = 1; n <= CHAPTERS.length; n++) {
      const rooms = Object.keys(ROOM_CHAPTER).filter((id) => ROOM_CHAPTER[id] === n && LV[id] && visited(id));
      if (rooms.length) out.push({ n, rooms });
    }
    return out;
  }
  // Why the map can't open right now ("" when it can). Cutscenes can set L.noMap.
  const why = () => !L ? "no room" : busy ? "busy" : talking() ? "talking" : !$("title").hidden ? "title" : (typeof introPending !== "undefined" && introPending) ? "intro" :
    peekOpen ? "peek" : !$("card").hidden ? "card" : (typeof L.noMap === "function" ? L.noMap() : L.noMap) ? "cutscene" : "";
  const blocked = () => !!why();
  const canOpen = () => hasMap() && !blocked();

  // ---- the screen ----
  let jny = null;   // the journey playing right now ({ skip }), else null
  let open = false, chs = [], sel = 0, listFor = null, listSel = 0;
  const here = () => (L ? ROOM_CHAPTER[L.id] : 0);
  function caption() {
    const c = listFor ? listFor : chs[sel];
    if (!c) { cap.textContent = ""; return; }
    cap.innerHTML = `<b>${ROMAN[c.n]}.</b> ${esc(CHAPTERS[c.n - 1])}` + (c.n === here() ? ` &nbsp;<b>You are here</b>` : "")
      + (c.rooms.length > 1 && !listFor ? `<br>${c.rooms.length} places: press Enter` : "");
  }
  function render() {
    marks.textContent = "";
    chs.forEach((c, i) => {
      const b = document.createElement("button"); b.type = "button"; b.className = "mk"; b.dataset.ch = c.n;
      b.textContent = ROMAN[c.n]; b.style.left = MAP_POS[c.n][0] + "%"; b.style.top = MAP_POS[c.n][1] + "%";
      b.setAttribute("aria-label", `Chapter ${ROMAN[c.n]}: ${CHAPTERS[c.n - 1]}` + (c.n === here() ? " (you are here)" : ""));
      b.classList.toggle("here", c.n === here()); b.classList.toggle("sel", i === sel && !listFor);
      b.onclick = (e) => { e.stopPropagation(); sel = i; pickChapter(c); };
      b.onmouseenter = () => { if (!listFor) { sel = i; refresh(); } };
      marks.appendChild(b);
    });
    roomsEl.hidden = !listFor;
    if (listFor) {
      const c = listFor, [x, y] = MAP_POS[c.n];
      roomsEl.style.left = Math.min(80, Math.max(20, x)) + "%";
      roomsEl.style.top = y > 55 ? "auto" : (y + 4) + "%"; roomsEl.style.bottom = y > 55 ? (100 - y + 4) + "%" : "auto";
      roomsEl.innerHTML = `<div class="hd">${ROMAN[c.n]}. Where to?</div>`;
      c.rooms.forEach((id, i) => {
        const b = document.createElement("button"); b.type = "button"; b.dataset.room = id; b.textContent = roomName(id) + (L && L.id === id ? " (here)" : "");
        b.classList.toggle("sel", i === listSel); b.classList.toggle("here", !!L && L.id === id);
        b.onclick = (e) => { e.stopPropagation(); travel(id); };
        b.onmouseenter = () => { listSel = i; refresh(); };
        roomsEl.appendChild(b);
      });
    }
    caption();
  }
  function refresh() {   // just the highlights, so hovering doesn't rebuild buttons under the pointer
    [...marks.querySelectorAll(".mk")].forEach((b, i) => b.classList.toggle("sel", i === sel && !listFor));
    [...roomsEl.querySelectorAll("button")].forEach((b, i) => b.classList.toggle("sel", i === listSel));
    caption();
  }
  function pickChapter(c) {
    if (c.rooms.length === 1) { travel(c.rooms[0]); return; }
    listFor = c; listSel = Math.max(0, c.rooms.indexOf(L && L.id)); render();
  }
  // The shown chapter whose drawing is under the pointer (the topmost one, as painted), or -1.
  function chapterAt(e) {
    const r = mapCanvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * MAP_W, y = (e.clientY - r.top) / r.height * MAP_W;
    const order = chs.map((c, i) => i).sort((a, b) => mapLandmarkZ(chs[b].n) - mapLandmarkZ(chs[a].n));
    const i = order.find((i) => mapLandmarkHit(chs[i].n, x, y));
    return i === undefined ? -1 : i;
  }
  function travel(id) {
    const same = L && L.id === id;
    closeMap();
    if (!same && LV[id] && visited(id)) goLevel(id);   // the chapter card and song play if the chapter changes
  }
  // Draw the map for the chapters visited now (plus `extra`, a chapter the dwarf has just arrived in).
  const mapCanvas = ov.querySelector("#mapCanvas");
  let painted = { reached: 0, drawn: [] };
  function paint(extra) {
    const ns = new Set(chs.map((c) => c.n)); if (extra) ns.add(extra);
    painted = paintMap(mapCanvas, ns.size ? Math.max(...ns) : 0, ns);
  }
  function openMap() {
    if (open || jny || !canOpen()) return false;
    chs = visitedChapters(); sel = Math.max(0, chs.findIndex((c) => c.n === here())); listFor = null;
    homeBtn.hidden = !(S.flags.homeOwned && LV.mushHome) || (L && (L.id === "mushHome" || L.id === "mushGarden"));
    paint(); open = true; ov.hidden = false; heldKeys.clear(); render(); return true;
  }
  // Straight home to the toadstool house (it belongs to no chapter, so it has no marker on the road).
  const homeBtn = ov.querySelector("#mapHome");
  homeBtn.onclick = (e) => {
    e.stopPropagation(); closeMap();
    if (typeof HOME_SONG !== "undefined") playTrack(HOME_SONG);
    goLevel("mushHome");
  };
  function closeMap() { open = false; ov.hidden = true; listFor = null; }

  // ---- the journey: the dwarf walks the road between two chapters' places, then done() ----
  // A tiny dwarf (hat, face, beard), one 3px square per cell; each box-shadow is a cell.
  const DWARF = [" rr ", "rrrr", "ssss", "sksk", "bbbb", "bbbb", " bb "];
  const DCOL = { r: "#c8442a", s: "#e8b078", k: "#1a1008", b: "#e8dcc0" };
  const dwarfShadow = DWARF.flatMap((row, y) => [...row].map((c, x) => DCOL[c] ? `${x * 3}px ${y * 3}px 0 ${DCOL[c]}` : "")).filter(Boolean).join(",");
  function showJourney(from, to, done) {
    let over = false;
    const fin = () => { if (!over) { over = true; try { done && done(); } catch (e) { console.error(e); } } };   // exactly once
    if (jny || !hasMap() || from === to || !MAP_POS[from] || !MAP_POS[to] || (typeof DBG !== "undefined" && DBG.skipCards)
      || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) return fin();
    // The way: along the drawn road (MAP_ROAD) from one place to the other, through the places between, as dots about every 2.2% of the map.
    const way = mapRoadBetween(from, to), pts = [];
    if (way.length < 2) return fin();
    const cum = [0]; for (let i = 1; i < way.length; i++) cum.push(cum[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
    const total = cum[cum.length - 1], count = Math.max(1, Math.round(total / 2.2));
    for (let j = 0, k = 1; j <= count; j++) {
      const d = total * j / count; while (k < way.length - 1 && cum[k] < d) k++;
      const u = (d - cum[k - 1]) / Math.max(1e-9, cum[k] - cum[k - 1]);
      pts.push([way[k - 1][0] + (way[k][0] - way[k - 1][0]) * u, way[k - 1][1] + (way[k][1] - way[k - 1][1]) * u]);
    }
    if (open) closeMap();
    chs = visitedChapters(); sel = -1; listFor = null;
    const fresh = !chs.some((c) => c.n === to);                     // first time in this chapter: the road is drawn, not walked
    paint(); heldKeys.clear(); render();
    marks.querySelectorAll(".mk.here").forEach((b) => b.classList.remove("here"));
    marks.querySelectorAll(".mk").forEach((b) => b.classList.remove("sel"));
    const dots = pts.map(([x, y], i) => {
      const d = document.createElement("i"); d.className = "dot jd"; d.setAttribute("aria-hidden", "true");
      d.style.left = x + "%"; d.style.top = y + "%"; if (fresh && i) d.style.visibility = "hidden"; marks.appendChild(d); return d;
    });
    const you = document.createElement("i"); you.className = "you"; you.setAttribute("aria-hidden", "true"); you.style.boxShadow = dwarfShadow; marks.appendChild(you);
    const place = (i) => { you.style.left = pts[i][0] + "%"; you.style.top = pts[i][1] + "%"; };
    place(0);
    const wasBusy = busy, walkMs = fresh ? 1900 : 800, endMs = fresh ? 700 : 200;
    busy = true; ov.classList.add("jny"); ov.hidden = false;
    let timer = 0, raf = 0, popped = false;
    const finish = () => {   // close the map, give back busy, then carry on to the card
      if (jny !== me) return; jny = null; clearTimeout(timer); cancelAnimationFrame(raf);
      ov.classList.remove("jny"); ov.hidden = true; busy = wasBusy; fin();
    };
    const me = jny = { skip: finish };
    timer = setTimeout(finish, walkMs + endMs + 3000);               // safety: never hang the game
    const t0 = performance.now();
    const step = (now) => {
      if (jny !== me) return;
      const t = Math.max(0, now - t0), i = Math.min(pts.length - 1, Math.floor(Math.min(1, t / walkMs) * (pts.length - 1) + 1e-9));
      place(i); dots.forEach((d, j) => { if (j <= i) d.style.visibility = ""; });
      if (i >= pts.length - 1 && !popped) {                          // arrived: the place pops in, or lights up
        popped = true; cap.style.display = "block";
        cap.innerHTML = `<b>${ROMAN[to]}.</b> ${esc(CHAPTERS[to - 1])}`;
        let m = marks.querySelector(`.mk[data-ch="${to}"]`);
        if (!m) {
          m = document.createElement("button"); m.type = "button"; m.className = "mk pop"; m.dataset.ch = to; m.textContent = ROMAN[to];
          m.style.left = MAP_POS[to][0] + "%"; m.style.top = MAP_POS[to][1] + "%"; marks.appendChild(m);
          paint(to);   // the road up to this place is inked in and its landmark appears
        }
        m.classList.add("here");
      }
      if (t >= walkMs + endMs) return finish();
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  window.showJourney = showJourney;

  window.viewMap = { paint: paintMap, pos: MAP_POS, road: MAP_ROAD, stop: MAP_STOP, canvas: () => mapCanvas, painted: () => painted, landmarkRect: mapLandmarkRect, landmarkHit: mapLandmarkHit, why, journey: showJourney, get playing() { return !!jny; }, rooms: () => Object.keys(ROOM_CHAPTER), open: openMap, close: closeMap, get isOpen() { return open; }, canOpen };

  btn.onclick = (e) => { e.stopPropagation(); open ? closeMap() : openMap(); };
  ov.querySelector("#mapClose").onclick = (e) => { e.stopPropagation(); closeMap(); };
  ov.addEventListener("click", (e) => {
    e.stopPropagation();
    if (jny) jny.skip(); else if (listFor) { listFor = null; render(); } else if (e.target === ov) closeMap();
    else if (open) { const i = chapterAt(e); if (i >= 0) { sel = i; pickChapter(chs[i]); } }   // a click on a place's drawing
  });
  ov.querySelector("#mapBox").addEventListener("mousemove", (e) => {
    const i = open && !jny && !listFor && !e.target.closest("button") ? chapterAt(e) : -1;
    ov.querySelector("#mapBox").style.cursor = i >= 0 ? "pointer" : "";
    if (i >= 0 && i !== sel) { sel = i; refresh(); }
  });
  // The map can't stay open if a story moment takes over; the button follows whether the map can be used.
  const watch = () => {
    const ok = hasMap();
    btn.disabled = !ok || (blocked() && !open);
    btn.title = !ok ? "You need to find the old map first" : btn.disabled ? "Not now" : "Open the map (M)";
    if (open && (talking() || busy)) closeMap();
    requestAnimationFrame(watch);
  };
  requestAnimationFrame(watch);

  // ---- keys: M opens/closes; while open, arrows or h/j/k/l move, Enter travels, Escape closes ----
  const DIR = { arrowleft: [-1, 0], h: [-1, 0], arrowright: [1, 0], l: [1, 0], arrowup: [0, -1], k: [0, -1], arrowdown: [0, 1], j: [0, 1] };
  window.addEventListener("keydown", (e) => {
    if (jny) {   // the journey is playing: Enter, Space, Escape skip it, every other key does nothing
      const k = e.key.toLowerCase(); e.preventDefault(); e.stopImmediatePropagation();
      if (!e.repeat && (k === "enter" || k === " " || k === "escape")) jny.skip();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey || typingIn(e.target)) return;
    const k = e.key.toLowerCase();
    if (!open) {
      if (k === "m" && !e.shiftKey && !e.repeat && $("title").hidden && ($("gate") ? $("gate").hidden : true)) { if (openMap()) { e.preventDefault(); e.stopImmediatePropagation(); } }
      return;
    }
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.repeat && (k === "m" || k === "escape" || k === "enter")) return;
    if (k === "escape" || k === "m") { if (listFor && k === "escape") { listFor = null; render(); } else closeMap(); return; }
    if (k === "enter" || k === " ") {
      if (listFor) travel(listFor.rooms[listSel]); else if (chs[sel]) pickChapter(chs[sel]);
      return;
    }
    const d = DIR[k]; if (!d || e.shiftKey) return;
    if (listFor) { listSel = (listSel + (d[1] || d[0]) + listFor.rooms.length) % listFor.rooms.length; refresh(); return; }
    // Move to the nearest visited marker in that direction (within a 45 degree cone first, then anywhere ahead).
    const [cx, cy] = MAP_POS[chs[sel].n];
    let best = -1, bs = 1e9;
    chs.forEach((c, i) => {
      if (i === sel) return;
      const dx = MAP_POS[c.n][0] - cx, dy = MAP_POS[c.n][1] - cy, along = dx * d[0] + dy * d[1];
      if (along <= 0.5) return;
      const across = Math.abs(dx * d[1] - dy * d[0]), score = Math.hypot(dx, dy) * (1 + across / along);
      if (score < bs) { bs = score; best = i; }
    });
    if (best >= 0) { sel = best; refresh(); }
  }, true);
}
