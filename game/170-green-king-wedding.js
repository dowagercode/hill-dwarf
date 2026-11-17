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
const MAZE_X = { left: -3.6, middle: 0, right: 3.6 };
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

chapterRoom("weddingWood", {
  ch: 16, name: "The Tangled Wood", outdoor: true, w: 12, d: 8,
  floor: "leaves", floorColor: 0xa0b090,
  light: { amb: 0x8a9480, dir: [0.2, -1, -0.4], dirCol: 0x5a6450, pts: [] },
  fog: [0x9aa894, 5, 15],
  onEnter: [["", "Past the village, the road runs into a wood. The fog comes down, thick as wool."],
    ["Dwarf", "The Green King's hall is through here somewhere. I can smell the roast boar."],
    ["Sir Wendeline", "The path splits already. Which way?"]],
}, (L, R) => {
  const f = S.flags, st = mazeStep;
  const FOG_HEAVY = L.fog, FOG_LIGHT = [0xb8c4ac, 9, 26];
  // Things that belong to one fork (0-2) or to the cleared wood (3).
  const only = [];
  const at = (o, ...states) => { only.push([o, states]); return o; };

  const bark = mat({ color: 0x3a3428 }), barkDark = mat({ color: 0x24201a });
  const leaf = mat({ color: 0x2e4626 }), leafDark = mat({ color: 0x1e3018 });
  // The wood all round: thick at the back, thinner at the sides, a few in front.
  const gaps = Object.values(MAZE_X);
  for (let i = 0; i < 46; i++) {
    const x = (woodRnd() - 0.5) * 22, z = -3.6 - woodRnd() * 9;
    if (z > -6.5 && gaps.some((g) => Math.abs(x - g) < 1.0)) continue;   // keep the path mouths clear
    const tree = crookedTree(L, x, z, 2.6 + woodRnd() * 2.6, { bark: woodRnd() < 0.5 ? bark : barkDark, leaf: woodRnd() < 0.5 ? leaf : leafDark });
    if (x < -1.6 && z < -6.5) tree.visible = false;   // a gap, where the far-off toadstool house shows through (200-mushroom-home.js)
  }
  [[-6.6, -2.4], [-7.2, 0.4], [-6.4, 2.8], [6.6, -2.2], [7.0, 0.6], [6.5, 3.0], [-5.6, 4.4], [5.2, 4.8], [-8.5, -1], [8.6, -0.6]]
    .forEach(([x, z]) => crookedTree(L, x, z, 3 + woodRnd() * 1.6, { bark: barkDark, leaf: leafDark }));
  // A tree that closes a path mouth: the middle at the first fork; left and right once the fog lifts.
  at(crookedTree(L, MAZE_X.middle + 0.2, -3.9, 3.6, { bark, leaf }), 0);
  at(crookedTree(L, MAZE_X.left, -4.0, 3.4, { bark, leaf: leafDark }), 3);
  at(crookedTree(L, MAZE_X.right - 0.2, -3.8, 3.8, { bark: barkDark, leaf }), 3);
  // Ferns and mushrooms underfoot.
  const fern = mat({ color: 0x3e5e2c }), cap = mat({ color: 0xc8b8a0 });
  scatter(L, 70, [-8, 8, -3.4, 4], (x, z) => { if (Math.abs(x) < 1.2 && z > -1) return; put(L, boxG(0.3, 0.05, 0.08), fern, x, 0.05, z, rnd() * 3); });
  scatter(L, 14, [-6, 6, -3, 3.5], (x, z) => { put(L, boxG(0.03, 0.08, 0.03), cap, x, 0, z); put(L, boxG(0.1, 0.03, 0.1), cap, x, 0.08, z); });

  // The paths: one in from the front, then a fork to each mouth at the back.
  const dirt = mat({ map: T.dirt, color: 0xe0c8a0, rep: [1, 3] });
  put(L, floorG(1.3, 5), dirt, 0, 0.04, 1.6);
  const forkDirt = mat({ map: T.dirt, color: 0xf0d8b0, rep: [1, 3], fog: 0.6 });   // the forks show a little through the fog
  const pathStrip = (p) => {
    const x = MAZE_X[p], dz = -3.6 + 0.8, len = Math.hypot(x, dz);
    const g = group(L, x / 2, 0.035, (-3.6 - 0.8) / 2, Math.atan2(x, dz));
    put(L, floorG(1.4, len + 0.8), forkDirt, 0, 0, 0, 0, null, g);
    put(L, floorG(1.4, 6), forkDirt, 0, 0, len / 2 + 3, 0, null, g);   // on into the fog
    return g;
  };
  const strips = { left: pathStrip("left"), middle: pathStrip("middle"), right: pathStrip("right") };

  // Each path mouth: walking into it is how you choose.
  const hitBox = mat({ color: 0x000000, alpha: 0 });   // invisible, just for clicking
  Object.keys(MAZE_X).forEach((p) => {
    const x = MAZE_X[p];
    const g = group(L, x, 0, -3.5, 0, {
      name: p[0].toUpperCase() + p.slice(1) + " path", exit: true,
      show: () => st() < 3 && MAZE[st()].paths.includes(p),
      run: () => mazeWalk(p),
      stand: [x * 0.92, -2.2],
    });
    put(L, boxG(1.6, 2.2, 0.2), hitBox, 0, 0, 0, 0, null, g);
  });

  // ---- the first fork: the hollow stump, a green ribbon on the right ----
  const stump = group(L, -1.3, 0, -1.2, 0.4, {
    name: "Hollow stump", show: () => st() === 0 || st() === 3,
    say: () => st() === 3 ? [["Dwarf", "Gerald. Or whatever your name is. You look smaller without the fog."]]
      : [["", "A great hollow stump, split by lightning long ago."], ["Dwarf", "Hard to forget a stump like that. Good. Something to steer by."]],
    stand: [-0.7, -0.5],
  });
  solidCircle(L, -1.3, -1.2, 0.6, () => st() === 0 || st() === 3);
  put(L, new THREE.CylinderGeometry(0.55, 0.7, 0.7, 8, 1, true), mat({ color: 0x4a3e2e, side: THREE.DoubleSide }), 0, 0.35, 0, 0, null, stump);
  put(L, new THREE.CircleGeometry(0.52, 8).rotateX(-Math.PI / 2), mat({ color: 0x14100c }), 0, 0.62, 0, 0, null, stump);
  [0, 2.1, 4.2].forEach((a) => put(L, boxG(0.5, 0.12, 0.14), mat({ color: 0x3a3022 }), Math.cos(a) * 0.65, 0, Math.sin(a) * 0.65, -a, null, stump));
  // An old signpost, no help at all.
  const post = group(L, 1.6, 0, -1.7, 0, {
    name: "Old signpost", show: () => st() === 0,
    say: [["", "An old signpost. Every one of its arms says FEAST, and they all point different ways."], ["Dwarf", "Very helpful. Thank you, signpost."]],
    stand: [1.6, -0.9],
  });
  put(L, boxG(0.09, 1.6, 0.09), mat({ map: T.wood }), 0, 0, 0, 0, null, post);
  solidCircle(L, 1.6, -1.7, 0.1, () => st() === 0);
  [0.6, 2.4, 4.0].forEach((a, i) => { const arm = put(L, planeG(0.55, 0.14), mat({ map: signTex("FEAST"), side: THREE.DoubleSide }), 0, 1.15 + i * 0.17, 0, a, null, post); arm.rotation.z = (i - 1) * 0.15; });
  // The ribbon: tied on a branch over the right-hand path.
  const ribbon = group(L, MAZE_X.right + 0.9, 0, -3.3, 0, {
    name: "Green ribbon", show: () => st() === 0,
    say: [["", "A green ribbon, tied in a neat bow on a low branch, over the right-hand path."],
      ["Sir Wendeline", "Wedding green. A guest must have tied it, to mark the way."]],
    stand: [2.9, -2.2],
  });
  put(L, boxG(0.14, 1.7, 0.14), bark, 0, 0, 0, 0, null, ribbon);
  const twig = put(L, boxG(0.8, 0.07, 0.07), bark, -0.35, 1.5, 0, 0, null, ribbon);
  const green = mat({ color: 0x6aff40, em: 1, fog: 0.15, side: THREE.DoubleSide });
  put(L, boxG(0.26, 0.16, 0.04), green, -0.5, 1.44, 0.04, 0, null, ribbon);
  const tails = [put(L, planeG(0.1, 0.6).translate(0, -0.6, 0), green, -0.56, 1.48, 0.06, 0, null, ribbon),
    put(L, planeG(0.1, 0.5).translate(0, -0.5, 0), green, -0.44, 1.48, 0.06, 0, null, ribbon)];

  // ---- the second fork: the standing stone, music from the left ----
  const { stone } = menhir(L, 1.2, -1.9, 1.8, {
    w: 0.7, d: 0.42, lean: 0.08, ry: -0.2, bend: -0.05,
    hot: { name: "Standing stone", show: () => st() === 1,
      say: [["", "An old standing stone, furred with moss. A leafy face is carved in it, half worn away."],
        ["Dwarf", "A green man. The old folk carved them for the king of the wood."],
        ["", "Someone has hung a daisy chain over its ear."]],
      stand: [1.0, -1.0] },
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
  at(fallenStone(L, -2.2, -1.6, 1.3, { ry: -0.4 }).g, 1);
  // Fiddle music: little notes drifting out of the left-hand path.
  const noteTex = C(8, 10, (x) => { x.fillStyle = "#e8ffd0"; x.fillRect(5, 0, 1, 7); x.fillRect(6, 0, 2, 1); x.fillRect(7, 1, 1, 2); x.fillRect(2, 6, 4, 3); x.fillRect(3, 9, 2, 1); }, false);
  const music = group(L, -2.3, 0, -2.0, 0, {
    name: "Faint music", show: () => st() === 1,
    say: [["", "Faint and far: fiddles, pipes, and a burst of laughter. It drifts out of the fog on the left-hand path."],
      ["Dwarf", "A wedding party, if ever I heard one."]],
    stand: [-2.3, -1.4],
  });
  put(L, boxG(0.9, 0.8, 0.3), hitBox, 0, 0.7, 0, 0, null, music);
  const notes = [0, 1, 2, 3].map(() => put(L, planeG(0.34, 0.42), mat({ map: noteTex, em: 1, fog: 0.3, alpha: 0.9, side: THREE.DoubleSide }), 0, 1, 0, 0, null, music));

  // ---- the third fork: the dolmen, and a frog late for the wedding ----
  at(dolmen(L, 2.3, -2.0, 1.0, -0.2), 2);
  at(cairn(L, -2.6, -1.8, 0.8).g, 2);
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
  const frogHome = new THREE.Vector2(1.5, -1.3), frogStump = new THREE.Vector2(-1.3, -1.22);
  const frog = addChar(L, "frog", frogHome.x, frogHome.y, 0.55, {
    name: "Frog in a hat",
    say: () => st() < 3 ? [["Frog", "Late, late, late! The King's own wedding, and I'm late!"],
      ["Dwarf", "You're going to the wedding? Which way is it?"],
      ["Frog", "Which way? The middle path, straight as a reed! Everyone knows that!"],
      ["Frog", "Now out of my way. Some of us have a hat to show off."],
      ["", "The frog hops off up the middle path, and is gone into the fog."],
      () => { frog.target = new THREE.Vector2(0, -4.6); frog.speed = 1.6; frog.onArrive = () => { f.frogGone = true; save(); }; }]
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
    stand: [0.9, -0.8],
  }, "Frog");
  frog.show = () => (st() === 2 && !f.frogGone) || st() === 3;
  frog.face = -1;
  const prints = group(L, 0, 0.02, -2.6, 0, {
    name: "Frog prints", show: () => st() === 2 && !!f.frogGone,
    say: [["", "Little wet footprints, webbed, hopping away up the middle path."]],
    stand: [0, -2.0],
  });
  const printM = mat({ color: 0x2a3a1e, alpha: 0.85 });
  for (let i = 0; i < 6; i++) put(L, floorG(0.09, 0.07), printM, (i % 2 ? 0.12 : -0.12), 0, 0.8 - i * 0.45, 0, null, prints);
  put(L, boxG(1.2, 0.3, 1.2), hitBox, 0, 0, 0.2, 0, null, prints);

  // ---- the cleared wood (coming back): lanterns along one path, a fiddle for the frog ----
  const lanternM = mat({ color: 0x90ff70, em: 1, fog: 0.4 });
  const lanterns = [[-0.9, 0.6], [0.9, -0.4], [-0.9, -1.6], [0.9, -2.8], [-0.8, -4.2], [0.8, -5.6]].map(([x, z]) => {
    const g = at(group(L, x, 0, z, 0), 3);
    put(L, boxG(0.05, 1.4, 0.05), bark, 0, 0, 0, 0, null, g);
    put(L, boxG(0.3, 0.04, 0.04), bark, (x < 0 ? 0.13 : -0.13), 1.38, 0, 0, null, g);
    return put(L, boxG(0.16, 0.2, 0.16), lanternM, (x < 0 ? 0.24 : -0.24), 1.1, 0, 0, null, g);
  });
  const fiddle = at(group(L, frogStump.x, 0.62, frogStump.y, 0), 3);
  put(L, boxG(0.1, 0.16, 0.04), mat({ color: 0x8a4a22 }), 0.12, 0.08, 0.1, 0, null, fiddle);
  const bow = put(L, boxG(0.22, 0.015, 0.015), mat({ color: 0xd8c8a0 }), 0.12, 0.2, 0.12, 0, null, fiddle);

  // The company stands near the front.
  const { knight, wizard } = company(L, {
    w: [-2.0, 2.3], o: [2.1, 2.2],
    wSay: () => [[["Sir Wendeline", "Fog like this, you could lose your own feet."]],
      [["Sir Wendeline", "A new stone, at least. That's progress."]],
      [["Sir Wendeline", "Ask the frog, friend. It's dressed for a wedding."]],
      [["Sir Wendeline", "Fresh air at last. Well. Fresher fog."]]][st()],
    oSay: mazeHint,
  });
  const placeFrog = () => {
    const h = frog.body.userData.hot;
    if (st() === 3) { frog.pos.copy(frogStump); frog.yOff = 0.62; frog.face = 1; h.name = "Frog with a fiddle"; h.stand = [-0.6, -0.5]; }
    else if (!f.frogGone) frog.pos.copy(frogHome);
  };
  placeFrog();
  const place = () => {
    knight.pos.set(-2.0, 2.3); wizard.pos.set(2.1, 2.2);
    L.player.pos.set(0, 1.8); L.player.target = null;
    placeFrog();
  };

  // The ways out: back to the village from the first fork, on to the hall once through.
  exitPost(L, -5.4, 1.0, { name: "Path to the village", go: "village", show: () => st() === 0 || st() === 3, stand: [-4.6, 1.2] }, "VILLAGE");
  exitPost(L, 5.4, 1.0, { name: "Path to the Green King's hall", go: "greenHall", show: () => st() === 3, stand: [4.6, 1.2] }, "GREEN KING'S HALL");
  L.entries.village = [-4.4, 1.4]; L.entries.greenHall = [4.4, 1.4];
  L.start = [-4.4, 1.4];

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

  // ---- fog banks drifting through the trees ----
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
  for (let i = 0; i < 7; i++) {
    const back = true, z = -2.6 - i * 0.9;
    const m = mat({ map: cloud(i * 977 + 13), color: 0xc8d0c0, em: 1, alpha: back ? 0.45 : 0.16, fog: 0.4, side: THREE.DoubleSide });
    const b = put(L, planeG(back ? 8 : 6, back ? 3.0 : 1.1), m, (woodRnd() - 0.5) * 8, back ? 0 : 0.02, z);
    banks.push({ b, m, a: m.uniforms.uAlpha.value, x: b.position.x, sp: 0.08 + woodRnd() * 0.1, ph: woodRnd() * 6 });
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
    // Walking up into a path mouth (with the keys, or by clicking the ground there) takes that path.
    const p = L.player.pos;
    if (s < 3 && !busy && !talking() && !L.player.target && p.y < L.walk[2] + 0.08) {
      const into = MAZE[s].paths.find((q) => Math.abs(p.x - MAZE_X[q]) < 0.7);
      if (into) mazeWalk(into);
    }
    const want = s === 3 ? FOG_LIGHT : FOG_HEAVY;
    if (L.fog !== want) { L.fog = want; L.bg = want[0]; applyLight(L); }
    // Path strips: the ones you can take; once the fog lifts, only the middle one.
    Object.entries(strips).forEach(([p, g]) => (g.visible = s === 3 ? p === "middle" : MAZE[s].paths.includes(p)));
    bump = Math.max(0, bump - dt * 3);
    banks.forEach((k, i) => {
      k.b.position.x = k.x + Math.sin(t * k.sp + k.ph) * 2.2;
      k.m.uniforms.uAlpha.value = k.a * (s === 3 ? 0.3 : 1) * (0.8 + 0.2 * Math.sin(t * 0.3 + i));
    });
    tails.forEach((tl, i) => (tl.rotation.z = Math.sin(t * 2.2 + i) * 0.25 + bump * 0.15));
    twig.rotation.z = Math.sin(t * 1.3) * 0.03;
    notes.forEach((n, i) => {
      const k = (t * 0.25 + i / 4) % 1;   // each note drifts out of the path mouth toward the fork
      n.position.set(-1.3 + k * 1.6 + Math.sin(t + i) * 0.15, 1.0 + Math.sin(k * 6 + i) * 0.25 + bump * 0.08, -1.6 + k * 1.8);
      n.material.uniforms.uAlpha.value = Math.sin(k * Math.PI) * 0.95;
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
  if (location.hash.startsWith("#shot")) L.maze = { walk: mazeWalk, frog, strips };   // for tests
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

chapterRoom("greenHall", {
  ch: 16, name: "The Green King's Hall", w: 11, d: 7, h: 3.6,
  wall: "leaves", floor: "wood", ceil: 0x0a1408,
  back: ["weddingWood", "tangled wood"], next: ["hornedMountain", "horned mountain"],
  doorCols: ["#1a2a12", "#3a5a2a"],
  light: { amb: 0x506040, dir: [0.2, -1, -0.3], dirCol: 0x405030, pts: [[[0, 2.4, -1.5], 0xd0ff90, 7], [[-3, 1.4, 0], 0xffd080, 4]] },
  fog: [0x081006, 8, 20],
  goal: "Attend the Green King's wedding.",
  onEnter: [["", "A hall grown, not built: living branches for rafters, moss for carpet. A wedding feast is laid, and half the forest has come."],
    ["Green King", "A dwarf! At my wedding! Sit, eat. Today, every traveller on the highway is my guest."]],
}, (L) => {
  // Garlands strung across the hall.
  for (let k = 0; k < 4; k++) scatter(L, 12, [-5, 5, -2.8 + k * 1.2, -2.8 + k * 1.2], (x, z) => put(L, new THREE.SphereGeometry(0.09, 5, 4), mat({ color: [0xe0e070, 0xf0a0c0, 0xffffff][(rnd() * 3) | 0], em: 0.5 }), x, 3.0 - Math.abs(x) * 0.05, z));
  // The feast table: long, with the whole forest along it.
  const TZ = -0.9, TOP = 0.8;
  const table = group(L, 0, 0, TZ, 0, { name: "Wedding feast", say: [["Dwarf", "Roast boar, honey cakes, and a cheese the size of a cartwheel. I could weep."]], stand: [0, 0.1] });
  put(L, boxG(7.0, 0.08, 1.0), mat({ map: T.wood }), 0, 0.72, 0, 0, null, table);
  put(L, boxG(7.0, 0.01, 1.0), mat({ color: 0x4a7a32 }), 0, TOP, 0, 0, null, table);
  [-3.3, 0, 3.3].forEach((x) => [-0.4, 0.4].forEach((z) => put(L, boxG(0.1, 0.72, 0.1), mat({ color: 0x3a2a1a }), x, 0, z, 0, null, table)));
  solid(L, 0, TZ, 7.0, 1.0);
  solid(L, 0, -1.7, 7.4, 0.7);                 // the guests' side of the table
  // On the table, in table space (x along it, z across: -0.5 is the far edge).
  const on = (geo, m, x, z, y = 0) => put(L, geo, m, x, TOP + y, z, 0, null, table);
  const ball = (r, sx = 1, sy = 1, sz = 1) => { const g = new THREE.SphereGeometry(r, 9, 6); g.scale(sx, sy, sz); return g; };
  const cyl = (r, h, r2 = r, n = 10) => { const g = new THREE.CylinderGeometry(r, r2, h, n); g.translate(0, h / 2, 0); return g; };
  // The wedding cake, in front of the couple.
  [[0.3, 0.16, 0xf4ece0], [0.22, 0.14, 0xf8f0e8], [0.14, 0.12, 0xf4ece0]].reduce((y, [r, h, c]) => (on(cyl(r, h), mat({ color: c, em: 0.2 }), 0, -0.1, y), y + h), 0);
  scatter(L, 7, [-0.25, 0.25, -0.3, 0.1], (x, z) => on(ball(0.035), mat({ color: 0xf0a0c0, em: 0.4 }), x, z, 0.17));
  // Roast boar on a platter, with an apple.
  on(cyl(0.38, 0.02, 0.38, 14), mat({ color: 0xc8c0a8 }), -1.2, 0);
  on(ball(0.3, 1.3, 0.7, 0.8), mat({ color: 0x8a4a22 }), -1.2, 0, 0.16);
  on(ball(0.07), mat({ color: 0xd02a1a }), -0.82, 0, 0.17);
  // The cheese the size of a cartwheel.
  on(cyl(0.35, 0.2, 0.35, 12), mat({ color: 0xe8c860 }), 1.2, 0);
  // Honey cakes, stacked.
  for (let k = 0; k < 4; k++) on(cyl(0.12 - k * 0.015, 0.06), mat({ color: [0xd09a3a, 0xe0b050][k % 2] }), -2.1, 0.05, k * 0.06);
  // Loaves of bread.
  [[2.0, 0.1], [-2.85, -0.05], [3.0, 0.15]].forEach(([x, z]) => on(ball(0.16, 1.5, 0.6, 0.8), mat({ color: 0xb87a3a }), x, z, 0.06));
  // Bowls of fruit, and a heap of mushrooms.
  [[2.55, -0.05], [-1.75, -0.15], [0.7, 0.2]].forEach(([x, z]) => {
    on(cyl(0.16, 0.08, 0.09), mat({ color: 0x6a4a2a }), x, z);
    for (let k = 0; k < 6; k++) on(ball(0.055), mat({ color: [0xd02a1a, 0x7ab030, 0x7a3a9a, 0xe8a020][(rnd() * 4) | 0] }), x + (rnd() - 0.5) * 0.18, z + (rnd() - 0.5) * 0.18, 0.09 + rnd() * 0.05);
  });
  for (let k = 0; k < 7; k++) {
    const x = -0.7 + (rnd() - 0.5) * 0.3, z = 0.15 + (rnd() - 0.5) * 0.2;
    on(cyl(0.012, 0.05), mat({ color: 0xe8e0d0 }), x, z);
    on(ball(0.04, 1, 0.5, 1), mat({ color: 0xc8402a }), x, z, 0.05);
  }
  // Plates and cups at every place, and candles down the middle.
  [-3.1, -2.3, -1.4, 1.4, 2.3, 3.1].forEach((x) => {
    on(cyl(0.12, 0.015, 0.12, 12), mat({ color: 0xe8e0d0 }), x, -0.3);
    on(cyl(0.04, 0.12, 0.03, 8), mat({ color: 0xc8a040, em: 0.2 }), x + 0.17, -0.32);
  });
  [-2.5, -0.7, 0.7, 2.5].forEach((x) => {
    on(cyl(0.03, 0.22), mat({ color: 0xf0ead8 }), x, -0.05);
    on(ball(0.035, 1, 1.6, 1), mat({ color: 0xffd080, em: 1 }), x, -0.05, 0.26);
  });
  // Two leafy thrones behind the couple.
  [-0.45, 0.45].forEach((x) => {
    put(L, boxG(0.75, 1.9, 0.12), mat({ color: 0x2e5a22 }), x, 0, -2.15);
    scatter(L, 6, [x - 0.35, x + 0.35, -2.08, -2.08], (bx) => put(L, ball(0.1), mat({ color: [0xe0e070, 0xf0a0c0, 0xffffff][(rnd() * 3) | 0], em: 0.5 }), bx, 1.6 + rnd() * 0.3, -2.07));
  });

  // The company, at the near corners of the table. (Nevira, if she's along, comes in with the dwarf.)
  company(L, {
    w: [-3.0, 0.05], o: [3.0, 0.05],
    wSay: [["Sir Wendeline", "A whole forest at one table, and not one sword drawn. I could get used to this."]],
    oSay: [["Orrin", "Eat up, friend. Horned Mountain won't feed us."]],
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
  const guest = (key, x, z, h) => addChar(L, key, x, z, h, { name: GUESTS[key][0], say: GUESTS[key][1], stand: [x, 0.3] }, "");
  guest("foxGuest", -3.1, -1.6, 1.3);
  guest("owlGuest", -2.3, -1.6, 1.2);
  guest("badgerGuest", -1.4, -1.6, 1.25);
  guest("rabbitGuest", 1.4, -1.6, 1.35);
  guest("foxGuest", 2.3, -1.6, 1.3).face = -1;
  guest("owlGuest", 3.1, -1.6, 1.2).face = -1;
  guest("rabbitGuest", -3.95, -0.9, 1.15);
  guest("stagGuest", 3.95, -0.9, 1.55).face = -1;
  solidCircle(L, -3.95, -0.9, 0.3);
  solidCircle(L, 3.95, -0.9, 0.3);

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
  addChar(L, "greenKing", -0.45, -1.75, 1.45, {
    name: "Green King",
    say: [["Green King", "Merchants come and go on my highway. I take my toll in songs, not coin."], ["Green King", "You go to Horned Mountain? Then may the Eye not see you."]],
  }, "Green King");
  const bride = addChar(L, "bride", 0.45, -1.75, 1.2, { name: "The bride", say: [["The bride", "He's lovely, really. A bit mossy. You get used to it."]] }, "The bride");
  bride.face = -1;
});
