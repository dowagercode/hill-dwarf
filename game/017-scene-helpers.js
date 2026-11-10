// 017-scene-helpers.js: small helpers the chapter scenes share.

// A goal line that follows a chapter's puzzle: sceneGoal("roomId", () => "text").
function sceneGoal(id, fn) {
  Object.defineProperty(ROOM_GOALS, id, { enumerable: true, configurable: true, get: fn });
}

// A debug-menu checkpoint (Shift+D) for a step inside a chapter.
function checkpoint(name, room, flags = {}, items = []) { CHECKPOINTS.push([name, room, flags, items]); }

// The way on, locked until the puzzle is done.
// open(): true when the player may leave. locked(): what the dwarf hears when it's still shut.
// Outdoors it's a signpost at the right edge; indoors a door on the right wall.
function gatedExit(L, R, outdoor, to, place, open, locked) {
  const w = R[0], x = w / 2 - (outdoor ? 0.6 : 0), stand = [w / 2 - 0.8, 1.2];
  const go = { name: (outdoor ? "Path to the " : "Door to the ") + place, go: to, show: open, stand };
  const shut = { name: (outdoor ? "Path to the " : "Door to the ") + place, show: () => !open(), say: locked, stand };
  if (outdoor) { exitPost(L, x, 1.0, go, place.toUpperCase()); exitPost(L, x, 1.0, shut, place.toUpperCase()); }
  else { onWall(L, "right", R, doorTex("#16120e", "#3e3226"), 1.1, 2.0, 1.2, 0, go); onWall(L, "right", R, doorTex("#16120e", "#3e3226"), 1.1, 2.0, 1.2, 0, shut); }
  L.entries[to] = [Math.min(w / 2 - 1.3, 3.4), 1.4];
}

// Sir Wendeline and Orrin, who travel with the dwarf.
// o: { w: [x, z], o: [x, z], wSay, oSay (lines or functions), wUse, oUse (item uses) }.
// Orrin is the one who gives hints, so oSay is usually the chapter's hint function.
function company(L, o) {
  const lines = (v, d) => () => (typeof v === "function" ? v() : v) || d;
  const knight = addChar(L, "knight", o.w[0], o.w[1], 1.2, {
    name: "Sir Wendeline", say: lines(o.wSay, [["Sir Wendeline", "I'm right behind you, friend."]]),
    use: o.wUse || {}, stand: [o.w[0] + 0.8, o.w[1] + 0.5],
  });
  const wizard = addChar(L, "wizard", o.o[0], o.o[1], 1.25, {
    name: "Orrin", say: lines(o.oSay, [["Orrin", "Hm? Carry on. I'm thinking."]]),
    use: o.oUse || {}, stand: [o.o[0] - 0.8, o.o[1] + 0.5],
  });
  wizard.face = -1;
  return { knight, wizard };
}

// Floating "z z z" over a sleeping character.
function snoreTex() { return C(32, 10, (x) => { x.fillStyle = "#e8e8ff"; x.font = FONT; x.textBaseline = "top"; x.fillText("z z z", 1, 1); }, false); }

// ---- coming back to a solved room ----
// solvedRoom("id", () => puzzleDone, firstBack, later): once the dwarf walks out of a room with its
// puzzle done, S.flags.back_<id> is set, so the room can look different when he comes back (read it
// in L.update, or in a show()). The first time back he hears firstBack; after that, later.
const SOLVED = {};
{
  const plainGoLevel = goLevel;
  goLevel = function (id, from) {
    if (L && id !== L.id && SOLVED[L.id] && SOLVED[L.id]()) S.flags["back_" + L.id] = true;
    return plainGoLevel(id, from);
  };
}
function solvedRoom(id, solved, firstBack, later) {
  SOLVED[id] = solved;
  const before = RETURNS[id];
  RETURNS[id] = (n) => {
    const f = S.flags;
    if (f["back_" + id]) {
      if (f["backSaw_" + id]) return later;
      f["backSaw_" + id] = true; save();
      return firstBack;
    }
    if (typeof before === "function") return before(n);
    return (before && before[n - 1]) || [];
  };
}

// ---- old stonework: standing stones, cairns, dolmens ----
// Rough rock shapes for outdoor rooms. They use their own random numbers, so adding one
// doesn't shift the layout of anything built after it.
const stoneRnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function rockTex() {
  return T.rock || (T.rock = C(32, 32, (x) => {
    const r = stoneRnd, dot = (c, n, s = 1) => { x.fillStyle = c; for (let i = 0; i < n; i++) x.fillRect(r() * 32 | 0, r() * 32 | 0, s, s); };
    x.fillStyle = "#8e8b80"; x.fillRect(0, 0, 32, 32);
    dot("#7a776c", 150); dot("#a29f93", 110); dot("#6a675e", 40, 2);
    // A few cracks.
    x.fillStyle = "#57554d";
    for (let k = 0; k < 3; k++) { let cx = r() * 32, cy = r() * 32; for (let i = 0; i < 9; i++) { x.fillRect(cx | 0, cy | 0, 1, 1); cx += r() * 2 - 1; cy += 1; } }
    // Lichen: pale green and rusty orange clusters.
    [["#a9b77a", 7], ["#c99a4a", 5], ["#d8d0a8", 4]].forEach(([c, n]) => {
      x.fillStyle = c;
      for (let i = 0; i < n; i++) { const cx = r() * 30, cy = r() * 30; for (let j = 0; j < 5; j++) x.fillRect(cx + r() * 3 | 0, cy + r() * 3 | 0, 1, 1); }
    });
  }));
}
// A lumpy, tapering block of rock, standing on y=0 (height h, width w, depth d).
function rockG(w, h, d, seed, taper = 0.6, bend = 0) {
  const g = new THREE.CylinderGeometry(taper, 1, 1, 8, 6);
  g.translate(0, 0.5, 0);
  const p = g.attributes.position, hash = (a, b, c) => { const s = Math.sin(a * 12.99 + b * 78.23 + c * 37.72 + seed * 4.1) * 43758.55; return s - Math.floor(s); };
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = hash(Math.round(x * 50), Math.round(y * 50), Math.round(z * 50));   // same key on both sides of a seam
    const bump = 1 + (k - 0.5) * 0.3;
    if (y > 0.99) { x *= 0.85; z *= 0.85; y += (x === 0 && z === 0 ? 0.08 : 0.03 * k); }   // a rounded top
    p.setXYZ(i, x * bump * w / 2 + y * y * bend, y * h, z * bump * d / 2);
  }
  g.computeVertexNormals();
  return g;
}
// A standing stone. o: w, d, lean (tilt in radians), ry, sink, taper, bend, color, fog (0-1, less = shows through fog), hot (makes it clickable).
// Returns { g: the group, stone: the rock mesh }. Add carvings as children of stone so they lean with it.
function menhir(L, x, z, h, o = {}) {
  const w = o.w ?? h * 0.4, d = o.d ?? w * 0.55, seed = stoneRnd() * 100;
  const g = group(L, x, 0, z, o.ry || 0, o.hot);
  const stone = put(L, rockG(w, h, d, seed, o.taper ?? 0.6, o.bend ?? 0), mat({ map: rockTex(), color: o.color ?? 0xffffff, fog: o.fog, rep: [2, Math.max(1, h / 0.9)] }), 0, -(o.sink || 0), 0, 0, null, g);
  stone.rotation.z = o.lean || 0;
  solidCircle(L, x, z, Math.max(w, d) * 0.45, () => g.visible);   // gone while the stone is hidden
  // Packing stones and moss around the foot.
  const moss = mat({ color: 0x4f7a34 }), small = mat({ map: rockTex(), color: 0xe0ddd0 });
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + stoneRnd(), rr = w * 0.55;
    if (i % 2) put(L, rockG(0.18, 0.1, 0.14, seed + i), small, Math.cos(a) * rr, 0, Math.sin(a) * rr * 0.7, a, null, g);
    else put(L, boxG(0.22, 0.04, 0.16), moss, Math.cos(a) * rr * 0.8, 0, Math.sin(a) * rr * 0.6, a, null, g);
  }
  return { g, stone };
}
// A stone lying on its side, half sunk in the ground.
function fallenStone(L, x, z, len, o = {}) {
  const w = o.w ?? len * 0.4, d = o.d ?? w * 0.55;
  const g = group(L, x, 0, z, o.ry || 0, o.hot);
  const stone = put(L, rockG(w, len, d, stoneRnd() * 100, 0.6), mat({ map: rockTex(), color: o.color ?? 0xffffff, rep: [2, 2] }), -len / 2, w * 0.2, 0, 0, null, g);
  stone.rotation.z = -Math.PI / 2 + 0.04;
  solidOf(L, g);
  return { g, stone };
}
// A cairn: a little tower of piled stones. Returns { g, top } where top is an extra pebble, hidden at first.
function cairn(L, x, z, s = 1, hot) {
  const g = group(L, x, 0, z, 0, hot), m = mat({ map: rockTex(), color: 0xe8e4d8 });
  let y = 0;
  [[0.55, 0.16], [0.46, 0.15], [0.38, 0.13], [0.3, 0.12], [0.22, 0.1], [0.15, 0.08]].forEach(([w, h], i) => {
    put(L, rockG(w * s, h * s, w * s * 0.8, i * 7.3 + x, 0.75), m, (stoneRnd() - 0.5) * 0.04 * s, y, 0, stoneRnd() * 3, null, g);
    y += h * s * 0.92;
  });
  solidCircle(L, x, z, 0.28 * s, () => g.visible);
  const top = put(L, rockG(0.1 * s, 0.07 * s, 0.08 * s, 3.3, 0.7), mat({ map: rockTex(), color: 0xf4efe0 }), 0, y, 0, 0, null, g);
  top.visible = false;
  return { g, top };
}
// A dolmen: two standing stones with a flat capstone across them.
function dolmen(L, x, z, s = 1, ry = 0) {
  const g = group(L, x, 0, z, ry);
  const m = mat({ map: rockTex(), color: 0xd8d4c8, rep: [2, 2] });
  [-0.55, 0.55].forEach((px, i) => put(L, rockG(0.4 * s, 1.1 * s, 0.35 * s, 20 + i, 0.8), m, px * s, 0, 0, 0, null, g));
  const cap = put(L, rockG(0.9 * s, 1.7 * s, 0.6 * s, 25, 0.75), m, -0.85 * s, 1.42 * s, 0, 0, null, g);
  cap.rotation.z = -Math.PI / 2 + 0.06;
  solidOf(L, g);
  return g;
}
