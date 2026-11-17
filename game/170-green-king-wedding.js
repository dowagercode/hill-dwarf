// 170-green-king-wedding.js: Chapter XVI, The Green King's Wedding.
// First the Tangled Wood: an enchanted, foggy maze on the way to the feast. Three forks, each with
// its own landmark (a hollow stump, a standing stone, a dolmen). A wrong turn loops the company back
// to the same fork, and the dwarf gets crosser each time. The clues, one per fork:
//   1. the stump: a green ribbon a wedding guest tied over the right-hand path;
//   2. the stone: fiddle music (little notes) drifting out of the left-hand path;
//   3. the dolmen: a late frog in a wedding hat, who hops off up the middle path.
// Orrin's advice at the last fork is wrong (a sly hint; don't make more of it here).
// Song moments: the notes, ribbon and lanterns bob on the beat; at each swell, laughter drifts from
// the right path. Back again after the feast: the fog has lifted, lanterns line one plain path, and
// the frog on the stump will play a jig if asked.

// Each fork: its paths, the right one, and its own lines (kept as plain ["Speaker", "text"] pairs so
// voice/make_voices.py records them).
const MAZE = [
  { paths: ["left", "right"], way: "right",
    again: ["Dwarf", "This stump again..."], seen: ["Sir Wendeline", "I'm almost sure I've seen that stump before."],
    name: ["Dwarf", "This stump. Again. I'm going to give it a name."], ofCourse: ["Dwarf", "This stump again. Of course."],
    scream: ["Dwarf", "Fog, trees, stump. Fog, trees, stump. I could scream."],
    laugh: ["", "From somewhere to the right, a burst of laughter and a skirl of pipes. Then only fog again."] },
  { paths: ["left", "middle", "right"], way: "left",
    again: ["Dwarf", "That stone again..."], seen: ["Sir Wendeline", "I'm almost sure I've seen that stone before."],
    name: ["Dwarf", "That stone. Again. I'm going to give it a name."], ofCourse: ["Dwarf", "That stone again. Of course."],
    scream: ["Dwarf", "Fog, trees, stone. Fog, trees, stone. I could scream."],
    laugh: ["", "From somewhere to the left, a burst of laughter and a skirl of pipes. Then only fog again."] },
  { paths: ["left", "middle", "right"], way: "middle",
    again: ["Dwarf", "Those old stones again..."], seen: ["Sir Wendeline", "I'm almost sure I've seen those stones before."],
    name: ["Dwarf", "Those stones. Again. I'm going to give them a name."], ofCourse: ["Dwarf", "Those stones again. Of course."],
    scream: ["Dwarf", "Fog, trees, stones. Fog, trees, stones. I could scream."],
    laugh: ["", "From somewhere straight ahead, a burst of laughter and a skirl of pipes. Then only fog again."] },
];
const MAZE_X = { left: -6.4, middle: 0.4, right: 6.6 };   // the path mouths, on the back edge of the walk
const mazeStep = () => (S.flags.mazeDone ? 3 : Number(S.flags.mazeStep || 0));

// Going round in circles: the lines get crosser each time (n = wrong turns so far, from 1).
function mazeWrongLines(n, j) {
  const sets = [
    [["", "The path twists through the fog. It bends, and bends again... and comes out right back at the fork."], j.again],
    [["", "The fog swallows the path. A long, damp while later, it spits the company out at the same fork."],
      j.seen, ["Dwarf", "You have. We all have."]],
    [j.name, ["Sir Wendeline", "Call it Gerald."], ["Dwarf", "Hello, Gerald. I hate you, Gerald."]],
    [["Orrin", "Perhaps we're not meant to find this wedding. We could always turn back."],
      ["Dwarf", "There's a feast at the end of this wood. Nobody turns back from a feast."]],
    [["", "Round and round. The dwarf's beard is wet right through."],
      ["Sir Wendeline", "The guests found the way, friend. Look for what they left behind."]],
  ];
  const later = [
    [j.ofCourse, ["Sir Wendeline", "Is that one Gerald too?"], ["Dwarf", "They're all Gerald now."]],
    [["Sir Wendeline", "My feet have stopped speaking to me."], ["Dwarf", "Lucky feet."]],
    [j.scream],
  ];
  return n <= sets.length ? sets[n - 1] : later[(n - sets.length - 1) % later.length];
}
// Arriving at the next fork.
const MAZE_ARRIVE = [
  [],
  [["", "The path winds on through the fog, and splits again. Three ways, this time."],
    ["", "An old standing stone keeps watch over the fork."],
    ["Dwarf", "A new stone. That's something."]],
  [["", "Deeper in. The trees lean close, crooked as old men. Another fork, and an old dolmen beside it."],
    ["", "Under the dolmen, a frog in a tiny hat is muttering to itself."]],
];

function mazeHint() {
  const f = S.flags, s = mazeStep();
  if (s === 3) return [["Orrin", "Funny. It all looks so simple, once the fog lifts."]];
  if (s === 0) return [["Orrin", "Wedding guests are a soppy lot. Ribbons, flowers, lanterns. They'll have marked the way."]];
  if (s === 1) return [["Orrin", "Can't see a thing in this. But a wedding is never quiet. Stop and listen."]];
  f.orrinPointed = true; save();
  return [["Orrin", "The right-hand path, I'd say. It feels right."],
    ["Sir Wendeline", "Hm. Or we could ask the frog. It's dressed for a wedding."]];
}

// A crooked tree: a trunk in three bent pieces, a branch or two, a dark clump of leaves.
const woodRnd = (() => { let s = 23; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
function crookedTree(L, x, z, h, o = {}) {
  const r = woodRnd, bark = o.bark, root = new THREE.Group();
  root.position.set(x, 0, z); root.rotation.y = r() * 6; L.scene.add(root);
  let node = root, w = 0.2 + h * 0.035;
  for (let i = 0; i < 3; i++) {
    const len = h / 3 * (0.8 + r() * 0.4);
    put(L, boxG(w, len, w), bark, 0, 0, 0, 0, null, node);
    if (i > 0) {
      const b = new THREE.Group(); b.position.y = len * (0.4 + r() * 0.4);
      b.rotation.z = (r() < 0.5 ? -1 : 1) * (0.7 + r() * 0.7); b.rotation.y = r() * 3; node.add(b);
      put(L, boxG(w * 0.5, len * (0.7 + r() * 0.5), w * 0.5), bark, 0, 0, 0, 0, null, b);
    }
    const n = new THREE.Group(); n.position.y = len * 0.96;
    n.rotation.z = (r() - 0.5) * 0.8; n.rotation.x = (r() - 0.5) * 0.5; node.add(n);
    node = n; w *= 0.72;
  }
  if (o.leaf) put(L, new THREE.IcosahedronGeometry(0.45 + r() * 0.45, 0), o.leaf, 0, 0.1, 0, r() * 3, null, node);
  return root;
}

// ---- the wood's layout ----
// The wood is big (20 by 14), so a camera follows the dwarf about (followCam, 017-scene-helpers.js). The fork is
// a clearing in the middle (HUB). The paths wind off from it to their mouths at the back (MAZE_X, on the back edge
// of the walk), and on into the fog. Each fork's paths bend their own way, and the trees close in round them, so
// no two forks look quite alike (until you've seen them five times). At the first fork the dwarf has come up the
// track from the village, on the left; at the others, up the path from the front, out of the last fork.
const WOOD_BACK = -5.4;
const HUB = [0, -0.4];
const WOOD_TRACK = [[0, 0.6], [-1.4, 2.4], [-3.6, 3.2], [-6.0, 2.6], [-7.8, 3.0], [-10.4, 2.8]];   // to the village
const WOOD_APPROACH = [[0, 0.6], [0.4, 2.6], [-0.2, 4.8], [0.3, 7.5], [0, 10]];                     // from the last fork
const WOOD_PATHS = [
  { left: [HUB, [-1.2, -2.0], [-3.4, -2.6], [-5.2, -3.8], [-6.4, -5.4], [-6.0, -7.6], [-7.2, -10.0], [-6.2, -13.5]],
    right: [HUB, [1.4, -1.8], [3.6, -2.2], [5.6, -3.4], [6.6, -5.4], [7.4, -7.8], [6.2, -10.4], [7.0, -14]] },
  { left: [HUB, [-1.6, -1.6], [-3.0, -3.2], [-5.0, -3.6], [-6.4, -5.4], [-7.4, -7.4], [-6.0, -10.2], [-6.8, -14]],
    middle: [HUB, [0.8, -2.2], [0.0, -3.8], [0.4, -5.4], [1.2, -8.0], [0.0, -11], [0.6, -14]],
    right: [HUB, [1.8, -1.4], [3.0, -3.0], [5.0, -3.8], [6.6, -5.4], [6.4, -8.0], [7.8, -10.6], [7.0, -14]] },
  { left: [HUB, [-1.0, -1.8], [-2.6, -2.4], [-4.6, -4.0], [-6.4, -5.4], [-6.6, -8.0], [-5.4, -10.4], [-6.6, -14]],
    middle: [HUB, [-0.2, -2.0], [0.9, -3.6], [0.4, -5.4], [0.0, -8.0], [0.8, -10.6], [0.2, -14]],
    right: [HUB, [1.2, -2.0], [3.4, -2.6], [5.2, -4.2], [6.6, -5.4], [7.6, -7.6], [6.6, -10.0], [7.6, -14]] },
  { middle: [HUB, [0.3, -2.6], [0.4, -5.4], [0.4, -6.4]] },   // the cleared wood: one plain path, to the hall
];
// A point a fraction k (0-1) of the way along a winding path, and how far (x, z) is from the nearest bit of one.
function alongPath(pts, k) {
  const segs = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = segs.reduce((a, b) => a + b, 0);
  let d = k * tot;
  for (let i = 0; i < segs.length; i++) {
    if (d <= segs[i] || i === segs.length - 1) { const u = Math.min(1, d / segs[i]), a = pts[i], b = pts[i + 1]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }
    d -= segs[i];
  }
}
function pathDist(pts, x, z) {
  let best = Infinity;
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], dx = bx - ax, dz = bz - az;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    best = Math.min(best, Math.hypot(x - ax - dx * u, z - az - dz * u));
  }
  return best;
}

chapterRoom("weddingWood", {
  ch: 16, name: "The Tangled Wood", outdoor: true, w: 20, d: 14,
  floor: "leaves", floorColor: 0xa0b090,
  light: { amb: 0x8a9480, dir: [0.2, -1, -0.4], dirCol: 0x5a6450, pts: [] },
  fog: [0x9aa894, 6, 17],
  onEnter: [["", "Past the village, the road runs into a wood. The fog comes down, thick as wool."],
    ["Dwarf", "The Green King's hall is through here somewhere. I can smell the roast boar."],
    ["Sir Wendeline", "The path splits already. Which way?"]],
}, (L, R, w, d) => {
  const f = S.flags, st = mazeStep;
  const FOG_HEAVY = L.fog, FOG_LIGHT = [0xb8c4ac, 11, 34];
  L.walk = [-w / 2 + 0.7, w / 2 - 0.7, WOOD_BACK, d / 2 - 0.6]; L.walkSide = null;
  followCam(L, 3.4, 8.0, 5.0, [-3.6, 3.0]);
  // Things that belong to one fork (0-2) or to the cleared wood (3).
  const only = [];
  const at = (o, ...states) => { only.push([o, states]); return o; };
  const inWalk = (x, z) => x > L.walk[0] - 0.4 && x < L.walk[1] + 0.4 && z > WOOD_BACK - 0.5 && z < L.walk[3] + 0.4;

  // ---- where things stand (the trees keep clear of all of it) ----
  const STUMP = [-1.8, -0.2], POST = [1.9, 0.1], STONE = [2.4, -0.3], DOLMEN = [2.8, -0.5], FROG = [1.2, -0.5];
  const RIBBON = [7.2, -3.9], MUSIC = [-5.9, -4.6];
  const KNIGHT = [-1.6, 1.9], WIZARD = [1.7, 1.7];
  const ARRIVE = [[-2.6, 3.1], [0.2, 3.8], [0.2, 3.8]];   // where the dwarf comes out at each fork, after a walk
  const VPOST = [-9.4, 2.8], HPOST = [0.4, -6.1];
  // [x, z, radius, states (all if left out)]
  const CLEAR = [[...STUMP, 1.4], [...POST, 0.9, [0]], [...STONE, 1.2, [1]], [-2.4, -0.5, 1.4, [1]], [...DOLMEN, 1.7, [2]], [-2.6, -0.6, 1.0, [2]],
    [...FROG, 0.9], [...RIBBON, 0.5, [0]], [5.9, -3.6, 0.9, [0]], [...MUSIC, 0.9, [1]], [...KNIGHT, 1.0], [...WIZARD, 1.0],
    [...ARRIVE[0], 0.9], [...ARRIVE[1], 0.9], [...VPOST, 1.6], [-8.4, 3.3, 1.0], [...HPOST, 1.2], [0.4, -4.8, 1.0],
    [-6.3, 1.8, 1.0], [-5.9, 2.4, 0.8]];
  // The sightline to the far-off toadstool house (200-mushroom-home.js), at the first fork and once the fog lifts:
  // a wedge from about where the camera stands, out past the sign by the track, to the house.
  const HOUSE_AT = MUSH_HOUSE_IN_WOOD.house;
  const inSight = (x, z) => {
    if (z > 0.5) return false;
    const t = (z - 6) / (HOUSE_AT[1] - 6), cx = -4.6 + (HOUSE_AT[0] + 4.6) * t;
    return Math.abs(x - cx) < 1.0 + t * 5.5;
  };
  const allowed = (x, z, s) => {
    if (((x - HUB[0]) / 4.2) ** 2 + ((z - HUB[1] - 0.9) / 3.2) ** 2 < 1) return false;   // the clearing at the fork
    // (The village track stays clear at every fork, just not trodden, so the way out is never shut by trees.)
    const paths = Object.values(WOOD_PATHS[s]).concat(s === 0 || s === 3 ? [WOOD_TRACK] : [WOOD_TRACK, WOOD_APPROACH]);
    if (paths.some((p) => pathDist(p, x, z) < (z < WOOD_BACK - 3 ? 1.3 : 1.15))) return false;
    if (CLEAR.some(([cx, cz, r, ss]) => (!ss || ss.includes(s)) && Math.hypot(x - cx, z - cz) < r)) return false;
    if ((s === 0 || s === 3) && inSight(x, z)) return false;
    return true;
  };

  // ---- the trees: thick all round, crowding the paths, fading back into the fog ----
  const bark = mat({ color: 0x3a3428 }), barkDark = mat({ color: 0x24201a });
  const leaf = mat({ color: 0x2e4626 }), leafDark = mat({ color: 0x1e3018 });
  // Each tree knows which forks it stands at. A tree right in front of the camera is left out of the picture
  // (in L.update), so the dwarf is never lost behind a trunk; it still stands there, and still blocks the way.
  const trees = [];
  const plantTree = (x, z, h, states) => {
    const root = crookedTree(L, x, z, h, { bark: woodRnd() < 0.5 ? bark : barkDark, leaf: woodRnd() < 0.5 ? leaf : leafDark });
    trees.push({ root, x, z, states });
    if (inWalk(x, z)) solidCircle(L, x, z, 0.3, () => states.includes(st()));
  };
  for (let z = 8; z > -21; ) {
    const step = z > -8 ? 1.45 : 2.1;
    for (let x = -17; x < 17; x += step) {
      const tx = x + (woodRnd() - 0.5) * step * 0.8, tz = z + (woodRnd() - 0.5) * step * 0.8, h = 3.2 + woodRnd() * 2.8;
      if (tz > 4.6 && Math.abs(tx) < 10.5) continue;   // nothing between the camera and the dwarf
      const states = [0, 1, 2, 3].filter((s) => allowed(tx, tz, s));
      if (states.length) plantTree(tx, tz, h, states);
    }
    z -= step;
  }
  // Trees that close a path mouth: the middle at the first fork; left and right once the fog lifts.
  at(crookedTree(L, MAZE_X.middle, WOOD_BACK - 0.5, 3.8, { bark, leaf }), 0);
  at(crookedTree(L, MAZE_X.left, WOOD_BACK - 0.6, 3.4, { bark, leaf: leafDark }), 3);
  at(crookedTree(L, MAZE_X.right - 0.2, WOOD_BACK - 0.4, 3.8, { bark: barkDark, leaf }), 3);
  // Old fallen trunks, furred with moss, here and there off the paths.
  const logM = mat({ color: 0x4a3e2c }), mossM = mat({ color: 0x4a6a30 });
  [[-4.6, 0.4, 0.3, 2.0], [4.8, 1.4, -0.5, 1.8], [-8.6, -1.4, 1.0, 2.2], [8.4, -1.6, 0.8, 2.0], [3.8, 4.0, 0.2, 1.6]].forEach(([x, z, ry, len]) => {
    const g = group(L, x, 0, z, ry);
    put(L, new THREE.CylinderGeometry(0.22, 0.26, len, 7).rotateZ(Math.PI / 2), logM, 0, 0.2, 0, 0, null, g);
    put(L, boxG(len * 0.7, 0.05, 0.3), mossM, 0.1, 0.4, 0, 0, null, g);
    solid(L, x, z, len * Math.abs(Math.cos(ry)) + 0.5 * Math.abs(Math.sin(ry)), len * Math.abs(Math.sin(ry)) + 0.5 * Math.abs(Math.cos(ry)));
  });
  // Ferns and mushrooms underfoot.
  const fern = mat({ color: 0x3e5e2c }), cap = mat({ color: 0xc8b8a0 });
  scatter(L, 150, [-11, 11, -7, 5.5], (x, z) => { if (pathDist(WOOD_APPROACH, x, z) < 0.8 || pathDist(WOOD_TRACK, x, z) < 0.8) return; put(L, boxG(0.3, 0.05, 0.08), fern, x, 0.05, z, rnd() * 3); });
  scatter(L, 30, [-9, 9, -5, 4], (x, z) => { put(L, boxG(0.03, 0.08, 0.03), cap, x, 0, z); put(L, boxG(0.1, 0.03, 0.1), cap, x, 0.08, z); });

  // ---- the paths: the way the dwarf came, and the ways on from each fork ----
  const dirt = mat({ map: T.dirt, color: 0xe0c8a0, rep: [1, 3] });
  const forkDirt = mat({ map: T.dirt, color: 0xf0d8b0, rep: [1, 3], fog: 0.6 });   // the forks show a little through the fog
  const strip = (pts, m, y, wd = 1.3) => {
    const g = new THREE.Group(); L.scene.add(g);
    pts.forEach((p, i) => {
      put(L, new THREE.CircleGeometry(wd / 2, 10).rotateX(-Math.PI / 2), m, p[0], y, p[1], 0, null, g);   // round off each bend
      if (!i) return;
      const [ax, az] = pts[i - 1], len = Math.hypot(p[0] - ax, p[1] - az);
      put(L, floorG(wd, len), m, (ax + p[0]) / 2, y, (az + p[1]) / 2, Math.atan2(p[0] - ax, p[1] - az), null, g);
    });
    return g;
  };
  at(strip(WOOD_TRACK, dirt, 0.03), 0, 3);
  at(strip(WOOD_APPROACH, dirt, 0.03), 1, 2);
  WOOD_PATHS.forEach((ps, s) => Object.values(ps).forEach((pts) => at(strip(pts, s === 3 ? dirt : forkDirt, 0.035), s)));

  // Each path mouth: walking into it is how you choose.
  const hitBox = mat({ color: 0x000000, alpha: 0 });   // invisible, just for clicking
  Object.keys(MAZE_X).forEach((p) => {
    const x = MAZE_X[p];
    const g = group(L, x, 0, WOOD_BACK - 0.3, 0, {
      name: p[0].toUpperCase() + p.slice(1) + " path", exit: true,
      show: () => st() < 3 && MAZE[st()].paths.includes(p),
      run: () => mazeWalk(p),
      stand: [x, WOOD_BACK + 0.5],
    });
    put(L, boxG(2.0, 2.6, 0.2), hitBox, 0, 0, 0, 0, null, g);
  });

  // ---- the first fork: the hollow stump, a green ribbon some way up the right-hand path ----
  const stump = group(L, STUMP[0], 0, STUMP[1], 0.4, {
    name: "Hollow stump", show: () => st() === 0 || st() === 3,
    say: () => st() === 3 ? [["Dwarf", "Gerald. Or whatever your name is. You look smaller without the fog."]]
      : [["", "A great hollow stump, split by lightning long ago."], ["Dwarf", "Hard to forget a stump like that. Good. Something to steer by."]],
    stand: [STUMP[0] + 0.7, STUMP[1] + 0.6],
  });
  solidCircle(L, STUMP[0], STUMP[1], 0.6, () => st() === 0 || st() === 3);
  put(L, new THREE.CylinderGeometry(0.55, 0.7, 0.7, 8, 1, true), mat({ color: 0x4a3e2e, side: THREE.DoubleSide }), 0, 0.35, 0, 0, null, stump);
  put(L, new THREE.CircleGeometry(0.52, 8).rotateX(-Math.PI / 2), mat({ color: 0x14100c }), 0, 0.62, 0, 0, null, stump);
  [0, 2.1, 4.2].forEach((a) => put(L, boxG(0.5, 0.12, 0.14), mat({ color: 0x3a3022 }), Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65, -a, null, stump));
  // An old signpost, no help at all.
  const post = group(L, POST[0], 0, POST[1], 0, {
    name: "Old signpost", show: () => st() === 0,
    say: [["", "An old signpost. Every one of its arms says FEAST, and they all point different ways."], ["Dwarf", "Very helpful. Thank you, signpost."]],
    stand: [POST[0] - 0.3, POST[1] + 0.8],
  });
  put(L, boxG(0.09, 1.6, 0.09), mat({ map: T.wood }), 0, 0, 0, 0, null, post);
  solidCircle(L, POST[0], POST[1], 0.1, () => st() === 0);
  [0.6, 2.4, 4.0].forEach((a, i) => { const arm = put(L, planeG(0.55, 0.14), mat({ map: signTex("FEAST"), side: THREE.DoubleSide }), 0, 1.15 + i * 0.17, 0, a, null, post); arm.rotation.z = (i - 1) * 0.15; });
  // The ribbon: tied on a branch that reaches out over the right-hand path, a little way up it. From the fork
  // it is only a speck of green in the fog; up close, a neat bow.
  const ribbon = group(L, RIBBON[0], 0, RIBBON[1], 0, {
    name: "Green ribbon", show: () => st() === 0,
    say: [["", "A green ribbon, tied in a neat bow on a low branch, over the right-hand path."],
      ["Sir Wendeline", "Wedding green. A guest must have tied it, to mark the way."]],
    stand: [5.9, -3.6],
  });
  solidCircle(L, RIBBON[0], RIBBON[1], 0.2, () => st() === 0);
  put(L, boxG(0.26, 3.4, 0.26), barkDark, 0, 0, 0, 0, null, ribbon);
  put(L, new THREE.IcosahedronGeometry(0.8, 0), leafDark, 0.1, 3.5, 0, 0.5, null, ribbon);
  const twig = put(L, boxG(1.3, 0.08, 0.08), bark, -0.6, 1.9, 0.1, 0, null, ribbon);
  const green = mat({ color: 0x6aff40, em: 1, fog: 0.15, side: THREE.DoubleSide });
  put(L, boxG(0.26, 0.16, 0.04), green, -1.0, 1.84, 0.14, 0, null, ribbon);
  const tails = [put(L, planeG(0.1, 0.6).translate(0, -0.6, 0), green, -1.06, 1.88, 0.16, 0, null, ribbon),
    put(L, planeG(0.1, 0.5).translate(0, -0.5, 0), green, -0.94, 1.88, 0.16, 0, null, ribbon)];

  // ---- the second fork: the standing stone, music from the left ----
  const { stone } = menhir(L, STONE[0], STONE[1], 1.8, {
    w: 0.7, d: 0.42, lean: 0.08, ry: -0.2, bend: -0.05,
    hot: { name: "Standing stone", show: () => st() === 1,
      say: [["", "An old standing stone, furred with moss. A leafy face is carved in it, half worn away."],
        ["Dwarf", "A green man. The old folk carved them for the king of the wood."],
        ["", "Someone has hung a daisy chain over its ear."]],
      stand: [STONE[0] - 0.4, STONE[1] + 0.9] },
  });
  const face = C(20, 24, (x) => {
    const cut = (px) => px.forEach(([a, b, w = 1, h = 1]) => { x.fillStyle = "#c2bfb2"; x.fillRect(a, b + 1, w, h); x.fillStyle = "#3c3a34"; x.fillRect(a, b, w, h); });
    cut([[4, 3, 3], [13, 3, 3], [2, 5], [17, 5], [9, 2, 2], [10, 4]]);   // leaves for brows
    cut([[6, 8, 2], [12, 8, 2], [9, 11, 2, 3], [6, 16, 8], [5, 15], [14, 15]]);   // eyes, nose, smile
    cut([[3, 18], [16, 18], [5, 20, 2], [13, 20, 2], [9, 21, 2]]);   // leafy beard
    x.fillStyle = "#e8e4c8"; [[1, 6], [1, 9], [2, 12], [3, 14]].forEach(([a, b]) => x.fillRect(a, b, 2, 2));   // the daisy chain
  }, false);
  const front = Math.max(...Array.from({ length: stone.geometry.attributes.position.count }, (_, i) => stone.geometry.attributes.position.getZ(i)));
  put(L, planeG(0.4, 0.48), mat({ map: face }), 0, 0.85, front + 0.01, 0, null, stone);
  at(fallenStone(L, -2.0, -0.5, 1.3, { ry: -0.4 }).g, 1);
  // Fiddle music: little notes drifting out of the left-hand path, from deep in the fog. From the fork they are
  // faint; walk toward the left-hand path and they come thick and bright.
  const noteTex = C(8, 10, (x) => { x.fillStyle = "#e8ffd0"; x.fillRect(5, 0, 1, 7); x.fillRect(6, 0, 2, 1); x.fillRect(7, 1, 1, 2); x.fillRect(2, 6, 4, 3); x.fillRect(3, 9, 2, 1); }, false);
  const music = group(L, MUSIC[0], 0, MUSIC[1], 0, {
    name: "Faint music", show: () => st() === 1,
    say: [["", "Faint and far: fiddles, pipes, and a burst of laughter. It drifts out of the fog on the left-hand path."],
      ["Dwarf", "A wedding party, if ever I heard one."]],
    stand: [-5.2, -3.8],
  });
  put(L, boxG(1.4, 1.2, 0.6), hitBox, 0, 0.6, 0, 0, null, music);
  const NOTE_WAY = WOOD_PATHS[1].left.slice(1).reverse();   // from deep up the path, out to the fork
  // (Drawn last and through everything, as sound comes through trees and fog.)
  const notes = [0, 1, 2, 3, 4, 5, 6].map(() => {
    const n = put(L, planeG(0.42, 0.52), mat({ map: noteTex, color: 0xfff8b0, em: 1, fog: 0.15, alpha: 0.9, side: THREE.DoubleSide }), 0, 1, 0);
    n.material.depthTest = false; n.renderOrder = 10;
    return n;
  });

  // ---- the third fork: the dolmen, and a frog late for the wedding ----
  at(dolmen(L, DOLMEN[0], DOLMEN[1], 1.0, -0.2), 2);
  at(cairn(L, -2.6, -0.6, 0.8).g, 2);
  if (!SPR.frog) pixelSprite("frog", [
    "....kkkk....",
    "....bbbb....",
    "..kkkkkkkk..",
    ".wewggggwew.",
    ".gggggggggg.",
    ".gkkkkkkkkg.",
    "gggyyyyyyggg",
    "gg.gyyyyg.gg",
    "g..gyyyyg..g",
    "gg.gggggg.gg",
  ], { k: "#1a1a1a", b: "#5ad040", w: "#f0f0e0", e: "#101010", g: "#4a8a2a", y: "#c8d890" });
  // On the way: the frog, late. Once the fog lifts: the frog on the stump, with a fiddle. The bonus is a jig.
  let danceT = 0;
  const frogHome = new THREE.Vector2(...FROG), frogStump = new THREE.Vector2(STUMP[0], STUMP[1] - 0.02);
  const frogAway = WOOD_PATHS[2].middle[4];   // well up the middle path, lost in the fog
  const frog = addChar(L, "frog", frogHome.x, frogHome.y, 0.55, {
    name: "Frog in a hat",
    say: () => st() < 3 ? [["Frog", "Late, late, late! The King's own wedding, and I'm late!"],
      ["Dwarf", "You're going to the wedding? Which way is it?"],
      ["Frog", "Which way? The middle path, straight as a reed! Everyone knows that!"],
      ["Frog", "Now out of my way. Some of us have a hat to show off."],
      ["", "The frog hops off up the middle path, and is gone into the fog."],
      () => { frog.target = new THREE.Vector2(...frogAway); frog.speed = 2.4; frog.onArrive = () => { f.frogGone = true; save(); }; }]
      : f.frogJig ? [["Frog", "My elbow needs a rest. Come back after the next wedding."]]
      : [["Frog", "Made it to the feast, then? Good. Fancy a tune, for the road?"],
        { choices: [
          ["A jig, please", () => [() => { danceT = 14; },
            ["", "The frog saws away at its little fiddle. The dwarf's boots begin to tap all by themselves."],
            ["Sir Wendeline", "Knights do not dance. Knights... oh, go on, then."],
            ["", "Round the stump they go, the dwarf and the knight, stamping and spinning."],
            ["Orrin", "I'll keep watch. Someone ought to."],
            () => { f.frogJig = true; save(); },
            ["Frog", "Ha! Not bad, for such big boots."]]],
          ["Not today", () => [["Frog", "Suit yourself. More fog for me."]]],
        ] }],
    stand: [FROG[0] - 0.6, FROG[1] + 0.5],
  }, "Frog");
  frog.show = () => (st() === 2 && !f.frogGone) || st() === 3;
  frog.face = -1;
  // Its prints, hopping off up the middle path into the fog.
  const prints = group(L, 0, 0, 0, 0, {
    name: "Frog prints", show: () => st() === 2 && !!f.frogGone,
    say: [["", "Little wet footprints, webbed, hopping away up the middle path."]],
    stand: [-0.1, -1.6],
  });
  const printM = mat({ color: 0x2a3a1e, alpha: 0.85 });
  for (let i = 0; i < 16; i++) {
    const [px, pz] = alongPath(WOOD_PATHS[2].middle.slice(0, 5), 0.08 + i * 0.054);
    put(L, floorG(0.09, 0.07), printM, px + (i % 2 ? 0.12 : -0.12), 0.045, pz, 0, null, prints);
  }
  put(L, boxG(1.2, 0.3, 1.6), hitBox, 0.2, 0, -2.6, 0, null, prints);

  // ---- the cleared wood (coming back): lanterns along one plain path, a fiddle for the frog ----
  const lanternM = mat({ color: 0x90ff70, em: 1, fog: 0.4 });
  const LIT = [...WOOD_TRACK.slice(0, 5).reverse(), ...WOOD_PATHS[3].middle.slice(1)];
  const lanterns = Array.from({ length: 13 }, (_, i) => {
    const k = 0.07 + i * 0.074, [px, pz] = alongPath(LIT, k), [qx, qz] = alongPath(LIT, k + 0.01), side = i % 2 ? 1 : -1;
    const n = Math.hypot(qx - px, qz - pz) || 1, x = px + side * 0.95 * (qz - pz) / n, z = pz - side * 0.95 * (qx - px) / n;   // to one side of the path
    if (inWalk(x, z)) solidCircle(L, x, z, 0.08, () => st() === 3);
    const g = at(group(L, x, 0, z, 0), 3);
    put(L, boxG(0.05, 1.4, 0.05), bark, 0, 0, 0, 0, null, g);
    put(L, boxG(0.3, 0.04, 0.04), bark, -side * 0.13, 1.38, 0, 0, null, g);
    return put(L, boxG(0.16, 0.2, 0.16), lanternM, -side * 0.24, 1.1, 0, 0, null, g);
  });
  const fiddle = at(group(L, frogStump.x, 0.62, frogStump.y, 0), 3);
  put(L, boxG(0.1, 0.16, 0.04), mat({ color: 0x8a4a22 }), 0.12, 0.08, 0.1, 0, null, fiddle);
  const bow = put(L, boxG(0.22, 0.015, 0.015), mat({ color: 0xd8c8a0 }), 0.12, 0.2, 0.12, 0, null, fiddle);

  // The company waits in the clearing, at the front of the fork.
  const { knight, wizard } = company(L, {
    w: KNIGHT, o: WIZARD,
    wSay: () => [[["Sir Wendeline", "Fog like this, you could lose your own feet."]],
      [["Sir Wendeline", "A new stone, at least. That's progress."]],
      [["Sir Wendeline", "Ask the frog, friend. It's dressed for a wedding."]],
      [["Sir Wendeline", "Fresh air at last. Well. Fresher fog."]]][st()],
    oSay: mazeHint,
  });
  const placeFrog = () => {
    const h = frog.body.userData.hot;
    if (st() === 3) { frog.pos.copy(frogStump); frog.yOff = 0.62; frog.face = 1; h.name = "Frog with a fiddle"; h.stand = [STUMP[0] + 0.7, STUMP[1] + 0.6]; }
    else if (!f.frogGone) frog.pos.copy(frogHome);
  };
  placeFrog();
  const place = () => {
    knight.pos.set(...KNIGHT); wizard.pos.set(...WIZARD);
    L.player.pos.set(...ARRIVE[Math.min(2, st())]); L.player.target = null; L.player.face = 1;
    placeFrog();
  };

  // The ways out: back to the village from the first fork (down the track), on to the hall once through
  // (straight up the one plain path, at the back).
  exitPost(L, VPOST[0], VPOST[1], { name: "Path to the village", go: "village", show: () => st() === 0 || st() === 3, stand: [VPOST[0] + 0.8, VPOST[1] + 0.2] }, "VILLAGE");
  exitPost(L, HPOST[0], HPOST[1], { name: "Path to the Green King's hall", go: "greenHall", show: () => st() === 3, stand: [HPOST[0], WOOD_BACK + 0.4] }, "GREEN KING'S HALL");
  L.entries.village = [VPOST[0] + 1.0, VPOST[1] + 0.5]; L.entries.greenHall = [HPOST[0], WOOD_BACK + 0.7];
  L.start = L.entries.village.slice();

  // Choosing a path: a fade while the company walks, then the next fork, or the same one again.
  function mazeWalk(p) {
    const s = st(), j = MAZE[s], ok = p === j.way;
    if (ok && s === 2) {
      f.mazeDone = true; save();
      say([["", "The middle path runs straight, for once. The fog thins. Ahead: green lanterns, music, and a hall made of living trees."],
        ["Dwarf", "At last. Supper."],
        () => setTimeout(() => goLevel("greenHall", "weddingWood"), 0)]);
      return;
    }
    busy = true; fade.style.opacity = 1;
    setTimeout(() => {
      if (ok) f.mazeStep = s + 1; else f.mazeWrong = (f.mazeWrong || 0) + 1;
      save(); place(); renderExits();
      setTimeout(() => {
        fade.style.opacity = 0; busy = false;
        if (ok) say(MAZE_ARRIVE[s + 1]);
        else say([...mazeWrongLines(f.mazeWrong, j),
          ...(s === 2 && p === "right" && f.orrinPointed && !f.orrinWrong
            ? [() => { f.orrinWrong = true; save(); }, ["Sir Wendeline", "So much for the wizard's nose."], ["Orrin", "Fog. It muddles everyone. Even wizards."]] : [])]);
      }, 450);
    }, 700);
  }

  // ---- fog banks drifting through the trees, near and far ----
  // Each bank is a ragged cloud shape (the shader drops see-through pixels), not a hard-edged sheet.
  const cloud = (seed) => C(64, 24, (x) => {
    let r = seed; const rr = () => (r = (r * 16807) % 2147483647) / 2147483647;
    x.fillStyle = "#ffffff";
    for (let k = 0; k < 14; k++) {
      const cx = 6 + rr() * 52, cy = 14 + rr() * 6, rad = 4 + rr() * 7 * (1 - Math.abs(cx - 32) / 40);
      x.beginPath(); x.arc(cx, cy, rad, 0, Math.PI * 2); x.fill();
    }
    x.fillRect(4, 20, 56, 4);
  }, false);
  const banks = [];
  for (let i = 0; i < 14; i++) {
    const z = -1.8 - i * 0.85, wide = 7 + woodRnd() * 4;
    const m = mat({ map: cloud(i * 977 + 13), color: 0xc8d0c0, em: 1, alpha: 0.42, fog: 0.4, side: THREE.DoubleSide });
    const b = put(L, planeG(wide, 2.6 + woodRnd() * 1.2), m, (woodRnd() - 0.5) * 20, 0, z);
    banks.push({ b, m, a: m.uniforms.uAlpha.value, x: b.position.x, sp: 0.06 + woodRnd() * 0.1, ph: woodRnd() * 6 });
  }

  // ---- song moments ----
  let bump = 0, beatN = 0;
  const heard = new Set();
  L.onBeat = () => {
    bump = 1; beatN++;
    if (danceT > 0) { (beatN % 2 ? L.player : knight).hopT = 0.3; if (beatN % 4 === 0) { L.player.face *= -1; knight.face *= -1; } }
  };
  L.onRise = () => {
    const s = st();
    if (s > 2 || talking() || busy || heard.has(s)) return;
    heard.add(s);
    say([MAZE[s].laugh]);
  };

  let lastS = st();
  L.update = (t, dt) => {
    const s = st();
    if (s !== lastS) { lastS = s; placeFrog(); }   // e.g. back from the hall: the frog moves to the stump
    only.forEach(([o, states]) => (o.visible = states.includes(s)));
    // (Trees close in front of the camera, or standing between it and the dwarf, are left out of the picture.)
    const cx = curCam ? curCam.position.x : 0, camZ = curCam ? curCam.position.z : 99, pp = L.player.pos;
    trees.forEach((k) => {
      const inFront = k.z > pp.y + 0.3 && Math.abs(k.x - (pp.x + (cx - pp.x) * (k.z - pp.y) / (camZ - pp.y))) < 1.6;
      k.root.visible = k.states.includes(s) && k.z < camZ - 6.2 && !inFront;
    });
    // Walking up into a path mouth (with the keys, or by clicking the ground there) takes that path.
    const p = L.player.pos;
    if (s < 3 && !busy && !talking() && !L.player.target && p.y < WOOD_BACK + 0.08) {
      const into = MAZE[s].paths.find((q) => Math.abs(p.x - MAZE_X[q]) < 0.8);
      if (into) mazeWalk(into);
    }
    const want = s === 3 ? FOG_LIGHT : FOG_HEAVY;
    if (L.fog !== want) { L.fog = want; L.bg = want[0]; applyLight(L); }
    bump = Math.max(0, bump - dt * 3);
    banks.forEach((k, i) => {
      k.b.position.x = k.x + Math.sin(t * k.sp + k.ph) * 2.6;
      k.m.uniforms.uAlpha.value = k.a * (s === 3 ? 0.3 : 1) * (0.8 + 0.2 * Math.sin(t * 0.3 + i));
    });
    tails.forEach((tl, i) => (tl.rotation.z = Math.sin(t * 2.2 + i) * 0.25 + bump * 0.15));
    twig.rotation.z = Math.sin(t * 1.3) * 0.03;
    // The notes: louder (thicker, brighter) the nearer the dwarf is to the left-hand path.
    const near = Math.max(0, Math.min(1, 1 - (Math.hypot(p.x - MAZE_X.left, p.y - WOOD_BACK) - 2) / 7));
    notes.forEach((n, i) => {
      n.visible = s === 1;
      if (s !== 1) return;
      const k = (t * 0.12 + i / notes.length) % 1, [nx, nz] = alongPath(NOTE_WAY, k);
      n.position.set(nx + Math.sin(t + i) * 0.3, 1.0 + Math.sin(k * 9 + i) * 0.3 + bump * 0.08, nz);
      n.material.uniforms.uAlpha.value = Math.sin(k * Math.PI) * (0.3 + 0.65 * near);
      n.scale.setScalar(0.8 + 0.5 * near);
    });
    lanterns.forEach((l, i) => (l.material.uniforms.uEm.value = 0.75 + 0.25 * bump * (i % 2 ? 1 : 0.6)));
    if (danceT > 0) danceT -= dt;
    bow.rotation.z = Math.sin(t * (danceT > 0 ? 14 : 3)) * 0.35;
    if (s === 3 && danceT > 0 && bump > 0.9) frog.hopT = 0.2;
  };
  // The toadstool house (200-mushroom-home.js): to let all through the story, the dwarf's own after it.
  {
    const house = mushHouseOutside(L, () => st() === 0 || st() === 3), woodUpdate = L.update;
    L.update = (t, dt) => { woodUpdate && woodUpdate(t, dt); house.tick(t, dt); };
  }
  if (location.hash.startsWith("#shot")) L.maze = { walk: mazeWalk, frog, strips: WOOD_PATHS };   // for tests
});

sceneGoal("weddingWood", () => {
  const s = mazeStep();
  if (s === 3) return "On to the Green King's hall.";
  if (s === 0) return "Find the way through the fog. The wedding guests must have marked it.";
  if (s === 1) return "Another fork. Which way is the feast? Listen.";
  return "Which way now? Ask someone who's going to the wedding.";
});
RETURNS.weddingWood = () => [["Dwarf", "Back into the fog. Deep breath."]];
solvedRoom("weddingWood", () => !!S.flags.mazeDone,
  [["", "The fog has thinned. Without it, the wood is small and ordinary: one path, some crooked trees, and the old stump."],
    ["Dwarf", "We walked in circles in THIS?"],
    ["", "Someone has hung green lanterns all along the way. On the stump, the frog from the wedding is tuning a tiny fiddle."]],
  [["Dwarf", "Small wood. Big fog. Never again."]]);
checkpoint("Ch XVI: wood, second fork", "weddingWood", { mazeStep: 1, mazeWrong: 1 }, []);
checkpoint("Ch XVI: wood, third fork", "weddingWood", { mazeStep: 2, mazeWrong: 1 }, []);
checkpoint("Ch XVI: through the wood", "greenHall", { mazeStep: 2, mazeDone: 1 }, []);
checkpoint("Ch XVI: back in the cleared wood", "weddingWood", { mazeStep: 2, mazeDone: 1, back_weddingWood: 1 }, []);

// ---- the hall's puzzle: a story-song for the wedding ----
// The Green King takes his toll in songs, and every guest brings a wedding gift. The dwarf has nothing but the
// story of his road, so he sings it, in three verses: the beetle army (Chapter VII), the raccoons in the keep
// (Chapter XII), and the grotto's lost names (Chapter XIV). Each verse can be sung three ways (the buttons come
// in a different order each verse):
//   true:  what really happened, told well. The hall joins the chorus, the music swells, the guests sway and
//          the lanterns brighten. On to the next verse.
//   boast: Orrin's idea, muttered beforehand. The music sours, the King frowns, and the verse is sung again.
//   flat:  true enough, but dull. The guests yawn, and the verse is sung again.
// Three true verses, and the King gives a boon: the Greenwood eye, which sees what is hidden. On the
// mountaintop (190-mountaintop.js) it keeps Orrin's spell off the dwarf. The way on opens.
// Coming back: the cake is half eaten, the guests are still humming the song, and the King asks for the
// chorus again (an optional encore: the whole hall sings and dances).
Object.assign(ITEMS, { greenEye: ["🧿", "Greenwood eye"] });
const songVerse = () => (S.flags.songDone ? 3 : Number(S.flags.songVerse || 0));
const SONG_FX = { fn: () => {} };   // the hall's lights and music, set by the room
const GREEN_SONG = [
  { // I. The beetle-shelled army.
    orrin: ["Orrin", "Say you fought the whole army alone, dwarf. Kings love a battle."],
    start: ["Dwarf", "Where to begin? With the beetle army, on the castle road."],
    order: ["boast", "true", "flat"],
    true: ["Borrow a shell, and knock", [
      ["Dwarf", "Oh, the beetles marched down the old castle road, and they never once stopped for a dwarf."],
      ["Dwarf", "So I put on a shell, and I knocked with my mallet, and the army stepped aside for me."]]],
    boast: ["Fight them all, alone", [
      ["Dwarf", "Oh, the beetles marched down the old castle road, ten thousand, with claws like swords."],
      ["Dwarf", "I fought every one of them, all on my own, and they ran off home to their mothers."]]],
    flat: ["A road, with beetles on it", [
      ["Dwarf", "There was a road, and there were beetles on it."],
      ["Dwarf", "And then, after a while, we were on the other side."]]],
    joins: [["", "The whole hall roars the chorus back: hey for the road, and the boots that walk it!"],
      ["Green King", "A borrowed shell! Now that is the way through an army."],
      ["Orrin", "Oh, how very humble."]],
    boastOrrin: ["Orrin", "It was a good lie. Nobody likes a good lie any more."],
    yawn: ["", "Not a sound from the hall. Down the table, the stag has fallen asleep standing up."],
  },
  { // II. The raccoon bandits in the abandoned keep.
    orrin: ["Orrin", "Now the raccoons. Make it a hundred bandits, and you cut down their king."],
    start: ["Dwarf", "Then the raccoons, in the old keep."],
    order: ["flat", "boast", "true"],
    true: ["Polish a shield, catch the moon", [
      ["Dwarf", "In the old keep the bandits sat thick on their loot, and they'd steal anything shiny at all."],
      ["Dwarf", "So I scrubbed an old shield, and I caught the moon in it, and they chased the light out of the door."]]],
    boast: ["Cut down the bandit king", [
      ["Dwarf", "In the old keep a hundred bandits lay waiting, and their king was as big as a bear."],
      ["Dwarf", "I cut him down with one swing of my axe, and the rest of them begged me for mercy."]]],
    flat: ["Some raccoons, in a keep", [
      ["Dwarf", "Some raccoons were living in a keep."],
      ["Dwarf", "Then they left. It was quite late by then."]]],
    joins: [["", "The guests sing the chorus louder. The lanterns burn brighter, and the badger is crying again."],
      ["Green King", "Moonlight in a shield! I like a dwarf who thinks."],
      ["Orrin", "Honest to a fault, our dwarf. To a fault."]],
    boastOrrin: ["Orrin", "Kings never have any taste for a story."],
    yawn: ["", "Not a sound. The fox eats his fifth honey cake, to pass the time."],
  },
  { // III. The grotto of lost souls.
    orrin: ["Orrin", "Now the grotto, and its ghosts. Say you drove them off with a word of power."],
    start: ["Dwarf", "And last, the grotto, and the lost souls."],
    order: ["true", "flat", "boast"],
    true: ["Give the lost their names back", [
      ["Dwarf", "In the grotto three souls had forgotten their names, and the dark had kept all of their things."],
      ["Dwarf", "So I gave back a boot, and a hat, and a doll, and they remembered: Old Pell, and Marrow, and Little Ansa."]]],
    boast: ["Drive off the ghosts", [
      ["Dwarf", "In the grotto a horde of foul ghosts came howling, as cold and as hungry as winter."],
      ["Dwarf", "I drove them all off with one word of power, and they never dared howl again."]]],
    flat: ["It was dark in the grotto", [
      ["Dwarf", "It was dark in the grotto. There were some ghosts."],
      ["Dwarf", "We gave them some things, and they went."]]],
    joins: [["", "The last chorus goes up into the rafters. The whole forest sings it, and the hall itself seems to sway."],
      ["The bride", "Oh, the little doll! I'm going to cry."],
      ["Green King", "That is a true song, dwarf. The forest heard every word of it, and it is glad."]],
    boastOrrin: ["Orrin", "Fine. Tell it your way, then."],
    yawn: ["", "Not a sound. The rabbit has started on the carrots, and nobody stops her."],
  },
];
const SONG_BOAST = [["", "The music sours. A fiddle squeals, a pipe goes flat, and the Green King frowns."],
  ["Green King", "The forest knows a lie when it hears one."],
  ["Green King", "Sing that verse again, dwarf. The way it happened."]];
const SONG_FLAT = ["Green King", "True enough, I'm sure. But that isn't a song. Again, with some heart in it."];
const SONG_AGAIN = ["Dwarf", "Again, then. From the top of the verse."];
// One verse: Orrin's whisper and the first line (or, sung again, just the dwarf), then the three ways to sing it.
function songTurn(n, again) {
  const v = GREEN_SONG[n];
  const way = (kind) => [v[kind][0], () => [...v[kind][1], ...songAfter(n, kind)]];
  return [...(again ? [SONG_AGAIN] : [v.orrin, v.start]), { choices: v.order.map(way) }];
}
function songAfter(n, kind) {
  const v = GREEN_SONG[n];
  if (kind === "boast") return [() => SONG_FX.fn("sour"), ...SONG_BOAST, v.boastOrrin, ...songTurn(n, true)];
  if (kind === "flat") return [() => SONG_FX.fn("flat"), v.yawn, SONG_FLAT, ...songTurn(n, true)];
  return [() => { S.flags.songVerse = n + 1; save(); SONG_FX.fn("true"); }, ...v.joins, ...(n < 2 ? songTurn(n + 1) : SONG_BOON())];
}
const SONG_BOON = () => [
  ["Green King", "A gift for a gift, then. This is a Greenwood eye. It sees what is hidden."],
  ["Green King", "Wear it close. On a high road, it's good to have one more eye open."],
  ...take("greenEye"),
  () => { S.flags.songDone = true; save(); renderExits(); SONG_FX.fn("boon"); },
  ["", "A green eye, carved from heartwood, on a plaited cord. The dwarf could swear it blinked at him."],
  ["Orrin", "Green trinkets. They never work."],
  ["Sir Wendeline", "It suits you, friend."],
  ["Green King", "The way to Horned Mountain is open. Go well, honest dwarf."]];
// Talking to the Green King: before the song, during it, after it, and coming back (the encore).
function greenKingSay() {
  const f = S.flags, n = songVerse();
  if (f.back_greenHall) return f.songEncore ? [["Green King", "Sing it at your own wedding, dwarf. We'll all come."]]
    : [["Green King", "Our honest dwarf, back again! Will you give us the chorus once more?"],
      { choices: [["Sing the chorus", () => [() => SONG_FX.fn("encore"),
        ["", "The dwarf climbs up on a bench and sings it again. The whole hall roars it back, and the stag dances."],
        ["Sir Wendeline", "I know all the words now!"],
        ["Orrin", "Once was plenty."],
        () => { f.songEncore = true; save(); }]],
      ["Not now", () => [["Green King", "Then eat, at least. There's half a cheese left."]]]] }];
  if (n === 3) return [["Green King", "Merchants come and go on my highway. I take my toll in songs, not coin."], ["Green King", "You go to Horned Mountain? Then may the Eye not see you."]];
  if (!f.songAsked) return [["Green King", "Merchants come and go on my highway. I take my toll in songs, not coin."],
    ["Green King", "And every guest brings a wedding gift. What have you brought us, dwarf?"],
    ["Dwarf", "Nothing, I'm afraid. Only the road I came by, and the story of it."],
    ["Green King", "A story! Then sing it for us. Sing us your road, and the hall will join in."],
    () => { f.songAsked = true; save(); },
    ...songTurn(0)];
  return [["Green King", "Back to your song, dwarf. The hall is waiting."], ...songTurn(n)];
}

// The hall is big (17 by 12, and tall), so a camera follows the dwarf about. The couple sit at the high table,
// against the great living tree at the back; the guests sit down two long tables, one each side; down the
// middle runs the moss carpet, room to walk up and pay your respects.
chapterRoom("greenHall", {
  ch: 16, name: "The Green King's Hall", w: 17, d: 12, h: 4.8,
  wall: "leaves", floor: "wood", ceil: 0x0a1408, wallRep: 2.2,
  back: ["weddingWood", "tangled wood"], next: ["hornedMountain", "horned mountain"],
  nextOpen: () => !!S.flags.songDone,
  nextLocked: [["Green King", "Leaving before the gifts, dwarf? Not from my wedding."],
    ["Dwarf", "A gift. And I've nothing but the boots I stand in."]],
  doorCols: ["#1a2a12", "#3a5a2a"],
  light: { amb: 0x56664a, dir: [0.2, -1, -0.3], dirCol: 0x405030,
    pts: [[[0, 2.6, -3.4], 0xd0ff90, 8.5], [[-4.8, 2.0, -0.2], 0xffd080, 6.5], [[4.8, 2.0, -0.2], 0xffd080, 6.5]] },
  fog: [0x081006, 10, 26],
  goal: "Attend the Green King's wedding.",
  onEnter: [["", "A hall grown, not built: living branches for rafters, moss for carpet. A wedding feast is laid, and half the forest has come."],
    ["Green King", "A dwarf! At my wedding! Sit, eat. Today, every traveller on the highway is my guest."]],
}, (L, R, w, d) => {
  const H = 4.8;
  // The walk and the camera: the whole floor. He comes in by the doors on the side walls, so he starts beside them.
  L.walk = [-w / 2 + 0.7, w / 2 - 0.7, -d / 2 + 1.6, d / 2 - 0.6]; L.walkSide = null;
  L.start = [-w / 2 + 1.4, 1.4]; L.entries.weddingWood = L.start.slice(); L.entries.hornedMountain = [w / 2 - 1.4, 1.4];
  followCam(L, 3.3, 7.4, 4.4, [-2.6, 2.6]);
  const ball = (r, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 9, 6); g.scale(sx, sy, sz); return g; };
  const cyl = (r, h, r2 = r, n = 10) => { const g = new THREE.CylinderGeometry(r, r2, h, n); g.translate(0, h / 2, 0); return g; };
  const FLOWERS = [0xe0e070, 0xf0a0c0, 0xffffff];
  const flowerM = FLOWERS.map((c) => mat({ color: c, em: 0.5 }));
  const flower = () => flowerM[(rnd() * 3) | 0];
  const moss = mat({ map: T.grass, color: 0x52803a, rep: [3, 5] });

  // ---- the hall itself: living trees for pillars, their branches meeting overhead for rafters ----
  const bark = mat({ color: 0x4a3a26 }), barkDark = mat({ color: 0x3a2c1c });
  const leafM = [mat({ color: 0x2e5a22 }), mat({ color: 0x3e6a2a }), mat({ color: 0x24481a })];
  const RAFTERS = [-4.9, -2.5, -0.2];   // (none over the front, where the camera looks in, or by the doors)
  RAFTERS.forEach((z, i) => {
    [-1, 1].forEach((side) => {   // a trunk up each wall
      const x = side * (w / 2 - 0.35);
      put(L, cyl(0.42, 3.1, 0.55, 8), i % 2 ? bark : barkDark, x, 0, z);
      [0, 2.1, 4.2].forEach((a) => put(L, boxG(0.7, 0.16, 0.2), barkDark, x + Math.cos(a) * 0.4, 0, z + Math.sin(a) * 0.4, -a));   // roots
    });
    // The arch: a bough from each side, up to meet in the middle.
    const N = 8;
    for (let k = 0; k < N; k++) {
      const a0 = k / N, a1 = (k + 1) / N, X = (u) => -w / 2 + 0.35 + u * (w - 0.7), Y = (u) => 3.0 + Math.sin(u * Math.PI) * 1.4;
      const x0 = X(a0), x1 = X(a1), y0 = Y(a0), y1 = Y(a1), len = Math.hypot(x1 - x0, y1 - y0);
      const b = put(L, boxG(len + 0.1, 0.28, 0.32), k % 2 ? bark : barkDark, (x0 + x1) / 2, (y0 + y1) / 2 - 0.14, z);
      b.rotation.z = Math.atan2(y1 - y0, x1 - x0);
      put(L, new THREE.IcosahedronGeometry(0.5 + (k % 3) * 0.15, 0), leafM[k % 3], x1, y1 + 0.1, z + (k % 2 ? 0.3 : -0.3), k);
    }
  });
  // Leaves thick under the roof.
  scatter(L, 40, [-8, 8, -5.8, 1.6], (x, z) => put(L, new THREE.IcosahedronGeometry(0.5 + rnd() * 0.5, 0), leafM[(rnd() * 3) | 0], x, H - 0.3 - rnd() * 0.4, z, rnd() * 3));
  // The great tree at the back, that the hall grew from, and the couple's leafy thrones before it.
  put(L, cyl(1.1, H, 1.5, 10), barkDark, 0, 0, -d / 2 - 0.3);
  [-1.3, -0.4, 0.5, 1.4].forEach((x, i) => put(L, boxG(0.5, 0.3, 1.4), bark, x * 1.1, 0, -d / 2 + 0.6, (i - 1.5) * 0.4));
  // A low dais behind the high table, so the couple and their nearest guests are seen over the feast.
  const DAIS = 0.32;
  put(L, boxG(7.4, DAIS, 1.4), mat({ map: T.wood, color: 0x6a5838 }), 0, 0, -5.05);
  put(L, floorG(7.2, 1.2), moss, 0, DAIS + 0.01, -5.05);
  [-0.6, 0.6].forEach((x) => {
    put(L, boxG(0.85, 2.1, 0.16), leafM[0], x, DAIS, -5.6);
    put(L, boxG(0.85, 0.12, 0.6), leafM[1], x, DAIS + 0.5, -5.35);
    scatter(L, 7, [x - 0.4, x + 0.4, -5.51, -5.51], (bx) => put(L, ball(0.1), flower(), bx, DAIS + 1.7 + rnd() * 0.4, -5.5));
  });
  // Garlands: strings of flowers swinging low across the hall from bough to bough, and round the high table.
  RAFTERS.forEach((z) => {
    for (let x = -w / 2 + 0.6; x < w / 2 - 0.5; x += 0.42) put(L, new THREE.SphereGeometry(0.09, 5, 4), flower(), x, 3.0 + Math.sin((x / w + 0.5) * Math.PI) * 0.9 - 0.55 * Math.abs(Math.sin(x * 0.55)), z + 0.22);
  });
  [-1, 1].forEach((side) => {   // and lengthways, over each long table
    for (let z = -4.5; z < 1.1; z += 0.38) put(L, new THREE.SphereGeometry(0.08, 5, 4), flower(), side * 4.8, 2.9 - 0.4 * Math.abs(Math.sin((z + 4.6) / 2.8 * Math.PI)), z);
  });
  // Green lanterns hung from the boughs.
  const lanternM = mat({ color: 0x90ff70, em: 1 });
  const lanterns = [];
  RAFTERS.forEach((z) => [-4.8, -1.8, 1.8, 4.8].forEach((x) => {
    const y = 3.0 + Math.sin((x / w + 0.5) * Math.PI) * 1.4 - 0.2;
    put(L, boxG(0.02, y - 2.5, 0.02), barkDark, x, 2.5, z);
    lanterns.push(put(L, boxG(0.22, 0.28, 0.22), lanternM, x, 2.3, z));
  }));
  // Moss for carpet, up the middle to the high table, and in patches about the floor.
  L.scene.children.find((o) => o.isMesh).material.uniforms.uColor.value.setHex(0x9a8462);   // the floor (the room's first mesh), dark with age
  put(L, floorG(3.2, 9.4), moss, 0, 0.03, 0.6);
  put(L, floorG(8.2, 1.6), moss, 0, 0.034, -3.4);
  scatter(L, 16, [-7.8, 7.8, -5.4, 5.4], (x, z) => { if (Math.abs(x) > 3.6 && Math.abs(x) < 6.2) return; put(L, new THREE.CircleGeometry(0.3 + rnd() * 0.4, 7).rotateX(-Math.PI / 2), mat({ color: 0x4a7a32 }), x, 0.02, z); });

  // ---- the tables ----
  // table(x, z, len, ry, hot): a long table (len along its own x), its cloth and legs; returns it, with
  // on(geometry, material, x, z, y) to put things on top (x along it, z across: -0.5 is the far edge).
  const TOP = 0.8, wood = mat({ map: T.wood }), cloth = mat({ color: 0x4a7a32 }), legM = mat({ color: 0x3a2a1a });
  const table = (x, z, len, ry, hot) => {
    const g = group(L, x, 0, z, ry, hot);
    put(L, boxG(len, 0.08, 1.0), wood, 0, 0.72, 0, 0, null, g);
    put(L, boxG(len, 0.01, 1.0), cloth, 0, TOP, 0, 0, null, g);
    for (let k = 0; k <= Math.round(len / 3); k++) [-0.4, 0.4].forEach((zz) => put(L, boxG(0.1, 0.72, 0.1), legM, -len / 2 + 0.2 + k * (len - 0.4) / Math.round(len / 3), 0, zz, 0, null, g));
    g.on = (geo, m, px, pz, y = 0) => put(L, geo, m, px, TOP + y, pz, 0, null, g);
    return g;
  };
  const feast = [["Dwarf", "Roast boar, honey cakes, and a cheese the size of a cartwheel. I could weep."]];
  // Bits of feast, for any table.
  const bread = (t, x, z) => t.on(ball(0.16, 1.5, 0.6, 0.8), mat({ color: 0xb87a3a }), x, z, 0.06);
  const fruit = (t, x, z) => {
    t.on(cyl(0.16, 0.08, 0.09), mat({ color: 0x6a4a2a }), x, z);
    for (let k = 0; k < 6; k++) t.on(ball(0.055), mat({ color: [0xd02a1a, 0x7ab030, 0x7a3a9a, 0xe8a020][(rnd() * 4) | 0] }), x + (rnd() - 0.5) * 0.18, z + (rnd() - 0.5) * 0.18, 0.09 + rnd() * 0.05);
  };
  const cakes = (t, x, z) => { for (let k = 0; k < 4; k++) t.on(cyl(0.12 - k * 0.015, 0.06), mat({ color: [0xd09a3a, 0xe0b050][k % 2] }), x, z, k * 0.06); };
  const place = (t, x, z) => { t.on(cyl(0.12, 0.015, 0.12, 12), mat({ color: 0xe8e0d0 }), x, z); t.on(cyl(0.04, 0.12, 0.03, 8), mat({ color: 0xc8a040, em: 0.2 }), x + 0.17, z - 0.02); };
  const candle = (t, x, z) => { t.on(cyl(0.03, 0.22), mat({ color: 0xf0ead8 }), x, z); t.on(ball(0.035, 1, 1.6, 1), mat({ color: 0xffd080, em: 1 }), x, z, 0.26); };

  // The high table, across the back: the couple's.
  const HZ = -4.0, high = table(0, HZ, 7.0, 0, { name: "Wedding feast", say: feast, stand: [0, -2.9] });
  solid(L, 0, HZ, 7.0, 1.0);
  // The wedding cake, in front of the couple.
  const cake = [];   // (coming back, the top tiers are eaten)
  [[0.3, 0.16, 0xf4ece0], [0.22, 0.14, 0xf8f0e8], [0.14, 0.12, 0xf4ece0]].reduce((y, [r, h, c]) => (cake.push(high.on(cyl(r, h), mat({ color: c, em: 0.2 }), 0, -0.1, y)), y + h), 0);
  scatter(L, 7, [-0.25, 0.25, -0.3, 0.1], (x, z) => high.on(ball(0.035), mat({ color: 0xf0a0c0, em: 0.4 }), x, z, 0.17));
  // Roast boar on a platter, with an apple.
  high.on(cyl(0.38, 0.02, 0.38, 14), mat({ color: 0xc8c0a8 }), -1.2, 0);
  high.on(ball(0.3, 1.3, 0.7, 0.8), mat({ color: 0x8a4a22 }), -1.2, 0, 0.16);
  high.on(ball(0.07), mat({ color: 0xd02a1a }), -0.82, 0, 0.17);
  // The cheese the size of a cartwheel.
  high.on(cyl(0.35, 0.2, 0.35, 12), mat({ color: 0xe8c860 }), 1.2, 0);
  cakes(high, -2.1, 0.05);
  [[2.0, 0.1], [-2.85, -0.05], [3.0, 0.15]].forEach(([x, z]) => bread(high, x, z));
  [[2.55, -0.05], [-1.75, -0.15], [0.7, 0.2]].forEach(([x, z]) => fruit(high, x, z));
  for (let k = 0; k < 7; k++) {   // a heap of mushrooms
    const x = -0.7 + (rnd() - 0.5) * 0.3, z = 0.15 + (rnd() - 0.5) * 0.2;
    high.on(cyl(0.012, 0.05), mat({ color: 0xe8e0d0 }), x, z);
    high.on(ball(0.04, 1, 0.5, 1), mat({ color: 0xc8402a }), x, z, 0.05);
  }
  [-3.1, -2.3, -1.4, 1.4, 2.3, 3.1].forEach((x) => place(high, x, -0.3));
  [-2.5, -0.7, 0.7, 2.5].forEach((x) => candle(high, x, -0.05));
  // A swag of flowers along the front of the high table.
  for (let x = -3.4; x <= 3.4; x += 0.2) put(L, new THREE.SphereGeometry(0.07, 5, 4), flower(), x, 0.7 - 0.18 * Math.abs(Math.sin(x * 1.3)), HZ + 0.52);

  // The two long tables, down each side, the guests along their outer sides.
  const SIDE = 4.8, SZ = -1.3, SLEN = 5.2;   // centre x (each side), centre z, length
  [-1, 1].forEach((side) => {
    const t = table(side * SIDE, SZ, SLEN, side * Math.PI / 2, { name: "Wedding feast", say: feast, stand: [side * (SIDE - 1.0), SZ + 0.4] });
    solid(L, side * (SIDE + 0.35), SZ, 1.7, SLEN);   // the table, and the benches along its outer side
    // Along it (its own x runs down the hall, from the back to the front for the left table).
    const s = -side;   // so "x" below is the same direction (toward the back) on both
    place(t, s * 1.9, 0.3); place(t, s * 0.8, 0.3); place(t, s * -0.3, 0.3); place(t, s * -1.4, 0.3);
    place(t, s * 1.3, -0.3); place(t, s * 0.2, -0.3); place(t, s * -0.9, -0.3); place(t, s * -2.0, -0.3);
    bread(t, s * 1.4, 0); fruit(t, s * 0.4, 0.05); cakes(t, s * -0.8, -0.05); bread(t, s * -1.9, 0.05);
    candle(t, s * 2.2, 0); candle(t, s * -0.2, 0); candle(t, s * -2.3, 0);
    // A roast on each: a goose on the left, a great pie on the right.
    if (side < 0) { t.on(cyl(0.3, 0.02, 0.3, 12), mat({ color: 0xc8c0a8 }), s * 0.9, 0); t.on(ball(0.2, 1.2, 0.8, 0.9), mat({ color: 0xc08038 }), s * 0.9, 0, 0.1); }
    else t.on(cyl(0.26, 0.14, 0.3, 12), mat({ color: 0xc89048 }), s * 0.9, 0);
    // Benches on the outer side.
    put(L, boxG(0.4, 0.42, SLEN), wood, side * (SIDE + 0.85), 0, SZ);
  });

  // The company, out in the middle of the hall. (Nevira, if she's along, comes in with the dwarf.)
  company(L, {
    w: [-2.2, 1.6], o: [2.2, 1.6],
    wSay: () => S.flags.songAsked && !S.flags.songDone ? [["Sir Wendeline", "Just tell it how it was, friend. It was good enough the first time."]]
      : [["Sir Wendeline", "A whole forest at one table, and not one sword drawn. I could get used to this."]],
    oSay: () => S.flags.songDone ? [["Orrin", "Eat up, friend. Horned Mountain won't feed us."]]
      : S.flags.songAsked ? [["Orrin", "A song for a king should be big, dwarf. Then again, this king seems to like them true."]]
      : [["Orrin", "Every guest is taking a gift up to the Green King. We ought to pay our respects."]],
  });
  // The guests.
  if (!SPR.foxGuest) pixelSprite("foxGuest", [
    "..o.....o...",
    "..oo...oo...",
    "..ooooooo...",
    ".ookoooko...",
    ".ooowwwooo..",
    "..owwkwwo...",
    "...wwwww....",
    "..ggggggg...",
    ".oggyggggo..",
    ".ogggygggo..",
    "..ggggggg...",
    "..ooooooo..o",
    "..ooooooo.oo",
    "..oo...oo.ow",
  ], { o: "#d0702a", w: "#f0e8d8", k: "#1a1a1a", g: "#3a6a2a", y: "#e8c840" });
  if (!SPR.badgerGuest) pixelSprite("badgerGuest", [
    "..gg....gg..",
    ".gkkwwwwkkg.",
    ".gkekwwkekg.",
    ".gkkwwwwkkg.",
    "..gkwwwwkg..",
    "...gwkkwg...",
    "....gggg....",
    "..pppppppp..",
    ".gppppppppg.",
    ".gppwppwppg.",
    "..pppppppp..",
    "..gggggggg..",
    "..gg....gg..",
  ], { g: "#6a6a68", w: "#f0f0e8", k: "#1a1a1a", e: "#e0e0d0", p: "#7a4a8a" });
  if (!SPR.rabbitGuest) pixelSprite("rabbitGuest", [
    "..b...b...",
    ".bpb.bpb..",
    ".bpb.bpb..",
    ".bpb.bpb..",
    ".bbbbbbb..",
    "bbkbbbkbb.",
    "bbbbpbbbb.",
    ".bwwwwwb..",
    "..pwwwp...",
    ".bbbbbbb..",
    ".bwwwwwb..",
    ".bbbbbbb..",
    "..bb.bb...",
  ], { b: "#b09070", p: "#f0a0b0", k: "#1a1a1a", w: "#f0e8d8" });
  if (!SPR.owlGuest) pixelSprite("owlGuest", [
    ".b......b.",
    ".bbbbbbbb.",
    "bwwbbbbwwb",
    "wykwbbwykw",
    "bwwboobwwb",
    ".bbbbbbbb.",
    "bllllllllb",
    "bllbllbllb",
    "bllllllllb",
    ".bllllllb.",
    "..bbbbbb..",
    "..o....o..",
  ], { b: "#8a6a40", w: "#f0e8d0", y: "#e8c020", k: "#1a1a1a", o: "#e09030", l: "#c8b080" });
  if (!SPR.stagGuest) pixelSprite("stagGuest", [
    "a..a..a..a..",
    ".aa....aa...",
    "..a....a....",
    ".dddddddd...",
    "dd.dkddkd.dd",
    "...dddddd...",
    "...ddwwdd...",
    "....dkkd....",
    "....dddd....",
    "...dddddd...",
    "..dwwwwwwd..",
    "..dddddddd..",
    "..dddddddd..",
    "..dd....dd..",
    "..d......d..",
  ], { a: "#6a4a2a", d: "#b07a48", k: "#1a1a1a", w: "#f0e8d8" });
  const GUESTS = {
    foxGuest: ["Fox", [["", "A fox in a green waistcoat. He has eaten four honey cakes, and he's hiding a fifth."]]],
    badgerGuest: ["Badger", [["", "A badger in her best shawl, crying happily into a napkin."]]],
    rabbitGuest: ["Rabbit", [["", "A rabbit with her eye on the carrots. Nobody has asked her to share yet."]]],
    owlGuest: ["Owl", [["", "An owl, here to write the wedding down in a very small book."]]],
    stagGuest: ["Stag", [["", "A stag, too tall for the benches. He eats standing up, and very politely."]]],
  };
  // Down each long table, along its outer side: you talk to them across the table, from the carpet side.
  const crowd = [];   // every guest, to sway with the song
  const guest = (key, x, z, h, face = 1) => {
    const c = addChar(L, key, x, z, h, { name: GUESTS[key][0], say: GUESTS[key][1], stand: [Math.sign(x) * (SIDE - 1.0), z + 0.1] }, "");
    c.face = face; crowd.push(c); return c;
  };
  guest("foxGuest", -5.75, -3.2, 1.3); guest("owlGuest", -5.75, -2.0, 1.2); guest("badgerGuest", -5.75, -0.8, 1.25); guest("rabbitGuest", -5.75, 0.4, 1.35);
  guest("rabbitGuest", 5.75, -3.2, 1.35, -1); guest("foxGuest", 5.75, -2.0, 1.3, -1); guest("owlGuest", 5.75, -0.8, 1.2, -1); guest("badgerGuest", 5.75, 0.4, 1.25, -1);
  // The stag, too tall for the benches, eats standing at the foot of the right-hand table.
  const stag = addChar(L, "stagGuest", 4.8, 1.85, 1.55, { name: "Stag", say: GUESTS.stagGuest[1], stand: [3.7, 2.0] }, "");
  stag.face = -1; crowd.push(stag);
  solidCircle(L, 4.8, 1.85, 0.3);
  // More guests up at the high table, either side of the couple, and a rabbit at the foot of the left table,
  // eyeing the carrots. (Half the forest came: not everyone has something to say.)
  [["owlGuest", -2.4, -4.7, 1.2, 1], ["badgerGuest", -1.5, -4.7, 1.25, 1], ["foxGuest", 1.5, -4.7, 1.3, -1], ["rabbitGuest", 2.4, -4.7, 1.35, -1],
    ["rabbitGuest", -4.8, 1.85, 1.15, 1]].forEach(([k, x, z, h, fc]) => { const c = addChar(L, k, x, z, h); c.face = fc; if (z < -4.4) c.yOff = DAIS; crowd.push(c); });
  solidCircle(L, -4.8, 1.85, 0.3);
  if (!SPR.greenKing) pixelSprite("greenKing", [
    "...y.y.y.y....",
    "...yyyyyyy....",
    "...ggggggg....",
    "..gsssssssg...",
    "..gskssskdg...",
    "..gggsssggg...",
    "..ggggggggg...",
    ".ggggggggggg..",
    ".lgggggggggl..",
    "..ggggggggg...",
    "..ggggggggg...",
    "..ggggggggg...",
    "...kk...kk....",
  ], { y: "#e8c840", g: "#3a7a2a", s: "#a8c890", k: "#1a2a12", d: "#1a2a12", l: "#a8c890" });
  if (!SPR.bride) pixelSprite("bride", [
    "...fwfwfw.....",
    "...hhhhhh.....",
    "..hhsssssh....",
    "..hhskssks....",
    "..hhssssss....",
    "..hh.sss......",
    "..wwwwwwww....",
    ".wwwwwwwwww...",
    ".swwwwwwwws...",
    "..wwwwwwww....",
    ".wwwwwwwwww...",
    "wwwwwwwwwwww..",
  ], { f: "#f0a0c0", w: "#f0f0e8", h: "#c89048", s: "#f0d8c0", k: "#2a2018" });
  // The couple, behind the high table, before their thrones.
  const king = addChar(L, "greenKing", -0.6, -4.75, 1.45, {
    name: "Green King", stand: [-0.5, -2.9],
    say: greenKingSay,
  }, "Green King");
  const bride = addChar(L, "bride", 0.6, -4.75, 1.2, { name: "The bride", stand: [0.5, -2.9], say: [["The bride", "He's lovely, really. A bit mossy. You get used to it."]] }, "The bride");
  bride.face = -1;
  king.yOff = bride.yOff = DAIS;

  // ---- the song: the music, the lanterns and the guests answer it ----
  // swell: a true verse (the music lifts, the lanterns flare, the guests sway). sour: a boast (the music bends
  // flat, the lanterns gutter). droop: a flat verse (the guests sag). The lanterns brighten with each true verse.
  let swell = 0, sour = 0, droop = 0, dance = 0, bump = 0, beatN = 0;
  L.song = { fx: [] };   // what has happened, for tests
  SONG_FX.fn = (kind) => {
    L.song.fx.push(kind);
    if (kind === "true" || kind === "boon" || kind === "encore") { swell = 1; dance = kind === "encore" ? 16 : 9; MUSIC.lift = Math.max(MUSIC.lift, 2.2); }
    else if (kind === "sour") { sour = 1; dance = 0; MUSIC.sour = 1; }
    else if (kind === "flat") { droop = 1; dance = 0; }
  };
  L.onBeat = () => {
    bump = 1; beatN++;
    if (dance > 0) crowd.forEach((c, i) => { if ((i + beatN) % 2) c.hopT = 0.22; });
  };
  L.update = (t, dt) => {
    const f = S.flags, n = songVerse();
    swell = Math.max(0, swell - dt * 0.12); sour = Math.max(0, sour - dt * 0.35); droop = Math.max(0, droop - dt * 0.25);
    dance = Math.max(0, dance - dt); bump = Math.max(0, bump - dt * 3);
    if (swell > 0) MUSIC.lift = Math.max(MUSIC.lift, 1 + 1.2 * swell);
    // Coming back, the guests are still humming it: a gentle sway all the time.
    const sway = dance > 0 ? 0.13 : f.back_greenHall ? 0.05 : 0;
    crowd.forEach((c, i) => {
      c.body.rotation.z = Math.sin(t * 2.4 + i * 1.7) * sway;
      c.scaleMul = 1 - 0.07 * droop;
    });
    const glow = Math.min(1, 0.5 + 0.13 * n + 0.4 * swell + (n || dance ? 0.12 * bump : 0));
    lanternM.uniforms.uEm.value = glow * (1 - 0.55 * sour * (0.6 + 0.4 * Math.sin(t * 23)));
    cake[1].visible = cake[2].visible = !f.back_greenHall;
  };
});

sceneGoal("greenHall", () => {
  const f = S.flags, n = songVerse();
  if (f.back_greenHall) return f.songEncore ? "On to Horned Mountain." : "The Green King would like the chorus again.";
  if (n === 3) return "On to Horned Mountain.";
  if (f.songAsked) return "Sing the Green King the story of your road. Tell it true. (Verse " + (n + 1) + " of 3.)";
  return "Attend the Green King's wedding. Every guest brings him a gift.";
});
solvedRoom("greenHall", () => !!S.flags.songDone,
  [["", "The feast has gone on without them. The cake is half gone, and the guests are still humming the dwarf's song."],
    ["Dwarf", "They're still singing it. My song."]],
  [["Dwarf", "Still feasting. I respect that."]]);
const HALL_IN = { mazeStep: 2, mazeDone: 1, back_weddingWood: 1 };
const HALL_SUNG = { ...HALL_IN, songAsked: 1, songVerse: 3, songDone: 1, got_greenEye: 1 };
checkpoint("Ch XVI: the wedding song, one verse sung", "greenHall", { ...HALL_IN, songAsked: 1, songVerse: 1 }, ["mallet", "husk"]);
checkpoint("Ch XVI: the wedding song is sung", "greenHall", HALL_SUNG, ["mallet", "husk", "greenEye"]);
checkpoint("Ch XVI: back in the hall", "greenHall", { ...HALL_SUNG, back_greenHall: 1 }, ["mallet", "husk", "greenEye"]);
