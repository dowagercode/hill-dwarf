// 40-poppy-hill.js: Chapter III, Poppies on the Hill.
// Out onto an open hill, red with sleep-poppies. Sir Wendeline lies down "for a moment" and is asleep.
// The puzzle: Orrin's scarf, soaked in the brook, keeps the sweet smell out; the tuning mallet on
// Wendeline's helmet wakes her. Then the path through the poppies is safe.
// The scarf is worn (S.flags.scarfOn), not carried: with a bare nose the dwarf gets drowsier and
// drowsier (his eyelids close over the picture, he walks slower), and after about 45 seconds he lies
// down in the poppies and Orrin has to wake him. A splash from the brook clears his head for a while.
// Leaving the hill takes the scarf off and puts it in the drawer; coming back, he has to tie it on again.
// Song moments: the poppies nod with the beat; at 1:05 they breathe out a pink haze;
// at 1:52 (the swell) Orrin nods off mid-sentence if the puzzle isn't done.

Object.assign(ITEMS, {
  scarf: ["🧣", "Orrin's scarf"],
  wetScarf: ["🧣", "Wet scarf"],
});

function poppyHint() {
  const f = S.flags;
  if (has("wetScarf") && !f.scarfOn) return [["Orrin", "The scarf, dwarf! Over your nose, not in your pocket!"]];
  if (f.back_poppyHill) return [["Orrin", "Whatever you do, dwarf, don't count those sheep. I mean it."]];
  if (f.poppiesDone) return [["Orrin", "Onward. Breathe through the wool. Don't stop to smell anything."]];
  if (!has("scarf") && !f.got_scarf) return [["Orrin", "Sleep-poppies. Breathe them long enough and you won't wake till spring."],
    ["Orrin", "Here. Cover your nose. A wizard always carries a spare scarf."], ...take("scarf")];
  if (has("scarf")) return [["Orrin", "Dry wool won't stop that smell. Wet it, in the brook there."]];
  if (!f.wendelineAwake) return [["Orrin", "Now wake Wendeline. Something loud. Something... metal."]];
  return [["Orrin", "Good. Off we go, before I start yawning again. Poppies were always my weakness."]];
}

chapterRoom("poppyHill", {
  ch: 3, name: "The Poppy Hill", outdoor: true, w: 12, d: 8,
  floor: "grass",
  light: { amb: 0x9a9890, dir: [0.4, -1, -0.3], dirCol: 0x8a8070, pts: [] },
  fog: [0xc8c4b4, 10, 42],
  onEnter: [["", "Out from between the columns, onto a hill so red with poppies it looks like it's bleeding."],
    ["Dwarf", "The air smells sweet. Too sweet. I could lie down right here..."],
    ["Sir Wendeline", "Just for a moment. A knight may rest her eyes for a... a moment..."],
    ["", "Sir Wendeline sits down among the poppies, lies back, and begins to snore."],
    ["Orrin", "Oh, marvellous."]],
}, (L, R) => {
  const f = S.flags;
  const red = mat({ color: 0xc81818, em: 0.4 }), stem = mat({ color: 0x3a5a22 });
  // The poppy heads nod with the beat, so keep them in one group per row of the hill.
  const heads = new THREE.Group(); L.scene.add(heads);
  // ---- the road over the hill: trodden earth from the glass road (left) to the ice caves (right) ----
  // Both signposts stand well inside the picture, and no poppies grow on the path, so the way on is plain to see.
  const ROAD = [[-7.4, 0.9], [-4.6, 0.75], [-1.8, 0.05], [1.3, -0.45], [3.4, -0.55], [5.0, -1.0], [8.5, -2.2]];
  const offRoad = (x, z) => Math.min(...ROAD.slice(1).map(([bx, bz], i) => {
    const [ax, az] = ROAD[i], dx = bx - ax, dz = bz - az, u = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
    return Math.hypot(x - ax - dx * u, z - az - dz * u);
  }));
  const earth = mat({ map: T.dirt, color: 0xb8a888 });
  ROAD.slice(1).forEach(([bx, bz], i) => {
    const [ax, az] = ROAD[i], len = Math.hypot(bx - ax, bz - az);
    put(L, floorG(len + 0.5, 0.85), earth, (ax + bx) / 2, 0.012 + i * 0.001, (az + bz) / 2, -Math.atan2(bz - az, bx - ax));
  });
  const bigPost = (x, z, text, hot) => {
    const g = group(L, x, 0, z, 0, hot);
    put(L, boxG(0.13, 2.0, 0.13), mat({ map: T.wood }), 0, 0, 0, 0, null, g);
    put(L, planeG(0.4 * (text.length * 8 + 12) / 14, 0.4), mat({ map: signTex(text), em: 0.35 }), 0, 1.5, 0.08, 0, null, g);
    return g;
  };
  bigPost(-4.9, 0.0, "GLASS ROAD", { name: "Path to the glass road", go: "glassHall", stand: [-4.6, 0.9] });
  L.entries.glassHall = [-3.6, 1.0]; L.start = [-3.6, 1.0];
  scatter(L, 170, [-9, 9, -6, 5], (x, z) => {
    if (x > 2.2 && x < 5.6 && z > 0.6 && z < 3.2) return;   // the brook
    if (offRoad(x, z) < 0.55) return;                        // the path
    put(L, boxG(0.02, 0.22, 0.02), stem, x, 0, z);
    put(L, boxG(0.12, 0.08, 0.12), red, x, 0.22, z, 0, null, heads);
  });
  scatter(L, 40, [-9, 9, -6, 4], (x, z) => { put(L, boxG(0.02, 0.4, 0.02), stem, x, 0, z); put(L, new THREE.SphereGeometry(0.06, 5, 4), mat({ color: 0x7a9a6a }), x, 0.42, z); });
  [[-14, 9, 6], [-4, 12, 8], [8, 10, 7], [18, 13, 6]].forEach(([x, r, h]) => put(L, new THREE.ConeGeometry(r, h, 5).translate(0, h / 2, 0), mat({ color: 0x7a8090, fog: 0.85 }), x, -0.5, -30));

  const patch = group(L, -0.6, 0, -0.8, 0, {
    name: "Poppies",
    say: () => f.got_wetScarf ? [["Dwarf", "Through the wet wool they smell of nothing at all. Ha. Take that, flowers."]]
      : [["Dwarf", "They turn their heads to follow me. Flowers shouldn't do that."], ["", "The dwarf yawns, enormously."]],
    use: { wetScarf: () => wearScarf(), sharpKnife: () => [["", "The dwarf cuts one poppy, and holds it at arm's length, the way you'd hold a small angry cat."],
      ["Dwarf", "No. Put it back. I'm not carrying sleep in my pocket."]] },
    stand: [-0.6, 0],
  });
  [[0, 0], [0.3, 0.1], [-0.25, 0.2], [0.1, -0.25]].forEach(([x, z]) => { put(L, boxG(0.03, 0.4, 0.03), stem, x, 0, z, 0, null, patch); put(L, boxG(0.2, 0.12, 0.2), red, x, 0.4, z, 0, null, patch); });

  // ---- old stones: what's left of a ring, long before the poppies came ----
  const { stone } = menhir(L, 2.6, -1.8, 1.9, {
    w: 0.78, d: 0.42, lean: -0.1, ry: 0.3, bend: 0.06,
    hot: {
      name: "Standing stone",
      say: [["", "A tall grey stone, leaning, spotted with lichen. Someone has scratched a little hill dwarf into it, holding a poppy."],
        ["", "Look closer: the little dwarf has a cloth tied over his nose. And drops of water, dripping off it."],
        ["Dwarf", "Clever little fellow."]],
      stand: [2.4, -1.0],
    },
  });
  // The carving, cut into the front face: a spiral, and the little dwarf with his wet cloth and poppy.
  const carving = C(24, 40, (x) => {
    const cut = (px) => px.forEach(([a, b, w = 1, h = 1]) => { x.fillStyle = "#c2bfb2"; x.fillRect(a, b + 1, w, h); x.fillStyle = "#3c3a34"; x.fillRect(a, b, w, h); });
    cut([[10, 2, 4], [9, 3], [14, 3], [8, 4], [15, 4], [8, 5], [11, 5, 2], [15, 5], [8, 6], [10, 6], [13, 6], [15, 6], [9, 7], [12, 7], [14, 7], [10, 8, 4]]);   // spiral
    cut([[10, 13, 4], [9, 14], [14, 14], [9, 15], [14, 15], [8, 16, 8], [9, 18], [14, 18], [10, 19, 4]]);   // head and the cloth over his nose
    cut([[9, 21], [14, 21], [10, 23], [13, 23], [11, 25, 2]]);   // beard
    cut([[8, 26], [15, 26], [7, 27], [16, 27], [7, 30], [16, 30], [8, 31, 8], [9, 34, 1, 3], [14, 34, 1, 3]]);   // body and legs
    cut([[17, 27], [18, 26], [18, 23, 1, 3], [17, 21, 3, 2]]);   // arm up, holding the poppy
    cut([[6, 18], [5, 20], [6, 22]]);   // drips off the cloth
    x.fillStyle = "#8a3a2a"; x.fillRect(17, 21, 3, 2);   // a little red ochre still in the poppy
  }, false);
  const front = Math.max(...Array.from({ length: stone.geometry.attributes.position.count }, (_, i) => stone.geometry.attributes.position.getZ(i)));
  put(L, planeG(0.42, 0.7), mat({ map: carving }), 0, 0.55, front + 0.01, 0, null, stone);

  // The rest of the ring: one fallen, two sunk and far off, and a dolmen on the ridge.
  fallenStone(L, -3.4, -3.0, 1.6, { ry: 0.5, hot: {
    name: "Fallen stone",
    say: [["", "Another stone, fallen on its face long ago. Poppies grow out of its cracks."],
      ["Dwarf", "There were more of these once. A whole ring, I'd guess. Older than the poppies."]],
    stand: [-3.0, -2.2],
  } });
  menhir(L, -1.6, -6.4, 1.3, { lean: 0.15, sink: 0.2 });
  menhir(L, 1.4, -7.2, 1.0, { lean: -0.25, sink: 0.25, ry: 1 });
  dolmen(L, -9, -15, 1.6, 0.3);
  menhir(L, 10, -17, 2.4, { lean: 0.08 });

  // A cairn by the path. The dwarf can add a stone for luck.
  const pile = cairn(L, -4.8, -1.6, 1, {
    name: "Cairn",
    say: () => f.cairnStone ? [["Dwarf", "My stone's still on top. Good luck holds."]]
      : [["", "A cairn: a little tower of stones. Travellers add one for luck."],
        ["", "The dwarf picks a pebble out of the poppies and sets it on top. It wobbles, and stays."],
        () => { f.cairnStone = true; pile.top.visible = true; save(); },
        ["Dwarf", "There. Grandmother always said: never pass a cairn empty-handed."]],
    stand: [-4.2, -1.0],
  });
  pile.top.visible = !!f.cairnStone;
  // A small glint among the stones, now and then, until the dwarf has left his own stone on top.
  const cairnGlint = put(L, planeG(0.28, 0.28).translate(0, -0.14, 0), mat({ em: 1, alpha: 0.9, color: 0xfff2c8, side: THREE.DoubleSide,
    map: C(9, 9, (x) => { x.fillStyle = "#fff"; x.fillRect(4, 0, 1, 9); x.fillRect(0, 4, 9, 1); x.fillRect(3, 3, 3, 3); }, false) }), 0.1, 0.42, 0.26, 0, null, pile.g);
  cairnGlint.visible = false;

  // The brook, running across the front of the hill.
  const water = mat({ color: 0x6aa0c8, em: 0.35, alpha: 0.8, scroll: [0.2, 0] });
  const brook = group(L, 3.9, 0, 1.9, 0, {
    name: "Brook",
    say: () => [["", "A little brook, cold and clear, chattering over the stones."],
      ...(has("scarf") ? [["Dwarf", "Cold enough to wake the dead. Or soak a scarf."]] : [() => { drowse = 0; }, ["", "The dwarf splashes his face. For a moment, his head clears."]])],
    use: {
      scarf: () => [["", "The dwarf dunks Orrin's scarf in the brook and wrings it out."],
        () => { remove("scarf"); f.got_wetScarf = true; f.scarfOn = true; drowse = 0; save(); },   // straight onto his face, not into the drawer
        ["", "Then he ties it over his nose and beard. The sweet smell is gone. His head is clear as a bell."],
        ["Dwarf", "Bit drippy. Worth it."]],
      wetScarf: () => [["Dwarf", "It's wet enough. Any wetter and I'll drown. It wants to be on my nose."]],
      mallet: () => [["Dwarf", "The brook doesn't need waking. It's the only thing on this hill that's awake."]],
    },
    stand: [3.6, 1.0],
  });
  put(L, floorG(3.6, 1.2), water, 0, 0.02, 0, 0.25, null, brook);
  [[-1.2, 0.2], [0.4, -0.3], [1.3, 0.25]].forEach(([x, z]) => put(L, boxG(0.25, 0.1, 0.2), mat({ map: T.stone, color: 0x8a8a90 }), x, 0.02, z, 0, null, brook));

  // ---- the company: Wendeline asleep in the poppies, Orrin yawning ----
  const { knight } = company(L, {
    w: [-2.6, 1.6], o: [0.8, 0.6],
    wSay: () => f.wendelineAwake ? [["Sir Wendeline", "I was not asleep. I was keeping watch with my eyes shut."]]
      : [["Sir Wendeline", "Mmf. Five more minutes, mother."], ["", "Shaking her does nothing. She just snores louder."]],
    wUse: {
      mallet: () => f.wendelineAwake ? [["Sir Wendeline", "Once was plenty, thank you."]]
        : [["", "The dwarf raps the mallet on Sir Wendeline's helmet. CLANG. It rings like a church bell."],
          () => { f.wendelineAwake = true; save(); },
          ["Sir Wendeline", "Who rang? Is it supper? Is it war?"],
          ["Sir Wendeline", "...Oh. Poppies. Right. I'll hold my breath."],
          ...(f.got_wetScarf ? [] : [["Orrin", "You'll want something over your nose too, dwarf. Or you'll be next."]])],
      wetScarf: () => [["Dwarf", "A wet face won't wake her. Something louder."]],
      scarf: () => [["Dwarf", "Tucking her in won't help. She needs waking."]],
    },
    oSay: poppyHint,
    oUse: { scarf: () => [["Orrin", "Wet it, dwarf. Wet. In the brook."]], wetScarf: () => [["Orrin", "On your nose, dwarf. Not on mine."]], mallet: () => [["Orrin", "Not me! Her! The one snoring!"]] },
  });
  const zzz = put(L, planeG(0.6, 0.19), mat({ map: snoreTex(), em: 1 }), -2.6, 0.7, 1.7);

  // ---- coming back: a flock of sheep has wandered onto the hill and fallen asleep ----
  // The bonus: count them. On a sleep-poppy hill. Orrin warns against it, of course.
  if (!SPR.sheep) pixelSprite("sheep", [
    "....wwwwww......",
    "..wwwwwwwwww....",
    ".wwwwwwwwwwwwkk.",
    "wwwwwwwwwwwwkkkk",
    "wwwwwwwwwwwwkkek",
    "wwwwwwwwwwwwkkkk",
    ".wwwwwwwwwwwwkk.",
    "..kk......kk....",
  ], { w: "#e8e4d8", k: "#2a2420", e: "#8a8078" });
  const COUNT = [
    [["Dwarf", "One sheep."]],
    [["Dwarf", "Two sheep."]],
    [["Dwarf", "Three sheep..."], ["", "The dwarf yawns."]],
    [["Dwarf", "Four... sheep..."], ["", "His eyelids droop. His beard sinks toward his belt."]],
    [["Dwarf", "Five... shee..."],
      ["", "The dwarf's chin hits his chest. The wet scarf drips on his nose, and he jerks awake."],
      ["Dwarf", "Never count sheep on a poppy hill. Grandmother never told me that one. She should have."],
      ["Sir Wendeline", "I counted six. One of them was Orrin."],
      ["Orrin", "I was resting my eyes."]],
  ];
  const counted = () => f.sheepCounted || (f.sheepCounted = []);
  const sheep = [[-4.6, 0.4], [-3.6, 2.6], [-0.4, 2.6], [1.6, -1.2], [4.6, -1.4]].map(([x, z], i) => {
    const c = addChar(L, "sheep", x, z, 0.5, {
      name: "Sleeping sheep", show: () => !!f.back_poppyHill,
      say: () => {
        if (counted().length >= COUNT.length) return [["", "The sheep sleep on, smiling, if sheep can smile."]];
        if (counted().includes(i)) return [["Dwarf", "I've counted that one. I think. They all look the same."]];
        counted().push(i); save();
        return COUNT[counted().length - 1];
      },
      stand: [x + 0.7, z + 0.4],
    });
    c.show = () => !!f.back_poppyHill;
    if (i % 2) c.face = -1;
    const z3 = put(L, planeG(0.45, 0.14), mat({ map: snoreTex(), em: 1 }), x, 0.55, z);
    return { c, z3, x };
  });

  // ---- the wet scarf, worn ----
  // drowse: 0 wide awake, 1 asleep. It climbs while his nose is bare and nobody is talking.
  const DROWSE_SECS = 45;
  let drowse = 0, shut = 0, cloth = null;
  const wearScarf = () => [["", "The dwarf ties the wet scarf over his nose and beard. The sweet smell is gone. His head is clear as a bell."],
    () => { remove("wetScarf"); f.scarfOn = true; drowse = 0; save(); }];
  const nap = () => say([
    ["", "The dwarf's knees fold. The poppies are soft and warm, and they smell like the best sleep he ever had."],
    ["Dwarf", "Just for a moment..."],
    () => { shut = 1; L.player.target = null; L.player.pos.set(2.3, 0.2); },
    ["", "Something cold hits him in the face. Brook water, out of a pointed hat."],
    () => { shut = 0; drowse = 0.15; },
    ["Orrin", "Up! Up, dwarf! I am not carrying two of you off this hill."],
    ...poppyHint()]);
  // A click area on the dwarf himself, there only while he's holding a scarf (the engine never lets you click the player).
  const selfHot = {
    name: "The dwarf", show: () => S.sel === "wetScarf" || S.sel === "scarf",
    get stand() { return [L.player.pos.x, L.player.pos.y]; },
    say: () => [],
    use: { wetScarf: wearScarf,
      scarf: () => [["", "The dwarf ties Orrin's scarf over his nose. The sweet smell comes straight through the dry wool."], ["Orrin", "Wet it, dwarf. Wet. In the brook."]] },
  };
  // His eyelids: two dark bars that close over the picture (under the dialogue box).
  let lids = document.getElementById("eyelids");
  if (!lids) {
    lids = document.createElement("div"); lids.id = "eyelids";
    lids.style.cssText = "position:absolute;inset:0;pointer-events:none;";
    lids.innerHTML = '<i style="position:absolute;left:0;right:0;top:0;height:0;background:#120608"></i><i style="position:absolute;left:0;right:0;bottom:0;height:0;background:#120608"></i><b style="position:absolute;inset:0;background:radial-gradient(ellipse at center, rgba(255,150,190,0) 45%, rgba(255,120,170,.5) 100%);opacity:0"></b>';
    $("c").after(lids);
  }
  const setLids = (k, haze) => { lids.children[0].style.height = lids.children[1].style.height = (k * 50).toFixed(1) + "%"; lids.children[2].style.opacity = haze.toFixed(2); };
  L.leave = () => setLids(0, 0);
  if (location.hash.startsWith("#shot")) L.poppy = { drowse: (v) => (v === undefined ? drowse : (drowse = v)) };   // for tests

  // The way on, through the deepest poppies. (Its own big signpost, by the path.)
  const onward = () => !!f.poppiesDone && !!f.scarfOn;
  const way = { name: "Path to the ice caves", stand: [4.5, -0.75] };
  bigPost(4.9, -1.75, "ICE CAVES", { ...way, go: "caveMouth", show: onward });
  bigPost(4.9, -1.75, "ICE CAVES", { ...way, show: () => !onward(),
    say: () => !f.got_wetScarf ? [["Dwarf", "The path runs straight through the thickest poppies. One breath of that and I'd be asleep for a week."]]
      : !f.scarfOn ? [["Dwarf", "Not with a bare nose. The scarf goes on first."]]
      : !f.wendelineAwake ? [["Dwarf", "Not without Wendeline. Knights are heavy, but she's ours."]]
      : [["", "Huh. It should be open."]] });
  L.entries.caveMouth = [3.8, -0.4];
  // Until the way is safe, the poppies stand thick and tall across the path beyond the post. Then the company treads them flat.
  const thick = new THREE.Group(); L.scene.add(thick);
  for (let i = 0; i < 46; i++) {
    const x = 5.5 + (i % 8) * 0.34 + rnd() * 0.2, z = -2.6 + ((i * 7) % 11) * 0.22 + rnd() * 0.15, hgt = 0.34 + rnd() * 0.3;
    put(L, boxG(0.03, hgt, 0.03), stem, x, 0, z, 0, null, thick);
    put(L, boxG(0.2, 0.13, 0.2), red, x, hgt, z, 0, null, thick);
  }
  // Little lights drifting along the open path, toward the caves.
  const drift = Array.from({ length: 5 }, () => put(L, boxG(0.05, 0.05, 0.05), mat({ color: 0xfff0c0, em: 1, alpha: 0.8 }), 0, -1, 0));
  const check = () => { if (f.got_wetScarf && f.wendelineAwake && !f.poppiesDone) { f.poppiesDone = true; save(); renderExits(); } };
  let wasOnward = onward();

  // ---- song moments ----
  const haze = [];
  for (let i = 0; i < 40; i++) { const m = put(L, boxG(0.07, 0.07, 0.07), mat({ color: 0xffa0c0, em: 1, alpha: 0.6 }), (rnd() - 0.5) * 16, -1, -4 + rnd() * 8); haze.push(m); }
  let hazeT = -1, nod = 0;
  L.onBeat = () => { nod = 1; };
  L.cues = [
    [65, () => {
      hazeT = 0;
      if (!talking() && !f.scarfOn) say([["", "The poppies sigh, all together. A sweet pink haze rolls up over the hill."], ["", "The dwarf's knees wobble. His eyelids weigh a ton each."]]);
    }],
    [112, () => {
      if (!talking() && !f.poppiesDone) say([["Orrin", "As I was saying, the trick is... the trick is to..."], ["", "Orrin's chin drops onto his chest. Then it bobs up again."], ["Orrin", "...Where was I? Oh yes. Hurry up."]]);
    }],
  ];
  L.update = (t, dt) => {
    check();
    const tw = (t % 3.6) / 0.55;   // the cairn's glint: about half a second in every three and a half
    cairnGlint.visible = !f.cairnStone && tw < 1;
    if (cairnGlint.visible) { cairnGlint.scale.setScalar(Math.sin(tw * Math.PI) * (0.55 + 0.45 * Math.sin(t * 0.7) ** 2)); cairnGlint.rotation.z = tw * 0.8; }
    if (onward() !== wasOnward) { wasOnward = onward(); renderExits(); }
    // The scarf on his face: two rows of wet wizard-blue wool over his nose (not drawn from behind).
    const P = L.player;
    if (!cloth && P.root) {
      cloth = put(L, planeG(1, 1), mat({ em: 0.45, side: THREE.DoubleSide, map: C(6, 2, (x) => { x.fillStyle = "#44509c"; x.fillRect(0, 0, 6, 2); x.fillStyle = "#8a96d8"; x.fillRect(1, 0, 1, 1); x.fillRect(4, 1, 1, 1); x.fillStyle = "#2c3470"; x.fillRect(0, 1, 1, 1); }, false) }), 0, 0, 0.012, 0, null, P.body);
      put(L, boxG(0.7, 1.3, 0.5), mat({ color: 0x000000, alpha: 0.001 }), 0, 0, 0, 0, selfHot, P.root);
    }
    if (cloth) {
      const px = P.h / 15, span = { "": [4, 9], _q: [6, 10], _side: [7, 11] }[P.view || ""];
      cloth.visible = !!f.scarfOn && !!span;
      if (span) { cloth.scale.set((span[1] - span[0] + 1) * px, 2 * px, 1); cloth.position.set(((span[0] + span[1] + 1) / 2 - 7) * px, P.h - 7 * px, 0.012); }
    }
    // Drowsiness: up with a bare nose, gone with the scarf on.
    const idle = !talking() && !busy;
    if (f.scarfOn) drowse = Math.max(0, drowse - dt * 0.8);
    else if (idle) drowse = Math.min(1, drowse + dt / DROWSE_SECS);
    P.speed = 2.4 * (1 - 0.6 * drowse * drowse);
    const droop = Math.max(0, drowse - 0.25) / 0.75, blink = droop > 0 ? Math.max(0, Math.sin(t * 1.1)) ** 6 * 0.35 * droop : 0;
    setLids(shut || Math.min(0.9, droop * droop * 0.56 + blink), shut ? 0 : droop);
    if (drowse >= 1 && idle && !f.scarfOn) nap();
    thick.visible = !f.poppiesDone;
    drift.forEach((m, i) => {
      const k = (t * 0.22 + i / drift.length) % 1;
      m.visible = onward(); m.position.set(1.3 + k * 6.2, 0.35 + Math.sin(t * 2 + i * 2) * 0.12, -0.45 - k * 1.5 + Math.sin(i * 3.1) * 0.15);
    });
    nod = Math.max(0, nod - dt * 4);
    heads.position.y = -nod * 0.03;
    heads.rotation.z = Math.sin(t * 0.8) * 0.004;
    knight.body.rotation.z = f.wendelineAwake ? 0 : Math.PI / 2;
    zzz.visible = !f.wendelineAwake;
    sheep.forEach((s, i) => { s.z3.visible = !!f.back_poppyHill; s.z3.position.y = 0.55 + Math.sin(t * 1.6 + i * 1.3) * 0.06; });
    zzz.position.y = 0.7 + Math.sin(t * 2) * 0.08;
    if (hazeT >= 0) {
      hazeT += dt;
      haze.forEach((m, i) => { m.position.y = hazeT * (0.3 + (i % 5) * 0.08); m.material.uniforms.uAlpha.value = Math.max(0, 0.6 - hazeT / 12); });
      if (hazeT > 12) { hazeT = -1; haze.forEach((m) => (m.position.y = -1)); }
    }
  };
});

sceneGoal("poppyHill", () => {
  const f = S.flags;
  if (has("wetScarf") && !f.scarfOn) return "Tie the wet scarf over your nose before the poppies put you to sleep. (Pick the scarf, then click the dwarf.)";
  if (f.poppiesDone) return "Cross the poppy hill to the ice caves.";
  if (!f.got_scarf) return "Don't fall asleep. Ask Orrin what to do about the poppies.";
  if (has("scarf")) return "Find a way to keep the sweet smell out.";
  if (!f.wendelineAwake) return "Wake Sir Wendeline. Something loud, something metal.";
  return "Cross the poppy hill to the ice caves.";
});
RETURNS.poppyHill = () => [["Dwarf", "Still sweet. Still trying to put me to bed. Not today, flowers."]];
solvedRoom("poppyHill", () => S.flags.poppiesDone,
  [["", "While the company was in the caves, a flock of sheep wandered onto the hill. Now they're asleep in the poppies, every one of them, snoring."],
    ["Dwarf", "Poor things. They never stood a chance."],
    ["Orrin", "Whatever you do, dwarf, don't count those sheep. I mean it."]],
  [["Dwarf", "Still sweet. Still trying to put me to bed. Not today, flowers."]]);
checkpoint("Ch III: scarf soaked", "poppyHill", { got_scarf: 1, got_wetScarf: 1, scarfOn: 1 }, ["mallet"]);
checkpoint("Ch III: done", "poppyHill", { got_scarf: 1, got_wetScarf: 1, scarfOn: 1, wendelineAwake: 1, poppiesDone: 1 }, ["mallet"]);
checkpoint("Ch III: back with the sheep (scarf in the drawer)", "poppyHill", { back_poppyHill: 1, scarfOn: 0 }, ["mallet", "wetScarf"]);

// Leaving the hill takes the scarf off his face and puts it in the drawer, still damp, for next time.
{
  const plainGoLevel = goLevel;
  goLevel = function (id, from) {
    if (L && L.id === "poppyHill") {
      if (L.leave) L.leave();
      if (id !== "poppyHill" && S.flags.scarfOn) { S.flags.scarfOn = false; add("wetScarf", "got_wetScarf"); }
    }
    return plainGoLevel(id, from);
  };
}
