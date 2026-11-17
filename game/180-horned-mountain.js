// 180-horned-mountain.js: Chapter XVII, The Arduous Climb of Horned Mountain.
// The mountain from the EP painting: a sheer grey crag ringed with mist, two horns of rock at the
// top, and the red Eye burning between them. The room is one tall cliff face. The camera follows
// the dwarf up it, one pitch at a time, looking down past his boots at the clouds.
//
// Climbing: click a hold to reach for it (only holds within an arm's reach work). Bad holds drop
// the dwarf back down a bit; nobody gets hurt. The hover name is how you read the rock.
//   Pitch 1, the lower face (ground to the broad ledge): read the rock.
//     Lichen grows slowly, so lichen-crusted rock hasn't moved in a century: solid.
//     Pale, fresh-broken rock has just come away: it crumbles.
//     The gorse tuft sits on loose grit with no roots: it rips out (a near-fall, and you keep the
//     gorse), and behind it is a deep crack, the only way up to the ledge.
//     Route: lichen knob, lichen crack, gorse (rips out), crack behind the gorse, broad ledge.
//   Pitch 2, the goat ledges (broad ledge to the narrow shelf): the rain has washed the colour out,
//     so every hold looks the same wet black. A mountain goat hops up and down the safe holds on
//     the beat of the song, and leaves pale hoof-scuffs where she lands. The juniper is rooted.
//     Route: scuffed hold, rooted juniper, scuffed hold, narrow shelf.
//   Pitch 3, the ram's shelf: a ram blocks the only gully to the summit and butts the dwarf back
//     along the shelf. Either throw it the gorse (it shoulders past to eat it), or go while the
//     song's gusts are blowing: the ram shuts its eyes and braces against each one. Then up the gully.
//
// The weather follows the song, and it's always worse higher up:
//   0:00  still, dusk.   0:19  the wind gets up.   1:23 (the swell)  rain.
//   2:04  a lull.        2:14  sleet, gusts on the big hits, lightning, the light failing.
//   3:06  it eases off, and then the song loops.
// From the broad ledge up it never drops below rain. The dwarf climbs slower as the storm builds
// and the more he's fallen.
// Coming back down from the mountaintop: morning, the storm gone, Wendeline's rope all the way down,
// goats grazing, and the ram on the summit, ready to butt heads.

const CLIMB = { storm: 0 };   // the storm level now, 0-3 (read by the goal line)

function climbHint() {
  const f = S.flags;
  if (f.back_hornedMountain) return [["Orrin", "A fine view. I've seen it before, of course."]];
  if (f.climbDone) return [["Orrin", "The top. Go on, dwarf. It's waiting for you."]];
  if (f.climb2) {
    if (f.ramLured || f.ramPassed) return [["Orrin", "The gully's clear. Up you go."]];
    return [["Orrin", "Rams will eat anything. Prickly things most of all."],
      f.saw_gust ? ["Orrin", "Or go when the wind does. It shuts its eyes when a gust hits."] : ["Orrin", "And watch it when the wind blows."]];
  }
  if (f.climb1) return f.scuff_w1 || f.scuff_w3
    ? [["Orrin", "See the pale scuffs? She's marked the way for you. Hoof to hoof."], ["Orrin", "And the juniper has roots. Roots you can trust."]]
    : [["Orrin", "The rain has washed the colour out of everything. You can't read the rock now."], ["Orrin", "But the goat can. Watch where she puts her feet."]];
  if (f.gorsePulled) return [["Orrin", "And there's your crack. The mountain hides its best holds behind its plants."]];
  if (f.saw_crumble || f.climbFalls) return [["Orrin", "Pale rock broke off lately. It will break again."],
    ["Orrin", "Lichen grows slowly. Where it grows, nothing has moved for a hundred years."], ["Orrin", "And bushes? Look for roots. No roots, no hold."]];
  return [["Orrin", "Read the rock before you trust it, dwarf. Colour. Cracks. Lichen. Moss."],
    ["Orrin", "Mountains are honest, if you know how to listen. Unlike people."]];
}

// ---- the mountain's own rock and earth (caveTex, 017-scene-helpers.js); the mountaintop (190) uses them too ----
// mtnRock: weathered grey crag, with layers, cracks and a few flecks of lichen. For the face, the horns, boulders.
caveTex("mtnRock", 128, "#86888e", ["#7a7c82", "#94969a", "#6e7076", "#8e8a86", "#a0a0a2"], "#44454c", "#b8b8bc", 2203,
  { strata: ["#6a6c72", "#9e9ea0", "#78756e"], bands: 9, glints: 14,
    spots: [[["#a6ae74", "#bab27a", "#949c66"], 7, 2], [["#b4864a", "#9c7842"], 4, 1.5]] });
// mtnFresh: pale, clean rock where a piece has just broken off: no lichen, sharp cracks. For the crumbling holds.
caveTex("mtnFresh", 64, "#c4beb4", ["#b8b2a8", "#d0cac0", "#aca69c", "#ccc4b6"], "#5a554e", "#ece6dc", 389, { glints: 10 });
// mtnWet: rock running with rain, dark and glinting. For pitch 2's wet holds.
caveTex("mtnWet", 64, "#5c606c", ["#50545e", "#686c78", "#464a54", "#5a5e6c"], "#262830", "#c4d4e8", 1471, { glints: 40 });
// mtnEarth: stony ground: dirt, scree and pebbles, a little moss. For the floor, the ledges' tops, grit.
caveTex("mtnEarth", 64, "#7a6a58", ["#6e5e4c", "#86745e", "#5e5042", "#8a7a66"], "#3e342a", "#a89a86", 577,
  { glints: 6, pebbles: ["#8e8c88", "#9c988e", "#7c7a74", "#a69e90"], pebbleLit: "#c8c4ba", pebbleN: 50,
    spots: [[["#5a6a34", "#4a5a2c", "#6a7a3a"], 4, 2.5], [["#54463a", "#4a3e32"], 6, 3]] });

chapterRoom("hornedMountain", {
  ch: 17, name: "Horned Mountain", outdoor: true, w: 12, d: 8,
  floor: "mtnEarth", floorColor: 0xb8b0a8,
  light: { amb: 0x8a7a80, dir: [0.5, -0.8, -0.4], dirCol: 0xb08060, pts: [] },
  fog: [0x6a5a6a, 12, 46],
  onEnter: [["", "The merchants' highway ends at the foot of Horned Mountain. There is no path. Only the cliff."],
    ["", "It goes up and up, grey and sheer, into the clouds. Above them, between two horns of rock, a red Eye burns."],
    ["Dwarf", "Every step of this whole long road, and there it is. Right. Up we go."],
    ["Sir Wendeline", "Up... that?"],
    ["Orrin", "Pick your holds with care, dwarf. Not all rock is good rock."]],
}, (L) => {
  const f = S.flags;
  const back = () => !!f.back_hornedMountain;
  const MAP = SONG_MAPS[17], DUR = MAP.dur;

  // ---- the shape of the cliff ----
  // The face leans back a little (1 in K). A climber at height v stands at z = zOf(v), and
  // L.groundY turns that z back into a height, so the engine's walking does the climbing.
  const Z0 = -0.6, K = 7, FWD = 0.16, REACH = 1.65, TILT = -Math.atan(1 / K);
  const faceZ = (v) => Z0 - v / K;
  const zOf = (v) => Z0 + FWD - v / K;
  const vOf = (z) => Math.max(0, (Z0 + FWD - z) * K);
  L.groundY = (x, z) => vOf(z);
  const clamp = (a, [lo, hi]) => Math.min(hi, Math.max(lo, a));
  const BASE_WALK = [-4.6, 4.6, Z0 + FWD, 2.4];
  L.walk = BASE_WALK.slice();

  // Ledges: places to stand, with a span along the face. Holds: one spot each.
  const LEDGES = {
    ground: { v: 0, span: [-4.6, 4.6] },
    L1: { v: 4.7, span: [-2.7, 2.7], name: "Broad ledge" },
    L2: { v: 9.5, span: [-2.3, 3.0], name: "Narrow shelf" },
    top: { v: 13.7, span: [-2.4, 3.0] },
  };
  const HOLDS = {
    a: { u: -1.0, v: 1.4, kind: "solid", look: "lichen", name: "Lichen-crusted knob" },
    b: { u: 0.9, v: 1.5, kind: "crumble", look: "pale", name: "Pale, fresh-broken knob" },
    c: { u: -1.7, v: 2.85, kind: "solid", look: "lichen", name: "Lichen-crusted crack" },
    d: { u: -0.2, v: 2.8, kind: "crumble", look: "pale", name: "Pale flake of rock" },
    e: { u: -0.9, v: 3.95, kind: "gorse", look: "gorse" },
    w1: { u: 0.5, v: 6.0, kind: "solid", look: "wet" },
    m1: { u: -1.1, v: 6.05, kind: "slick", look: "wet" },
    jn: { u: -0.4, v: 7.3, kind: "solid", look: "juniper", name: "Juniper, roots deep in a crack" },
    ht: { u: 1.4, v: 7.25, kind: "loose", look: "heather", name: "Heather on loose grit" },
    w3: { u: 0.6, v: 8.45, kind: "solid", look: "wet" },
    m3: { u: -1.6, v: 8.35, kind: "slick", look: "wet" },
    ice: { u: -0.5, v: 10.9, kind: "slick", look: "ice", name: "Glazed slab" },
  };
  const holdName = (id) => {
    const h = HOLDS[id];
    if (id === "e") return f.gorsePulled ? "Crack behind the gorse" : "Gorse tuft on loose grit";
    if (h.look === "wet") return f["scuff_" + id] ? "Hoof-scuffed hold" : "Wet hold";
    return h.name;
  };
  const ROPE_U = -2.65, GULLY_U = 2.7, RAM_U = 1.9, LURE_U = -0.7;
  const topLedge = () => f.climbDone ? "top" : f.climb2 ? "L2" : f.climb1 ? "L1" : "ground";

  // Debug checkpoints start the dwarf on the highest ledge he's reached.
  Object.defineProperty(L, "start", { configurable: true,
    get: () => { const id = topLedge(); return id === "ground" ? [-2.4, 1.4] : [id === "top" ? 0.6 : 0.2, zOf(LEDGES[id].v)]; } });
  L.entries.greenHall = [-3.0, 1.4];
  L.entries.mountaintop = [0.6, zOf(LEDGES.top.v)];
  L.player = addChar(L, PLAYER, ...L.start, 1.3);
  const P = L.player;

  // ---- pictures ----
  if (!SPR.goat) pixelSprite("goat", [
    "..........k.k...",
    "..........kkk...",
    ".........wwwww..",
    ".........wwwew..",
    "..ww.....wwwwwn.",
    ".wwwwwwwwwwwww..",
    ".wwwwwwwwwwwbb..",
    ".wwwwwwwwwwwb...",
    "..wwwwwwwwww....",
    "..w.w....w.w....",
    "..w.w....w.w....",
    "..k.k....k.k....",
  ], { w: "#d8d0c0", k: "#4a4038", e: "#1a1410", n: "#a07a6a", b: "#b0a898" });
  const ramRows = (eye) => [
    ".........hhhh.....",
    "........hh..hh....",
    "........h..h.hwww.",
    "........h.hh.hw" + eye + "wn",
    "..t.....hh..hhwww.",
    ".twwwwwwwhhhhwww..",
    ".wwwwwwwwwwwwwww..",
    ".wwwwwwwwwwwwwww..",
    ".wwwwwwwwwwwwww...",
    "..wwwwwwwwwwwww...",
    "..ll.ll.....ll.ll.",
    "..ll.ll.....ll.ll.",
    "..kk.kk.....kk.kk.",
  ];
  const ramPal = { w: "#9a8a74", t: "#9a8a74", h: "#d8c090", e: "#1a1410", n: "#4a3a2e", l: "#5a4a3a", k: "#2a2018", s: "#6a5a48" };
  if (!SPR.ram) pixelSprite("ram", ramRows("e"), ramPal);
  if (!SPR.ramShut) pixelSprite("ramShut", ramRows("s"), ramPal);
  // A ring of wavy flame spikes around the Eye, like the painted sun on the EP cover.
  const flameTex = (seed, spikes, fill, edge) => C(64, 64, (x) => {
    let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    x.beginPath();
    for (let i = 0; i <= spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2, rad = i % 2 === 0 ? 26 + r() * 5 : 16 + r() * 2;
      const px = 32 + Math.cos(a) * rad, py = 32 + Math.sin(a) * rad;
      if (i === 0) x.moveTo(px, py); else x.lineTo(px, py);
    }
    x.closePath(); x.fillStyle = fill; x.fill(); x.lineWidth = 2; x.strokeStyle = edge; x.stroke();
  }, false);
  const eyeTex = C(32, 20, (x) => {
    x.fillStyle = "#3a0e08"; x.beginPath(); x.ellipse(16, 10, 15, 9, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#f0dca0"; x.beginPath(); x.ellipse(16, 10, 13, 7, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#c88a28"; x.beginPath(); x.arc(16, 10, 6, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#3a4a5a"; x.fillRect(15, 6, 2, 8);
  }, false);
  // Patchy cloud: white blobs on nothing, so the see-through gaps are hard-edged like the rest.
  const mistTex = C(64, 64, (x) => {
    x.fillStyle = "#fff";
    for (let i = 0; i < 46; i++) { x.beginPath(); x.arc(rnd() * 64, rnd() * 64, 3 + rnd() * 7, 0, Math.PI * 2); x.fill(); }
  }, false);

  // ---- the cliff face ----
  const rockM = mat({ map: T.mtnRock, color: 0x9a9aa2, rep: [6.5, 3.9] });
  const faceG = planeG(26, 15.6 * Math.hypot(1, 1 / K)); faceG.rotateX(TILT);
  put(L, faceG, rockM, 0, 0, Z0);
  const stone = (c, em, tex) => mat({ map: tex || T.mtnRock, color: c, em: em || 0 });   // crag rock
  const fresh = (c, em) => stone(c, em, T.mtnFresh), wet = (c, em) => stone(c, em, T.mtnWet), earth = (c, em) => stone(c, em, T.mtnEarth);
  const darkRock = stone(0x5a5a68), midRock = stone(0x7a7a88);
  // Strata: thin dark seams across the face, broken into uneven runs that tilt and step, as bedding does.
  const seamM = mat({ color: 0x3a3a46 });
  let seamS = 97; const sr = () => (seamS = (seamS * 16807) % 2147483647) / 2147483647;   // own random numbers, so nothing else moves
  [1.0, 2.2, 3.5, 5.3, 6.6, 8.0, 10.2, 11.5, 12.8].forEach((v, i) => {
    for (let u = -13 + sr() * 2; u < 13;) {
      const len = 1.2 + sr() * 3.4, y = v + (sr() - 0.5) * 0.16;
      const seam = put(L, boxG(len, 0.04 + sr() * 0.04, 0.05), seamM, u + len / 2, y, faceZ(y) + 0.02);
      seam.rotation.z = (i % 3 - 1) * 0.03 + (sr() - 0.5) * 0.08;
      u += len + 0.3 + sr() * 1.4;
    }
  });
  // Buttresses either side of the climbing line, so it reads as a gully up a great crag.
  for (let v = 0; v < 14; v += 1.1) [-1, 1].forEach((s) => {
    const r = 0.9 + rnd() * 0.9, u = s * (4.4 + rnd() * 2.4);
    put(L, new THREE.DodecahedronGeometry(r, 0), rnd() < 0.5 ? darkRock : midRock, u, v + rnd() * 0.6, faceZ(v) + r * 0.45, rnd() * 3);
  });
  // The summit: a plateau with a crown of jagged rock, and the two horns.
  const TOPV = LEDGES.top.v, topZ = faceZ(TOPV);
  put(L, boxG(26, 0.6, 7), earth(0xb0a8a0), 0, TOPV - 0.6, topZ - 3.5);
  [[-2.4, 1.4], [-1.5, 2.0], [-0.4, 1.2], [0.8, 1.8], [1.7, 1.1], [3.4, 1.6], [-3.6, 1.3]].forEach(([x, h], i) =>
    put(L, new THREE.ConeGeometry(0.45, h, 4).translate(0, h / 2, 0), i % 2 ? darkRock : midRock, x, TOPV, topZ - 1.6 - (i % 3) * 0.4, i));
  [-1, 1].forEach((s) => {
    const horn = group(L, s * 3.6, TOPV, topZ - 2.6);
    put(L, new THREE.ConeGeometry(1.2, 3.4, 6).translate(0, 1.7, 0).rotateZ(-s * 0.18), darkRock, 0, 0, 0, 0, null, horn);
    put(L, new THREE.ConeGeometry(0.65, 2.8, 6).translate(0, 1.4, 0).rotateZ(-s * 0.55), darkRock, s * 0.55, 3.0, 0, 0, null, horn);
  });
  // The Eye, between the horns.
  const eye = group(L, 0.2, TOPV + 3.6, topZ - 3.0, 0, {
    name: "The red Eye",
    get stand() { return [P.pos.x, P.pos.y]; },
    say: () => f.orrinGone ? [["", "The Eye has opened into a great golden flower. It doesn't watch any more. It just shines."]]
      : back() ? [["", "Up close, from the summit, the Eye looks almost like a flower bud wrapped in flame."]]
      : [["", "A great red Eye in a crown of flame, burning between the horns of the mountain."], ["", "The dwarf feels it look down at him. Then it looks away, as if not yet interested."]],
  });
  const flameM = mat({ map: flameTex(7, 13, "#b8281a", "#f08a2a"), em: 1, fog: 0.25, side: THREE.DoubleSide });
  const flame = put(L, planeG(3.0, 3.0).translate(0, -1.5, 0), flameM, 0, 0, -0.04, 0, null, eye);
  const flame2 = put(L, planeG(2.1, 2.1).translate(0, -1.05, 0), mat({ map: flameTex(31, 11, "#e0501e", "#ffc048"), em: 1, fog: 0.25, side: THREE.DoubleSide }), 0, 0, -0.02, 0, null, eye);
  put(L, planeG(1.2, 0.75).translate(0, -0.375, 0), mat({ map: eyeTex, em: 1, fog: 0.25, side: THREE.DoubleSide }), 0, 0, 0, 0, null, eye);
  if (f.orrinGone) { flameM.uniforms.uColor.value.set(0xffd860); }
  L.light.pts = [[[0.2, TOPV + 2.2, topZ - 1.5], 0xff5a20, 7]];

  // ---- far below, and far away ----
  // Forest and the merchants' highway winding off across the plain.
  scatter(L, 110, [-22, 22, 2.6, 18], (x, z) => {
    if (Math.abs(x) < 5.5 && z < 5) return;
    const h = 0.9 + rnd() * 1.4;
    put(L, new THREE.ConeGeometry(0.35 + rnd() * 0.25, h, 5).translate(0, h / 2, 0), mat({ color: rnd() < 0.5 ? 0x2a3a26 : 0x34462c }), x, 0, z);
  });
  const roadM = mat({ color: 0xb8a882 });
  [[-2.6, 2.4, 1.6, 0.3], [-3.6, 4.4, 3.0, -0.5], [-1.4, 6.8, 3.6, 0.6], [1.8, 9.2, 3.8, -0.4], [0.4, 12.6, 4.4, 0.5], [-2.8, 15.6, 4.0, -0.3]].forEach(([x, z, l, r]) =>
    put(L, floorG(0.5, l), roadM, x, 0.02, z, r));
  scatter(L, 14, [-5, 5, 0.6, 2.6], (x, z) => {
    if (Math.abs(x + 2.4) > 0.9) {
      const r = 0.2 + rnd() * 0.35;
      put(L, new THREE.DodecahedronGeometry(r, 0).translate(0, 0.2, 0), midRock, x, 0, z);
      if (r > 0.38 && x > -1.4) solidCircle(L, x, z, r * 0.85);   // the bigger boulders at the foot: walk round them (not by the company and the way back, whose spots must stay clear)
    }
  });
  // Cairns marking the goat track at the foot of the face, each one smaller, up toward the horns.
  cairn(L, 1.9, 0.15, 1.0);
  cairn(L, 3.0, -0.05, 0.9);
  cairn(L, 4.0, 0.0, 0.8);
  // The rest of the range, grey through the haze.
  [[-24, -30, 9, 13], [-12, -36, 8, 16], [12, -34, 9, 15], [26, -28, 8, 12], [-30, -12, 7, 9], [30, -14, 7, 10]].forEach(([x, z, r, h]) =>
    put(L, new THREE.ConeGeometry(r, h, 6).translate(0, h / 2, 0), mat({ color: 0x4a4656, fog: 0.6 }), x, 0, z));
  // Rings of mist round the crag, as in the painting. The hole in the middle keeps the climbing line clear.
  const mistM = mat({ map: mistTex, color: 0xd8d4dc, em: 0.55, alpha: 0.5, side: THREE.DoubleSide, fog: 0.5 });
  const mists = [0.6, 7.9, 12.1].map((y, i) => {
    const g = new THREE.RingGeometry(3.7 + i * 0.2, 13, 24, 1); g.rotateX(-Math.PI / 2);
    return put(L, g, mistM, 0, y, faceZ(y));
  });

  // ---- the holds ----
  const holdGroups = {};
  const crackM = mat({ color: 0x1a1a22 });
  function knob(g, color, em, r = 0.26, tex) { return put(L, new THREE.DodecahedronGeometry(r, 0), stone(color, em, tex), 0, 0.05, 0, 0, null, g); }
  function bush(g, cols, n, spread) {
    const b = new THREE.Group(); g.add(b);
    for (let i = 0; i < n; i++) put(L, new THREE.ConeGeometry(0.1, 0.42, 4).translate(0, 0.21, 0).rotateZ((i / (n - 1) - 0.5) * spread), mat({ color: cols[i % cols.length] }), 0, 0, 0.08, 0, null, b);
    return b;
  }
  function grit(g) { for (let i = 0; i < 6; i++) put(L, boxG(0.07, 0.06, 0.07), earth(0xd0c8b8), (i - 2.5) * 0.08, -0.06, 0.12 + (i % 2) * 0.04, i, null, g); }
  function lichen(g, y = 0.05) {
    [[-0.09, 0.12, 0xd8a030], [0.08, 0.02, 0xc8c040], [-0.02, -0.08, 0xe0b848], [0.11, 0.14, 0xd89030]].forEach(([x, yy, c]) =>
      put(L, boxG(0.08, 0.08, 0.03), mat({ color: c, em: 0.35 }), x, y + yy, 0.24, 0, null, g));
  }
  Object.entries(HOLDS).forEach(([id, h]) => {
    const g = group(L, h.u, h.v, faceZ(h.v) + 0.14, 0, {
      holdId: id,
      get name() { return holdName(id); },
      get stand() { return [P.pos.x, P.pos.y]; },
      show: id === "ht" ? () => !f.heatherPulled : undefined,
      run: () => tryHold(id),
    });
    holdGroups[id] = g;
    if (h.look === "lichen") { knob(g, 0x9a9aa4); lichen(g); }
    else if (h.look === "pale") {
      knob(g, 0xf0e0c4, 0.15, 0.26, T.mtnFresh);
      const c1 = put(L, boxG(0.03, 0.34, 0.03), crackM, 0.02, -0.12, 0.25, 0, null, g); c1.rotation.z = 0.5;
      const c2 = put(L, boxG(0.03, 0.22, 0.03), crackM, -0.06, -0.04, 0.25, 0, null, g); c2.rotation.z = -0.7;
      put(L, boxG(0.06, 0.05, 0.06), fresh(0xf0e0c4), 0.12, -0.24, 0.2, 0, null, g);
    } else if (h.look === "wet") {
      knob(g, 0x6a6e80, 0.12, 0.26, T.mtnWet);
      put(L, boxG(0.03, 0.18, 0.03), mat({ color: 0x8aa0c0, em: 0.5 }), 0.06, -0.3, 0.2, 0, null, g);   // a drip
      g.userData.scuff = put(L, boxG(0.22, 0.05, 0.04), mat({ color: 0xe8e0d0, em: 0.5 }), 0, 0.27, 0.12, 0, null, g);
    } else if (h.look === "gorse") {
      g.userData.bush = bush(g, [0x6a7a2a, 0x5a6a22, 0x7a8a30], 7, 2.2);
      [[-0.12, 0.3], [0.1, 0.36], [0.02, 0.22], [0.16, 0.18]].forEach(([x, y]) => put(L, boxG(0.06, 0.06, 0.06), mat({ color: 0xf0c020, em: 0.6 }), x, y, 0.16, 0, null, g.userData.bush));
      grit(g);
      const crack = new THREE.Group(); g.add(crack); g.userData.crack = crack;
      put(L, boxG(0.34, 0.9, 0.03), fresh(0xd8d0c0, 0.25), 0, -0.2, 0.05, 0, null, crack);   // pale broken rim, so the dark slot stands out
      put(L, boxG(0.2, 0.8, 0.05), mat({ color: 0x07070c }), 0, -0.2, 0.08, 0, null, crack);
      put(L, boxG(0.42, 0.09, 0.12), fresh(0xc0b8a4, 0.2), 0, -0.2, 0.13, 0, null, crack);
      lichen(crack, 0.0);
    } else if (h.look === "juniper") {
      [[-0.14, 0.1], [0.12, 0.14], [0, 0.28]].forEach(([x, y]) => put(L, new THREE.DodecahedronGeometry(0.18, 0), mat({ color: 0x2a4a30 }), x, y, 0.1, 0, null, g));
      const root = put(L, boxG(0.07, 0.4, 0.06), mat({ color: 0x6a4a2a }), 0.02, -0.34, 0.08, 0, null, g); root.rotation.z = 0.3;
      put(L, boxG(0.1, 0.5, 0.04), crackM, 0.06, -0.4, 0.02, 0, null, g);
    } else if (h.look === "heather") {
      g.userData.bush = bush(g, [0x9a4a8a, 0x7a3a6a, 0xb05aa0], 6, 2.0);
      grit(g);
    } else if (h.look === "ice") {
      put(L, boxG(1.4, 1.0, 0.06), mat({ color: 0xb8e0f4, em: 0.45, alpha: 0.75 }), 0, -0.3, 0.02, 0, null, g);
      knob(g, 0x9ab8d0, 0.3, 0.2, T.mtnWet);
    }
  });
  // The ledges.
  ["L1", "L2"].forEach((id) => {
    const l = LEDGES[id], w = l.span[1] - l.span[0] + 0.8, mid = (l.span[0] + l.span[1]) / 2;
    const g = group(L, mid, l.v, faceZ(l.v), 0, {
      name: l.name, get stand() { return [P.pos.x, P.pos.y]; }, run: () => tryLedge(id),
    });
    put(L, boxG(w, 0.34, 0.6), stone(0xa4a2ac), 0, -0.2, 0.2, 0, null, g);   // a lighter slab than the face, so it stands out
    put(L, boxG(w - 0.2, 0.05, 0.7), earth(0xf0e8e0, 0.2), 0, -0.09, 0.22, 0, null, g);   // a pale lit lip of earth and grit, so the ledge reads as somewhere to stand
    put(L, boxG(w - 0.3, 0.06, 0.08), mat({ color: 0x2a2a32 }), 0, -0.3, 0.5, 0, null, g);
  });
  // The gully to the summit: a dark cleft with chockstones jammed in it.
  const gully = group(L, GULLY_U, LEDGES.L2.v, faceZ(LEDGES.L2.v) + 0.05, 0, {
    name: "Gully to the summit", get stand() { return [P.pos.x, P.pos.y]; }, run: () => tryGully(),
  });
  {
    const gv = TOPV - LEDGES.L2.v, gg = boxG(0.7, gv * Math.hypot(1, 1 / K), 0.04); gg.rotateX(TILT);
    put(L, gg, mat({ color: 0x16161e }), 0, 0, 0, 0, null, gully);
    [0.9, 1.9, 2.9, 3.7].forEach((y, i) => put(L, new THREE.DodecahedronGeometry(0.2, 0), midRock, (i % 2 - 0.5) * 0.2, y, -y / K + 0.12, i, null, gully));
  }

  // Sir Wendeline's rope, fixed at the highest ledge reached.
  const rope = group(L, ROPE_U, 0, faceZ(0) + 0.22, 0, {
    name: "Sir Wendeline's rope", show: () => !!f.climb1 || back(),
    get stand() { return [P.pos.x, P.pos.y]; }, run: () => ropeAct(),
  });
  rope.rotation.x = TILT;
  const ropeLine = put(L, boxG(0.05, 1, 0.05), mat({ color: 0xc8a868 }), 0, 0, 0, 0, null, rope);
  const ropeHit = put(L, boxG(0.5, 1, 0.1), mat({ alpha: 0 }), 0, 0, 0, 0, null, rope);

  // ---- the ways out ----
  exitPost(L, -3.8, 1.0, { name: "Path to the green king's hall", go: "greenHall", show: () => onGround(), stand: [-3.4, 1.2] }, "GREEN KING'S HALL");
  const upPost = exitPost(L, 2.4, zOf(TOPV) - 0.3, {
    name: "Path to the mountaintop", go: "mountaintop", show: () => !!f.climbDone,
    get stand() { return [P.pos.x, P.pos.y]; },
    run: () => here().id === "top" ? goLevel("mountaintop", L.id)
      : glide([...ropeSteps("top")], () => goLevel("mountaintop", L.id)),
  }, "MOUNTAINTOP");
  upPost.position.y = TOPV;
  // A look over the edge from the top (a small bonus, any time you're up there).
  group(L, -1.2, TOPV, zOf(TOPV) + 0.25, 0, {
    name: "Edge of the summit", show: () => !!f.climbDone, get stand() { return [P.pos.x, P.pos.y]; },
    say: () => here().id !== "top" ? [["Dwarf", "I'll look over the edge when I'm on top of it."]]
      : [["", "The dwarf drops a pebble over the edge and listens."], ["", "..."], ["", "......"], ["Dwarf", "I'm going to stop listening now."]],
  });

  // ---- the company ----
  const { knight, wizard } = company(L, {
    w: [-2.8, 1.1], o: [-2.0, 1.7],
    wSay: () => back() ? [["Sir Wendeline", "It's beautiful up here in the sun. I didn't look, on the way up. I couldn't."]]
      : f.climbDone ? [["Sir Wendeline", "I'm not looking down. I'm not looking down."]]
      : f.climb2 ? [["Sir Wendeline", "Shall I challenge it? I will. Say the word."], ["Dwarf", "It'll butt you off the mountain."], ["Sir Wendeline", "...Then don't say the word."]]
      : f.climb1 ? [["Sir Wendeline", "I'll mind the rope. Go on, friend. Mind your beard."]]
      : [["Sir Wendeline", "I'm right behind you, friend. Well. Below you."]],
    oSay: climbHint,
  });
  [knight, wizard].forEach((c) => Object.defineProperty(c.body.userData.hot, "stand", { configurable: true, get: () => [P.pos.x, P.pos.y] }));
  wizard.show = () => !(back() && f.revealed);
  wizard.body.userData.hot.show = wizard.show;
  const SPOTS = { ground: [[-2.8, 1.1], [-2.0, 1.7]], L1: [[-2.3, 4.7], [-1.8, 4.7]], L2: [[-2.0, 9.5], [-1.5, 9.5]], top: [[-0.4, TOPV], [0.1, TOPV]] };
  function placeCompany() {
    const s = SPOTS[topLedge()], id = topLedge();
    [knight, wizard].forEach((c, i) => { c.target = null; c.pos.set(s[i][0], id === "ground" ? s[i][1] : zOf(s[i][1])); });
  }
  placeCompany();

  // ---- the goats and the ram ----
  // The goat's way up pitch 2, hold to hold: the broad ledge, w1, the juniper, w3, the shelf.
  const GOAT_PATH = [[2.3, 4.7], [0.5, 6.0], [-0.4, 7.3], [0.6, 8.45], [1.6, 9.5]];
  const goatSeq = (k) => { k %= 28; return k < 8 ? 0 : k < 16 ? Math.min(4, 1 + ((k - 8) >> 1)) : k < 22 ? 4 : 4 - (1 + ((k - 22) >> 1)); };
  const goat = addChar(L, "goat", 2.3, zOf(4.7), 0.7, {
    name: "Mountain goat", get stand() { return [P.pos.x, P.pos.y]; },
    say: () => back() ? [["", "The goat is grazing on the ledge, in the sun. She doesn't look up."]]
      : [["", "The goat chews, and watches the dwarf with her strange sideways eyes."], ["", "Baa."]],
  }, "Goat");
  goat.show = () => back() || (!!f.climb1 && !f.climb2);
  goat.body.userData.hot.show = goat.show;
  const kid = addChar(L, "goat", 2.0, zOf(4.7), 0.45, {
    name: "Goat kid", show: () => back(), get stand() { return [P.pos.x, P.pos.y]; },
    say: [["", "A goat kid, all legs. It bounces straight up in the air, for no reason at all."], () => (kid.hopT = 0.3)],
  }, "Goat");
  kid.show = back;
  let goatIdx = 0;
  if (back()) { goat.pos.set(1.6, zOf(4.7)); kid.pos.set(2.3, zOf(4.7)); kid.face = -1; }

  const ram = addChar(L, "ram", back() ? 1.9 : f.ramLured ? LURE_U : RAM_U, zOf(back() ? TOPV : LEDGES.L2.v), 1.0, {
    name: "Ram", get stand() { return [P.pos.x, P.pos.y]; },
    say: () => back() ? ramBonus()
      : f.ramLured ? [["", "The ram is busy with the gorse. Very busy."]]
      : f.ramPassed ? [["", "The ram still hasn't noticed that the dwarf got past."]]
      : bracing() ? [["", "The ram has its eyes screwed shut against the wind."]]
      : [["", "A great shaggy ram, with horns curled like cartwheels. It is standing exactly where the dwarf needs to go."], ["", "It chews, and stares, and doesn't blink."]],
    use: { gorse: () => lure() },
  }, "Ram");
  ram.face = -1;
  const ramBlocking = () => !back() && !f.ramLured && !f.ramPassed;

  // ---- where the dwarf is ----
  function here() {
    const p = P.pos, v = vOf(p.y);
    for (const [id, h] of Object.entries(HOLDS)) if (Math.abs(h.v - v) < 0.15 && Math.abs(h.u - p.x) < 0.15) return { id, hold: true, u: h.u, v: h.v };
    let best = "ground", bd = 1e9;
    for (const [id, l] of Object.entries(LEDGES)) { const d = Math.abs(l.v - v); if (d < bd) { bd = d; best = id; } }
    return { id: best, ledge: true, u: p.x, v: LEDGES[best].v, span: LEDGES[best].span };
  }
  function onGround() { return vOf(P.pos.y) < 0.05; }

  // ---- moving: a list of [u, v, seconds] steps, with input held while he moves ----
  let moving = false;
  function glide(steps, done) {
    moving = true; busy = true;
    const step = () => {
      if (!steps.length) { moving = false; busy = false; P.speed = DBG.fastWalk ? 9.6 : 2.4; renderExits(); if (done) done(); return; }
      const [u, v, secs] = steps.shift(), t = new THREE.Vector2(u, zOf(v));
      P.speed = Math.max(0.02, t.distanceTo(P.pos) / Math.max(0.05, DBG.fastWalk ? secs / 4 : secs));
      P.target = t; P.onArrive = step;
    };
    step();
  }
  // Slower as the storm builds, and the more he's fallen.
  const climbSecs = () => 0.6 * (1 + 0.2 * CLIMB.storm) * (1 + 0.07 * Math.min(f.climbFalls || 0, 5));
  const shuffle = (cur, u) => Math.abs(u - P.pos.x) > 0.05 ? [[u, cur.v, Math.abs(u - P.pos.x) / (cur.v ? 1.4 : 2.4)]] : [];

  function tooFar(id) {
    const h = HOLDS[id], look = h.look === "wet" && f["scuff_" + id] ? "scuff" : id === "e" && f.gorsePulled ? "lichen" : h.look;
    const lines = {
      lichen: "Lichen on it. Good old rock. But I can't reach it from here.",
      pale: "Pale rock, fresh broken. I wouldn't trust it. Can't reach it anyway.",
      wet: "Wet and black. Could be good rock, could be moss. Too far, anyway.",
      scuff: "Hoof-scuffed. The goat trusted it. Too far from here, though.",
      juniper: "A juniper, roots right down in the rock. Too far to reach.",
      gorse: "A bush, sitting on loose grit. Too far to reach.",
      heather: "Heather, sitting on loose grit. Too far to reach.",
      ice: "Ice. All glazed over. Too far, anyway.",
    };
    return [["Dwarf", lines[look]], ["Dwarf", "Dwarf arms."]];
  }

  function tryHold(id) {
    if (moving) return;
    if (back()) return say([["Dwarf", "I've climbed it once. Once is plenty. I'll take the rope."]]);
    const h = HOLDS[id], cur = here();
    if (cur.id === id) return say([["Dwarf", "I'm on it."]]);
    if (cur.id === "top") return say([["Dwarf", "Down there? I'll take the rope, thanks."]]);
    const cu = cur.ledge ? clamp(h.u, cur.span) : cur.u;
    if (Math.hypot(h.u - cu, h.v - cur.v) > REACH) return say(tooFar(id));
    glide([...shuffle(cur, cu), [h.u, h.v, climbSecs()]], () => arriveAt(id, cur));
  }
  function tryLedge(id) {
    if (moving) return;
    const l = LEDGES[id], cur = here();
    if (cur.id === id) return say([["Dwarf", "I'm on it. It's the nicest thing on this mountain."]]);
    if (cur.v > l.v) return say([["Dwarf", "Down? I'm going up. If I want down, there's the rope."]]);
    const u = clamp(cur.u, l.span);
    if (l.v - cur.v > REACH) return say([["Dwarf", "Too far. Dwarf arms."]]);
    glide([[u, l.v, climbSecs()]], () => reachLedge(id));
  }

  // ---- falling, and the funny bits ----
  const debris = [];
  function crumble(at) {
    for (let i = 0; i < 6; i++) {
      const m = put(L, boxG(0.08, 0.07, 0.08), stone(0xe8d4b4), at.x + (rnd() - 0.5) * 0.3, at.y, at.z + 0.2, rnd() * 3);
      debris.push({ m, vx: (rnd() - 0.5) * 1.2, vy: 0.5 + rnd(), t: 0 });
    }
  }
  const REACT = [
    [["Sir Wendeline", "Friend! Are you hurt?"], ["Dwarf", "Only my pride. And my knees."]],
    [["Orrin", "Look before you grab, dwarf. The rock always tells you."]],
    [["Sir Wendeline", "I'd have caught you! I was nearly ready."]],
    [],
  ];
  const once = (k, a, b) => { if (f["saw_" + k]) return b; f["saw_" + k] = true; return a; };
  function fall(toU, toV, lines) {
    f.climbFalls = (f.climbFalls || 0) + 1; save();
    const react = REACT[(f.climbFalls - 1) % REACT.length];
    P.hopT = 0.3;
    say([...lines, ...react]);
    glide([[toU, toV, 0.9]]);
  }
  function ledgeBelow(v) { return v > LEDGES.L2.v ? "L2" : v > LEDGES.L1.v ? "L1" : "ground"; }
  function arriveAt(id, from) {
    const h = HOLDS[id], below = LEDGES[ledgeBelow(h.v)], bu = clamp(h.u, below.span);
    const pick = (list) => list[(f.climbFalls || 0) % list.length];
    if (h.kind === "crumble") {
      crumble(holdGroups[id].position);
      return fall(bu, below.v, once("crumble",
        [["", "The knob comes away in the dwarf's hand with a dry crack."], ["", "He slithers back down the rock on his belly, beard first."], ["Dwarf", "Pale rock. Freshly broken. Of course it broke again."]],
        pick([[["", "Crack. Down he goes again, in a little shower of pale grit."]],
          [["", "The rock crumbles like old cheese. The dwarf slides back down."], ["Dwarf", "Pale means fresh-broken. I know. I know."]]])));
    }
    if (h.kind === "slick" && id === "ice") {
      return fall(bu, below.v, once("ice",
        [["", "The dwarf slaps a hand onto the slab. It's glazed with ice, smooth as glass."], ["", "He slides back down onto the shelf with a squeak."], ["Dwarf", "No. Nobody's climbing that."]],
        [["", "Squeak. Back onto the shelf."]]));
    }
    if (h.kind === "slick") {
      return fall(bu, below.v, once("slick",
        [["", "His boot finds the hold. The hold is moss, under rainwater."], ["", "His feet shoot out, and he skids all the way back down to the ledge."], ["Dwarf", "Moss. Under all that wet, it was moss."]],
        pick([[["", "Moss again. Whoosh. Back to the ledge."]], [["", "The dwarf slides down the wet rock like an otter, but much less happy."]]])));
    }
    if (h.kind === "loose") {   // the heather
      f.heatherPulled = true; save();
      carry(holdGroups.ht.userData.bush);
      return fall(bu, below.v, [["", "The dwarf grabs the heather. It comes out of the grit with no roots at all."],
        ["", "He slides all the way back to the ledge, clutching a bunch of heather like a bridegroom."],
        () => drop(), ["Dwarf", "No roots. I knew that. My hand didn't."]]);
    }
    if (h.kind === "gorse" && !f.gorsePulled) {
      f.gorsePulled = true; save();
      crumble(holdGroups.e.position);   // a puff of grit where the gorse was
      carry(holdGroups.e.userData.bush);
      f.climbFalls = (f.climbFalls || 0) + 1; save();
      say([["", "The dwarf grabs the gorse. It pops out of the rock like a cork from a bottle."],
        ["", "He windmills, hugging a prickly bush, and slides back down to the crack below."],
        ["Dwarf", "Ow. Ow. No roots at all. It was just sitting in the grit."],
        () => drop(), ...take("gorse"),
        ["", "Where the gorse was, there's a deep, clean crack in the rock. Above it, a broad ledge juts out."],
        ["Dwarf", "Now that's a handhold."]]);
      return glide([[from.u, from.v, 0.9]]);
    }
    // A good hold.
    if (id === "a") say(once("solid", [["", "Rough and dry, crusted with orange lichen. It doesn't budge."], ["Dwarf", "Lichen grows slow. Where it grows, nothing's moved in a hundred years."]], []));
    else if (id === "e") say(once("crackHold", [["Dwarf", "Deep and clean. Lovely."]], []));
    else if (id === "jn") say(once("juniper", [["", "The juniper's roots go deep into a crack. It takes his whole weight without a creak."]], []));
    else if (f["scuff_" + id]) say(once("scuffHold", [["Dwarf", "Where a goat goes, a dwarf can follow. Slowly."]], []));
  }
  // The bush comes with him, down the face, then he lets go of it.
  let carried = null;
  function carry(b) { carried = b; P.root.attach(b); b.position.set(0.25, 0.75, 0.1); }
  function drop() { if (carried) carried.visible = false; carried = null; }

  // ---- the ledges ----
  function reachLedge(id) {
    if (id === "L1" && !f.climb1) {
      f.climb1 = true; f.stormSaid = Math.max(f.stormSaid || 0, 2); save();
      return say([["", "The dwarf rolls onto a broad ledge and lies there a moment. The ground is a long way down already."],
        ["", "Orrin is sitting at the end of the ledge, dusting off his robe. Nobody saw him climb."],
        () => { [knight, wizard].forEach((c) => (c.hopT = 0.3)); placeCompany(); },
        ["Dwarf", "How did you get up here?"],
        ["Orrin", "Practice."],
        ["", "Sir Wendeline scrambles up after them and ties a rope round a spike of rock."],
        ["Sir Wendeline", "There. A way down if we need it. And a way up, for whoever falls."],
        ["", "Then the rain comes. Cold, hard rain, straight off the peak. Every hold above them turns the same wet black."],
        ["Dwarf", "Lovely. Now I can't read any of it."],
        ["", "A mountain goat steps out at the far end of the ledge, chewing. She looks at the dwarf as if he were very stupid."]]);
    }
    if (id === "L2" && !f.climb2) {
      f.climb2 = true; save();
      return say([["", "The dwarf drags himself onto a narrow shelf, high on the face. The clouds are below him now."],
        ["", "The goat has gone on ahead. Something else is waiting here."],
        ["", "A ram. A huge one, with horns curled like cartwheels. It stands between the dwarf and the only gully to the top."],
        ["Dwarf", "Excuse me."],
        ["", "The ram lowers its head. It does not excuse him."],
        () => { placeCompany(); renderExits(); },
        ["", "Sir Wendeline comes up the rope. Orrin is just behind her, not even out of breath."],
        ["Sir Wendeline", "Leave this to me. I'll challenge it!"],
        ["Orrin", "It's a sheep, Wendeline."]]);
    }
  }

  // ---- the rope: up to the highest ledge reached, or back down to the foot ----
  function ropeSteps(to) {
    const cur = here(), l = LEDGES[to], u = ROPE_U + 0.35;
    return [...(cur.ledge ? shuffle(cur, u) : [[u, cur.v, 0.5]]), [u, l.v, 0.4 + Math.abs(l.v - cur.v) * 0.18]];
  }
  function ropeAct() {
    if (moving) return;
    const top = topLedge(), cur = here();
    if (cur.id === top || (cur.ledge && cur.v >= LEDGES[top].v)) {
      return say([["", "Sir Wendeline's rope runs all the way down to the foot of the cliff."],
        { choices: [
          ["Climb down to the foot", () => { glide([...ropeSteps("ground"), [-2.0, 0, 0.5]]); return []; }],
          ["Stay up here", () => [["Dwarf", "I didn't climb all this way to climb all the way down."]]],
        ] }]);
    }
    glide(ropeSteps(top), () => say(once("rope", [["", "Hand over hand, up Sir Wendeline's rope."], ["Dwarf", "Much better. Why didn't we do this the whole way?"], ["Sir Wendeline", "Someone has to go first, friend."]], [])));
  }

  // ---- the ram ----
  let gustUntil = -1;
  const bracing = () => ramBlocking() && gustUntil > 0;
  function lure() {
    if (!has("gorse")) return [];
    if (here().id !== "L2") return [["Dwarf", "I'll need to be on its shelf to throw it anything."]];
    if (!ramBlocking()) return [["Dwarf", "It's out of the way already. I'll keep my gorse."]];
    return [["Dwarf", "Here, ram. Look. Lovely gorse."],
      ["", "The dwarf tosses the gorse back along the shelf, behind him."],
      () => { remove("gorse"); f.ramLured = true; save(); ram.speed = 1.6; ram.target = new THREE.Vector2(LURE_U, zOf(LEDGES.L2.v)); },
      ["", "The ram's ears go up. It shoulders past the dwarf, nearly flattening him against the rock, and starts to munch."],
      ["Dwarf", "Enjoy it. You earned it. I didn't."],
      ["Orrin", "Clever dwarf. Very clever. I'm glad you're on our side."]];
  }
  function tryGully() {
    if (moving) return;
    const cur = here();
    if (cur.id === "top") return say([["Dwarf", "Down the gully? The rope's easier."]]);
    if (cur.id !== "L2") return say([["Dwarf", "The gully starts from the narrow shelf. I'm not there yet."]]);
    if (!ramBlocking()) return glide([...shuffle(cur, GULLY_U), ...gullySteps()], summit);
    // Up to the ram, then see what it's doing when he gets there.
    glide([...shuffle(cur, RAM_U - 0.55)], () => {
      if (bracing()) {
        f.ramPassed = true; save();
        say([["", "The gust howls across the face. The ram has its eyes screwed shut, braced against it."],
          ["", "The dwarf squeezes along the rock behind it, belly in, beard in, and reaches the gully."],
          ["Dwarf", "Didn't even notice. Good ram."]]);
        return glide([[GULLY_U, LEDGES.L2.v, 0.6], ...gullySteps()], summit);
      }
      ram.hopT = 0.3; P.hopT = 0.3;
      f.ramButts = (f.ramButts || 0) + 1; save();
      say(f.ramButts === 1
        ? [["", "The dwarf edges along the shelf toward the gully. The ram watches him come."],
          ["", "Then it lowers its head, trots forward quite politely, and butts him in the belly."],
          ["", "The dwarf sails back along the shelf and ends up dangling off the edge by his fingers."],
          ["", "Sir Wendeline hauls him back up by the hood."],
          ["Dwarf", "...It's very strong."]]
        : [[["", "Bonk. Back along the shelf he goes."]],
          [["", "The ram butts him again. It seems to be enjoying this."]],
          [["", "Bonk. The ram doesn't even look sorry."], ["Sir Wendeline", "Feed it something, friend! Or wait till it isn't looking!"]]][f.ramButts % 3]);
      glide([[-1.0, LEDGES.L2.v, 0.5]]);
    });
  }
  const gullySteps = () => [[GULLY_U, 11.6, climbSecs() * 1.6], [GULLY_U - 0.2, TOPV, climbSecs() * 1.6], [1.2, TOPV, 0.6]];
  function summit() {
    f.climbDone = true; save(); renderExits();
    say([["", "The dwarf squirms up the gully, chockstone by chockstone, and hauls himself over the lip."],
      ["", "He lies on his back, breathing hard. Below him the clouds have closed over the whole road. Every mile of it."],
      ["Dwarf", "...Up. I'm up."],
      () => placeCompany(),
      ["", "Sir Wendeline comes up the rope, hand over hand. Orrin is already there, somehow, gazing at the Eye."],
      ["Sir Wendeline", "You did it! Well. We did it. Mostly you."],
      ["Orrin", "Horned Mountain. And the Eye, so close now."],
      ["Orrin", "After you, dwarf. You've earned it. It's you it wants to see."]]);
  }
  // Coming back: the ram sunning himself on the summit, up for a game.
  function ramBonus() {
    if (here().id !== "top") return [["", "The ram is up on the summit, sunning himself."]];
    if (f.ramButted) return [["", "The ram gives the dwarf a long, smug look."]];
    return [["", "The ram looks the dwarf up and down. Then it lowers its horns, just a little. An invitation."],
      { choices: [
        ["Butt heads with it", () => [["", "The dwarf pulls down his hood, takes a run at it, and..."],
          () => { P.hopT = 0.3; ram.hopT = 0.3; },
          ["", "CLONK."],
          ["", "The dwarf sits down very suddenly. The ram hasn't moved."],
          ["Dwarf", "Dwarves have hard heads. Rams have harder ones."],
          ["Sir Wendeline", "Best of three?"], flag("ramButted")]],
        ["Leave it be", () => [["Dwarf", "Another time, ram."]]],
      ] }];
  }

  // ---- the weather ----
  // Song level: 0 still, 1 wind, 2 rain, 3 sleet.
  const songLevel = (t) => t < 19 ? 0 : t < 82.8 ? 1 : t < 124 ? 2 : t < 134 ? 1 : t < 186 ? 3 : 1;
  const FLOOR = [0, 2, 2, 2];   // it's always raining above the broad ledge
  const GUSTS = [], FLASHES = [];
  { let lg = -99, lf = -99;
    MAP.hits.forEach((t) => {
      const lv = songLevel(t);
      if (lv >= 2 && t - lg >= (lv >= 3 ? 3.5 : 5.5)) { GUSTS.push(t); lg = t; }
      if (lv >= 3 && t - lf >= 2.5) { FLASHES.push(t); lf = t; }
    }); }
  const drops = [];
  const dropM = mat({ color: 0xb0c0d8, em: 0.7, alpha: 0.6 }), dropG = boxG(0.025, 1, 0.025);
  for (let i = 0; i < 170; i++) { const m = put(L, dropG, dropM, 0, -50, 0); m.visible = false; drops.push({ m, x: rnd(), y: rnd(), z: rnd(), s: 0.7 + rnd() * 0.6 }); }
  const DUSK = { amb: new THREE.Color(0x9a8a90), dir: new THREE.Color(0xc09070), fog: new THREE.Color(0x7a6a7c) };
  const DARK = { amb: new THREE.Color(0x2e2e40), dir: new THREE.Color(0x1a1a2a), fog: new THREE.Color(0x15141e) };
  const MORNING = { amb: new THREE.Color(0xb0b0bc), dir: new THREE.Color(0xf0d8a0), fog: new THREE.Color(0xa8bcd0) };
  const WHITE = new THREE.Color(0xd8e0ff), cAmb = new THREE.Color(), cFog = new THREE.Color();
  let stormVis = 0, flash = 0, wind = 0;

  // ---- the song clock: the music's own time when it's playing, otherwise a stand-in clock ----
  L.songT = 0; L.seek = null;
  let seekWait = 0, prevT = 0;
  const clock = (dt) => {
    const a = MUSIC.el, playing = MUSIC.ch === 17 && !MUSIC.next && !a.paused && a.currentTime > 0;
    if (L.seek != null) {
      L.songT = L.seek;
      if (playing) { songSeek(L.seek); L.seek = null; seekWait = 0; }
      else if ((seekWait += dt) > 3) { L.seek = null; seekWait = 0; }
      return L.songT;
    }
    L.songT = playing ? a.currentTime : (L.songT + dt) % DUR;
    return L.songT;
  };
  const beatAt = (t) => { let lo = 0, hi = MAP.beats.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (MAP.beats[m] <= t) lo = m; else hi = m - 1; } return lo; };

  // ---- the camera: frames one pitch at a time, a little above the dwarf, looking down past his boots ----
  const FRAME_V = [2.5, 7.2, 11.6, 14.6];
  const stageOfV = (v) => v < 4.6 ? 0 : v < 9.4 ? 1 : v < 13.6 ? 2 : 3;
  const look = new THREE.Vector3(0, 2.2, 0);
  let ease = 0.06, lastP = null;
  L.cams.length = 0;   // drop chapterRoom's fixed camera, or it is the one that gets used and the follow camera never runs
  cam(L, [0, 4, 8.6], [0, 2.2, -1], 50, null, 90, (c, p) => {
    const v = vOf(p.y), st = stageOfV(v);
    // The first pitch tracks him closer, so the crack and the broad ledge above him stay in frame.
    const want = st === 0 ? 2.3 + v * 0.55 : FRAME_V[st] * 0.75 + (v + 0.7) * 0.25;
    look.y += (want - look.y) * ease;
    look.x += (p.x * 0.35 - look.x) * 0.05;
    if (Math.abs(want - look.y) < 0.3) ease = 0.06;
    const lift = look.y > 13.4 ? 0.4 : 1.8;
    c.position.set(look.x * 0.5, look.y + lift, faceZ(look.y) + 9.5);
    c.lookAt(look.x, look.y, faceZ(look.y));
  });

  L.update = (t, dt) => {
    const p = P.pos, v = vOf(p.y), st = stageOfV(v);
    if (f.dbg_climbStorm) { delete f.dbg_climbStorm; L.seek = 128; }
    // Arrived (or jumped) somewhere new: on the first visit, start the camera up at the Eye and pan down.
    if (!lastP || lastP.distanceTo(p) > 1.2) {
      if (!moving) { look.y = (!f.climb1 && onGround() && !f.seen_hmPan) ? 16 : st === 0 ? 2.3 + v * 0.55 : FRAME_V[st] * 0.75 + (v + 0.7) * 0.25; ease = look.y === 16 ? 0.012 : 0.06; }
      if (look.y === 16) { f.seen_hmPan = true; save(); }
      renderExits();
    }
    const wasGround = lastP ? vOf(lastP.y) < 0.05 : true;
    lastP = p.clone();
    if (wasGround !== onGround()) renderExits();
    // Clicking the ground does nothing while he's on the face.
    L.walk = onGround() ? BASE_WALK : [p.x, p.x, p.y, p.y];
    if (!moving) P.speed = DBG.fastWalk ? 9.6 : 2.4;
    // Shadows only on flat ground.
    L.chars.forEach((c) => { c.root.children[1].visible = vOf(c.pos.y) < 0.05; });

    // The song, and the storm.
    const songT = clock(dt);
    const jumped = Math.abs(songT - prevT) > 1;
    const crossed = (list) => !jumped && list.some((g) => prevT < g && g <= songT);
    const lvl = back() ? 0 : Math.max(songLevel(songT), FLOOR[st]);
    CLIMB.storm = lvl;
    const quiet = talking() || busy || moving;
    if (!back() && crossed(GUSTS)) {
      gustUntil = 2.4; wind = 7;
      [P, knight, wizard].forEach((c) => (c.hopT = 0.25));
      if (ramBlocking() && f.climb2 && here().id === "L2" && !f.saw_gust && !quiet) {
        f.saw_gust = true; save();
        say([["", "A gust slams across the face. The ram screws its eyes shut and braces its head into the wind."],
          ["Sir Wendeline", "Look! It can't see a thing while the wind blows!"]]);
      }
    }
    if (!back() && crossed(FLASHES)) flash = 1;
    prevT = songT;
    if (gustUntil > 0) gustUntil -= dt;
    wind += ([0.4, 2.5, 3.5, 6][lvl] - wind) * Math.min(1, dt * 1.5);
    stormVis += (lvl - stormVis) * Math.min(1, dt * 0.6);
    flash = Math.max(0, flash - dt * 4);
    // The first time the song makes the weather worse, say so.
    if (!back() && !quiet && songLevel(songT) > (f.stormSaid || 0)) {
      const n = f.stormSaid = songLevel(songT); save();
      say(n === 1 ? [["", "The wind gets up. It tugs at the dwarf's hood and moans in the cracks of the rock."]]
        : n === 2 ? [["", "Rain. Cold rain, straight off the peak. The rock goes dark and shiny."], ["Sir Wendeline", "Hold on, friend!"]]
        : [["", "The rain turns to sleet. The light is going, and the wind comes in gusts."],
          ["Dwarf", "My arms are like lead. Keep going. Keep going."],
          ["", "High above, the red Eye burns brighter, as if the storm were feeding it."]]);
    }

    // Light: dusk going to dark as the storm builds; lightning on the big hits; morning when he comes back.
    const k = Math.min(1, stormVis / 3);
    const A = back() ? MORNING : null;
    cAmb.copy(A ? A.amb : DUSK.amb); if (!A) cAmb.lerp(DARK.amb, k);
    cFog.copy(A ? A.fog : DUSK.fog); if (!A) cFog.lerp(DARK.fog, k);
    if (flash > 0) { cAmb.lerp(WHITE, flash * 0.7); cFog.lerp(WHITE, flash * 0.5); }
    G.uAmb.value.copy(cAmb); G.uFogCol.value.copy(cFog);
    G.uDirCol.value.copy(A ? A.dir : DUSK.dir); if (!A) G.uDirCol.value.lerp(DARK.dir, k);
    G.uFog.value.set(back() ? 14 : 12 - k * 3, back() ? 60 : 46 - k * 20);
    G.uPtCol.value[0].set(0xff5a20).multiplyScalar(1 + k);
    renderer.setClearColor(cFog);

    // Rain, sleet, or blown grit, in a box in front of the camera.
    const n = back() ? 0 : [0, 40, 130, 170][lvl];
    const sleet = lvl >= 3, gust = gustUntil > 0 ? 6 : 0;
    dropM.uniforms.uColor.value.set(lvl <= 1 ? 0x8a7a6a : sleet ? 0xf0f4ff : 0xa0b4d0);
    const vy = lvl <= 1 ? -1.2 : sleet ? -7 : -10, vx = wind + gust;
    drops.forEach((d, i) => {
      d.m.visible = i < n;
      if (i >= n) return;
      d.y = (d.y + (vy * d.s * dt) / 9 + 1) % 1; d.x = (d.x + (vx * d.s * dt) / 12 + 1) % 1;
      const y = look.y - 4.5 + d.y * 9, x = look.x - 6 + d.x * 12;
      d.m.position.set(x, y, faceZ(y) + 0.4 + d.z * 4);
      d.m.rotation.z = Math.atan2(vx, -vy);
      d.m.scale.y = lvl <= 1 ? 0.08 : sleet ? 0.18 : 0.4;
    });
    // The mist drifts round the crag, faster in the wind.
    mists.forEach((m, i) => (m.rotation.y += dt * (0.01 + wind * 0.006) * (i % 2 ? -1 : 1)));
    // The Eye: slow breathing, and pulsing on the beat when the storm's at its worst.
    const pulse = sleet && SONG.ch === 17 ? (1 - SONG.beat) * 0.08 : 0;
    eye.scale.setScalar(1 + Math.sin(t * 1.5) * 0.04 + pulse + k * 0.1);
    flame.rotation.z = t * 0.1; flame2.rotation.z = -t * 0.16;
    // Debris from crumbling holds.
    debris.forEach((d) => { if (d.t > 2) return; d.t += dt; d.vy -= 9 * dt; d.m.position.x += d.vx * dt; d.m.position.y += d.vy * dt; d.m.position.z += dt * 0.6; d.m.rotation.x += dt * 6; if (d.t > 2) d.m.visible = false; });

    // The holds: the gorse (or the crack behind it), the goat's scuffs.
    holdGroups.e.userData.bush.visible = !f.gorsePulled || carried === holdGroups.e.userData.bush;
    holdGroups.e.userData.crack.visible = !!f.gorsePulled;
    ["w1", "m1", "w3", "m3"].forEach((id) => (holdGroups[id].userData.scuff.visible = !!f["scuff_" + id]));
    if (holdGroups.ht.userData.bush !== carried) holdGroups.ht.userData.bush.visible = !f.heatherPulled;

    // The rope: from the foot to the highest ledge reached (all the way, coming back).
    const rv = back() ? TOPV : LEDGES[topLedge()].v, rl = rv * Math.hypot(1, 1 / K);
    ropeLine.scale.y = ropeHit.scale.y = Math.max(0.01, rl);
    ropeLine.visible = !!f.climb1 || back();

    // The goat hops up and down pitch 2 on the beat, scuffing the holds she lands on.
    if (!back() && f.climb1 && !f.climb2) {
      const idx = goatSeq(beatAt(songT));
      if (idx !== goatIdx) {
        goatIdx = idx;
        const [gu, gv] = GOAT_PATH[idx], tgt = new THREE.Vector2(gu, zOf(gv));
        goat.speed = Math.max(0.5, tgt.distanceTo(goat.pos) / 0.3); goat.target = tgt; goat.hopT = 0.3;
        const id = idx === 1 ? "w1" : idx === 3 ? "w3" : null;
        if (id && !f["scuff_" + id]) {
          f["scuff_" + id] = true; save();
          if (!f.saw_goatHop && !quiet && st === 1) {
            f.saw_goatHop = true; save();
            say([["", "The goat skips up the wet rock as if it were a staircase. Where her hooves land, they leave pale scuffs."],
              ["Dwarf", "Show-off."]]);
          }
        }
      }
    } else if (back()) {
      goat.target = null;
      if (rnd() < 0.004) kid.hopT = 0.3;
    }
    // The ram: braced against the gusts, or eating the gorse.
    if (!back()) {
      const shut = bracing();
      ram.body.material.uniforms.map.value = SPR[shut ? "ramShut" : "ram"].tex;
      ram.yOff = shut ? -0.06 : 0;
      ram.face = f.ramLured && !ram.target ? 1 : -1;
    }
  };
});

sceneGoal("hornedMountain", () => {
  const f = S.flags;
  if (f.back_hornedMountain) return "Take Sir Wendeline's rope down, or the path to the mountaintop.";
  if (f.climbDone) return "Take the path to the mountaintop.";
  if (f.climb2) return f.ramLured || f.ramPassed ? "Climb the gully to the summit."
    : f.saw_gust ? "Get past the ram to the gully. Feed it, or go while the wind blinds it."
    : "Get past the ram to the gully at the end of the shelf.";
  if (f.climb1) return f.scuff_w1 || f.scuff_w3 ? "Climb to the narrow shelf. Follow the goat's hoof-scuffs." : "Climb the wet rock to the narrow shelf. Watch the goat.";
  if (f.gorsePulled) return "Climb up through the crack behind the gorse to the broad ledge.";
  if (f.climbFalls) return "Climb to the broad ledge. Read the rock before you trust a hold.";
  return "Climb Horned Mountain. Click a hold to reach for it.";
});
solvedRoom("hornedMountain", () => S.flags.climbDone,
  [["", "The storm has blown itself out. Morning sun lies gold on Horned Mountain, and the clouds below are white and soft."],
    ["", "The goats are out on the ledges, grazing. The ram is sunning himself on the summit."],
    ["Dwarf", "Looks almost friendly, in the sun. Almost."]],
  [["Dwarf", "Still a long way down."]]);
checkpoint("Ch XVII: on the broad ledge", "hornedMountain", { climb1: 1, gorsePulled: 1, got_gorse: 1, stormSaid: 2, seen_hmPan: 1 }, ["gorse"]);
checkpoint("Ch XVII: at the ram's shelf", "hornedMountain", { climb2: 1, scuff_w1: 1, scuff_w3: 1 }, ["gorse"]);
checkpoint("Ch XVII: ram, just before the sleet", "hornedMountain", { dbg_climbStorm: 1 }, ["gorse"]);
checkpoint("Ch XVII: at the summit", "hornedMountain", { climbDone: 1, ramLured: 1 }, []);
checkpoint("Ch XVII: back, storm cleared", "hornedMountain", { back_hornedMountain: 1 }, []);
