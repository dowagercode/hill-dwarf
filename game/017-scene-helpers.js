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
  // Once Orrin is gone (the end of Chapter XVIII) he is not waiting in any room the dwarf walks back to.
  wizard.show = () => !S.flags.orrinGone;
  wizard.body.userData.hot.show = () => !S.flags.orrinGone;
  return { knight, wizard };
}

// Floating "z z z" over a sleeping character.
function snoreTex() { return C(32, 10, (x) => { x.fillStyle = "#e8e8ff"; x.font = FONT; x.textBaseline = "top"; x.fillText("z z z", 1, 1); }, false); }

// ---- a camera that follows the dwarf, for big rooms ----
// followCam(L, y, back, xMax, [z0, z1]): for a room too big for one fixed camera to show the dwarf at a
// decent size (the grotto and its mouth, 150-grotto-lost-souls.js, are 18 by 12). It slides left and right,
// and in and out, keeping the framing a small room's fixed camera has. It replaces the room's cameras.
// y: its height. back: how far behind the spot it looks at. xMax: how far it slides either way.
// [z0, z1]: the front-most and back-most z for that spot, which sits just behind the dwarf.
// It snaps into place on a new visit (or a jump), and glides after that.
function followCam(L, y, back, xMax, [z0, z1]) {
  L.cams.length = 0;
  let fx = 0, fz = 0, last = -1;
  cam(L, [0, y, back], [0, 1.0, -0.9], 52, null, 50, (c, p) => {
    const wx = Math.max(-xMax, Math.min(xMax, p.x)), wz = Math.max(z0, Math.min(z1, p.y - 0.7));
    const now = performance.now(), snap = now - last > 300;   // a new visit (or a jump): no slide
    last = now;
    fx = snap ? wx : fx + (wx - fx) * 0.05; fz = snap ? wz : fz + (wz - fz) * 0.05;
    c.position.set(fx, y, fz + back); c.lookAt(fx, 1.0, fz - 0.9);
  });
}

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

// ---- natural rock textures, with no courses of brick ----
// caveTex("name", size, base, lumps, cracks, glint, seed, o) makes T.name: a tiling square of rough rock,
// lumps of lighter and darker colour (wider than tall, like bedding), wandering cracks and a few glints.
// It is painted the first time a room asks for it (T isn't ready while this file loads), with its own
// random numbers, so it doesn't shift the layout of anything else. Used by the grotto (150) and the
// mountain (180, 190). o (optional, each part left out unless asked for):
//   strata: [colours]  thin wavy bands across it, broken up, like layers in a crag (bands: how many)
//   spots: [[colours, count, radius], ...]  clusters of flecks: lichen, moss, dirt
//   pebbles: [colours], pebbleN, pebbleLit  little stones, each with a lit top and a dark underside
//   lumpN: how many lumps (default size * 0.45); glints: how many glints (default size / 3)
function caveTex(key, size, base, lumps, cracks, glint, seed, o = {}) {
  Object.defineProperty(T, key, { configurable: true, get() {
    let s = seed;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const tex = C(size, size, (x) => {
      const px = (i, j) => x.fillRect(((i | 0) % size + size) % size, ((j | 0) % size + size) % size, 1, 1);   // wraps, so it tiles
      x.fillStyle = base; x.fillRect(0, 0, size, size);
      // Lumps of lighter and darker rock, wider than they are tall, like bedding.
      for (let b = 0; b < (o.lumpN ?? size * 0.45); b++) {
        x.fillStyle = lumps[b % lumps.length];
        const cx = r() * size, cy = r() * size, rx = 2 + r() * size * 0.12, ry = 1.5 + r() * size * 0.06;
        for (let n = 0; n < rx * ry * 2.4; n++) { const a = r() * 6.283, q = Math.sqrt(r()); px(cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q); }
      }
      // Strata: bands that wave gently (a whole number of waves across, so they still tile) and break off.
      if (o.strata) for (let k = 0; k < (o.bands ?? 5); k++) {
        x.fillStyle = o.strata[k % o.strata.length];
        const y0 = r() * size, amp = 1 + r() * 2.5, waves = 1 + (r() * 2 | 0), ph = r() * 6.283, th = 1 + (r() < 0.4 ? 1 : 0);
        for (let i = 0; i < size; i++) {
          if (r() < 0.3) continue;   // gaps, so it reads as worn rock, not a painted line
          const j = y0 + Math.sin(i / size * 6.283 * waves + ph) * amp;
          for (let t = 0; t < th; t++) px(i, j + t);
        }
      }
      for (let n = 0; n < size * 5; n++) { x.fillStyle = lumps[n % lumps.length]; px(r() * size, r() * size); }
      // Cracks that wander, never straight.
      x.fillStyle = cracks;
      for (let k = 0; k < size / 10; k++) {
        let cx = r() * size, cy = r() * size; const dx = r() < 0.5 ? -1 : 1;
        for (let i = 0; i < size * 0.3; i++) { px(cx, cy); cx += dx * (r() < 0.7 ? 1 : 0); cy += r() < 0.45 ? 1 : r() < 0.2 ? -1 : 0; }
      }
      // Clusters of flecks: lichen on rock, moss and darker soil on the ground.
      (o.spots || []).forEach(([cols, n, rad]) => {
        for (let k = 0; k < n; k++) {
          const cx = r() * size, cy = r() * size;
          for (let m = 0; m < rad * rad * 2; m++) { x.fillStyle = cols[m % cols.length]; px(cx + (r() - 0.5) * rad * 2, cy + (r() - 0.5) * rad * 1.6); }
        }
      });
      // Pebbles and grit.
      if (o.pebbles) for (let k = 0; k < (o.pebbleN ?? size); k++) {
        const cx = r() * size, cy = r() * size, w = 1 + (r() * 3 | 0), h = 1 + (r() * 2 | 0);
        x.fillStyle = cracks; for (let i = 0; i < w; i++) px(cx + i, cy + h);   // its shadow
        x.fillStyle = o.pebbles[k % o.pebbles.length];
        for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) px(cx + i, cy + j);
        if (o.pebbleLit && w > 1) { x.fillStyle = o.pebbleLit; px(cx, cy); }
      }
      // A few glints.
      x.fillStyle = glint;
      for (let n = 0; n < (o.glints ?? size / 3); n++) px(r() * size, r() * size);
    });
    Object.defineProperty(T, key, { value: tex, writable: true, configurable: true });
    return tex;
  } });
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

// ---- small moving things ----
// An empty holder inside another one.
function subGroup(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

// Little rising things: bubbles and smoke puffs. spawn(x, y, z) adds one; tick(dt, t) moves them.
// "bubble": shiny balls that wobble up and pop. "smoke": puffs that grow and fade.
// colors: optional list of colours (bubbles default to rainbow-ish, smoke to potion green).
function riser(L, kind, life, size, colors) {
  const list = [], parent = new THREE.Group(); L.scene.add(parent);
  const bub = kind === "bubble", geo = bub ? new THREE.SphereGeometry(1, 6, 4) : new THREE.IcosahedronGeometry(1, 0);
  const mats = (colors || (bub ? [0xc0ffe0, 0xe0c0ff, 0xc0e0ff, 0xfff0c0] : [0x8ac878, 0x6a9a5a, 0x9ab890]))
    .map((c) => mat({ color: c, em: bub ? 0.8 : 0.35, alpha: bub ? 0.45 : 0.55 }));
  return {
    spawn(x, y, z, big = 1) {
      const m = new THREE.Mesh(geo, mats[(rnd() * mats.length) | 0]);
      m.position.set(x, y, z); parent.add(m);
      list.push({ m, age: 0, life: life * (0.7 + rnd() * 0.6), s: size * big * (0.6 + rnd() * 0.8), ph: rnd() * 6, dx: (rnd() - 0.3) * 0.25 });
    },
    tick(dt, t) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]; p.age += dt;
        const k = p.age / p.life;
        if (k >= 1) { parent.remove(p.m); list.splice(i, 1); continue; }
        if (kind === "bubble") {
          p.m.position.y += dt * 0.45; p.m.position.x += Math.sin(t * 3 + p.ph) * dt * 0.15;
          p.m.scale.setScalar(p.s * (k > 0.92 ? 1.4 : 1));   // swells just before it pops
        } else {
          p.m.position.y += dt * 0.5; p.m.position.x += p.dx * dt;
          p.m.scale.setScalar(p.s * (0.5 + k * 1.6) * (k > 0.7 ? (1 - k) / 0.3 : 1));
          p.m.rotation.y += dt * 0.5;
        }
      }
    },
  };
}

// ---- outdoor approaches ----
// An outdoor scene on the way into an indoor place (a cave, a castle, a hall), on that place's
// chapter song, so the music runs on from outside to inside. Like the Crooked Wood in Chapter V.
// o: chapterRoom options, plus
//   inside: [roomId, "name of the way in"], door: [x, z] where the way in is (usually at the back),
//   first: lines for the first time the dwarf goes in (optional; then he goes in on his own),
//   goal: [goal before going in, goal after].
// The chapter file then sets the inside room's back: [id, "..."], so the way out leads here.
function approachScene(id, o, build) {
  const seen = () => !o.first || !!S.flags["in_" + o.inside[0]];
  chapterRoom(id, { outdoor: true, w: 12, d: 8, ...o, goal: undefined }, (L, R, w, d) => {
    const f = S.flags, [to, name] = o.inside, [dx, dz] = o.door;
    const stand = [dx, Math.max(L.walk[2], dz + 0.9)];
    const hit = () => new THREE.Mesh(boxG(1.4, 2.2, 0.4), mat({ alpha: 0 }));
    if (o.first) group(L, dx, 0, dz, 0, {
      name, show: () => !seen(), stand,
      say: () => [...o.first, () => { f["in_" + to] = true; save(); renderExits(); setTimeout(() => goLevel(to, id), 0); }],
    }).add(hit());
    group(L, dx, 0, dz, 0, { name, go: to, show: seen, stand }).add(hit());
    L.entries[to] = [stand[0], stand[1] + 0.3];
    if (build) build(L, R, w, d);
  });
  sceneGoal(id, () => seen() ? o.goal[1] : o.goal[0]);
}

// An invisible clickable box, for things that are drawn some other way (or far away).
function clickSpot(L, x, y, z, w, h, d, hot) {
  const g = group(L, x, y, z, 0, hot);
  g.add(new THREE.Mesh(boxG(w, h, d), mat({ alpha: 0 })));
  return g;
}

// A ring of wavy flame spikes, like the painted sun on the EP cover: the Eye (190-mountaintop.js),
// and the cursed mirror as it entrances the princess (090-cursed-mirror.js). Draw it white to tint it.
function flameRingTex(seed, spikes, fill, edge) {
  return C(96, 96, (x) => {
    let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    x.beginPath();
    for (let i = 0; i <= spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2, out = i % 2 === 0;
      const rad = out ? 38 + r() * 9 : 24 + r() * 3;
      const px = 48 + Math.cos(a) * rad, py = 48 + Math.sin(a) * rad;
      if (i === 0) x.moveTo(px, py);
      else { const ca = a - Math.PI / (spikes * 2) * (out ? 0.6 : 1.4), cr = out ? rad * 0.82 : 30;
        x.quadraticCurveTo(48 + Math.cos(ca) * cr, 48 + Math.sin(ca) * cr, px, py); }
    }
    x.closePath(); x.fillStyle = fill; x.fill(); x.lineWidth = 2; x.strokeStyle = edge; x.stroke();
  }, false);
}
