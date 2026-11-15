// 50-ice-cave.js: Chapter IV, Deep in the Cave of the Ice Elves.
// A cave of blue ice. The way on is a door of solid ice, and a silent ice elf watches.
// The puzzle: Sir Wendeline knocks the snow out of a high slit, and a beam of daylight comes in.
// Turn three ice mirrors so the beam bounces onto the ice door, and it melts. Then the elf speaks.
// Song moments: at 1:26 more elves turn their heads inside the walls; at 2:44, if the beam still
// isn't on the door, the elf glides over and turns one mirror the right way.

// The ice elf sprite, used inside the cave and in the ice by its mouth.
function iceElfSprite() {
  if (!SPR.iceElf) pixelSprite("iceElf", [
    "....wwwww.....",
    "...wwwwwww....",
    ".a.wsssssw.a..",
    ".aasbsssbsaa..",
    "...sssssss....",
    "....sssss.....",
    "...ccccccc....",
    "..ccccccccc...",
    ".s.ccccccc.s..",
    "...ccccccc....",
    "...ccc.ccc....",
    "...cc...cc....",
    "...kk...kk....",
  ], { w: "#f0f8ff", s: "#c8e4f4", a: "#c8e4f4", b: "#4ab0ff", c: "#7aaad0", k: "#3a5a7a" });
}

// ---- outside first: the Cave Mouth (same song as the cave, so it runs on inside) ----
approachScene("caveMouth", {
  ch: 4, name: "The Cave Mouth", floor: "grass", floorColor: 0x98a89c,
  back: ["poppyHill", "poppy hill"],
  inside: ["iceCave", "Into the cave"], door: [0.6, -3.0],
  light: { amb: 0x8a96a4, dir: [0.3, -1, -0.4], dirCol: 0x707880, pts: [[[0.6, 1.0, -2.4], 0xa0e0ff, 4]] },
  fog: [0x9aa4ac, 8, 32],
  goal: ["Go into the cave.", "Go into the cave of the ice elves."],
  onEnter: [["", "Past the last of the poppies, the hill climbs to a cliff. In the cliff is a cave mouth, ringed with icicles."],
    ["", "Cold breath rolls out of it, though the sun is warm. The grass around it is white with frost."],
    ["Sir Wendeline", "Ice, in summer. That's not natural."],
    ["Orrin", "Ice elves. Old folk, and quiet. Mind your manners in there."]],
  first: [["", "The dwarf steps into the cave mouth. The cold bites his nose, and his beard crackles with frost."],
    ["Dwarf", "Brr. In we go."]],
}, (L) => {
  const f = S.flags;
  iceElfSprite();
  // The cliff, and the dark mouth in it.
  // Rough grey rock with lichen, no courses of stone: a flat face behind, and lumps and
  // buttresses standing out of it so the cliff has an uneven foot and skyline.
  const rockM = (c, rx = 2, ry = 2) => mat({ map: rockTex(), color: c, rep: [rx, ry] });
  put(L, boxG(24, 4.5, 1.5), rockM(0x7c7e86, 14, 3), 0, 0, -4.2);
  [[-4.5, 1.2], [4.8, 1.5], [-8, 2], [8.5, 1.8]].forEach(([x, s], i) => put(L, rockG(2.8 * s, 3.2 * s, 2.0, 5 + i * 2.3, 0.55), rockM(0x8a8c92, 3, 3), x, 0, -3.7, rnd()));
  const lump = (i) => { const v = Math.sin(i * 57.3 + 1.7) * 43758.5; return v - Math.floor(v); };
  for (let i = 0; i < 12; i++) {   // the skyline, along the top of the cliff
    const x = -11 + i * 2 + (lump(i) - 0.5) * 0.8;
    put(L, rockG(2.6 + lump(i + 10) * 1.2, 1.0 + lump(i + 20) * 1.6, 1.6, i * 1.9, 0.5), rockM(i % 2 ? 0x84868e : 0x76787f, 3, 2), x, 4.0, -4.3, lump(i + 30) * 3);
  }
  [[-2.6, 2.3, 1.5], [-1.9, 1.2, 1.0], [3.0, 2.6, 1.6], [2.5, 1.0, 0.9], [-6.3, 1.4, 1.8], [6.6, 1.2, 1.7], [-10.3, 2.4, 2.2], [10.6, 2.0, 2.2]]   // the foot, and either side of the mouth
    .forEach(([x, h, w], i) => put(L, rockG(w, h, 1.2, 40 + i * 3.1, 0.6), rockM(i % 2 ? 0x8e9096 : 0x7a7c84), x, 0, -3.55, lump(i + 50) * 3));
  put(L, rockG(4.6, 1.5, 1.3, 71, 0.75), rockM(0x80828a, 4, 2), 0.6, 1.9, -4.0, 0.4);   // the brow over the mouth
  put(L, new THREE.CircleGeometry(1.5, 10, 0, Math.PI), mat({ color: 0x0a1420 }), 0.6, 0, -3.44);
  const ice = mat({ color: 0xc8ecff, em: 0.5 });
  for (let k = 0; k <= 8; k++) {
    const a = (k / 8) * Math.PI, h = 0.25 + rnd() * 0.35;
    put(L, new THREE.ConeGeometry(0.06, h, 4).rotateX(Math.PI).translate(0, -h / 2, 0), ice, 0.6 + Math.cos(a) * 1.55, Math.sin(a) * 1.55 + 0.05, -3.4);
  }
  // Frost spreading out over the grass from the mouth.
  const frost = mat({ color: 0xe8f4ff, em: 0.2, alpha: 0.7 });
  scatter(L, 10, [-1.4, 2.6, -3.2, -1.2], (x, z) => put(L, floorG(0.5 + rnd() * 0.7, 0.4 + rnd() * 0.5, 1, 1), frost, x, 0.01 + rnd() * 0.005, z, rnd() * 3));
  // A few poppies that followed them up the hill.
  const red = mat({ color: 0xc81818, em: 0.4 }), stem = mat({ color: 0x3a5a22 });
  scatter(L, 14, [-6, -2.5, -1, 3], (x, z) => { put(L, boxG(0.02, 0.22, 0.02), stem, x, 0, z); put(L, boxG(0.12, 0.08, 0.12), red, x, 0.22, z); });

  // A slab of clear ice by the mouth, with a face in it.
  const slab = group(L, -1.3, 0, -3.1, 0.2, {
    name: "Slab of ice",
    say: () => f.saw_iceFace ? [["", "The face in the ice is still there, watching. It hasn't blinked once."]]
      : [() => { f.saw_iceFace = true; save(); }, ["", "A slab of ice as clear as glass. Deep inside it, a pale face."],
        ["", "The dwarf leans closer. The face's eyes move, very slowly, to look at him."], ["Dwarf", "Hello. Just passing. Lovely ice."]],
    stand: [-1.0, -2.0],
  });
  put(L, boxG(0.8, 1.5, 0.3), mat({ color: 0xb0d8f0, em: 0.4, alpha: 0.7 }), 0, 0, 0, 0, null, slab);
  const faceM = mat({ map: SPR.iceElf.tex, color: 0x90c0e0, em: 0.5, alpha: 0.3 });
  const face = put(L, planeG(0.45, 0.7), faceM, 0, 0.5, 0.16, 0, null, slab);
  const icicles = clickSpot(L, 0.6, 1.3, -3.3, 3.0, 0.6, 0.3, {
    name: "Icicles",
    say: [["", "Each icicle has something frozen inside. A beetle. A leaf. A snowflake the size of a coin."]],
    use: { mallet: () => [["", "Tink. One icicle rings like a little bell. Deep in the cave, something rings back."]] },
    stand: [0.6, -2.0],
  });

  company(L, {
    w: [-2.0, 2.5], o: [3.2, 0.9],
    wSay: () => [["Sir Wendeline", "My armour's already cold. In there, I'll be a knight-shaped icicle."]],
    oSay: () => [["Orrin", "Ice elves don't talk much. If one does talk to you, listen."]],
  });

  const breath = riser(L, "smoke", 2.6, 0.2, [0xe8f4ff, 0xd0e4f0, 0xf4faff]);
  let breathT = 0;
  L.cues = [[86, () => { face.userData.turn = 1.5; }]];
  L.update = (t, dt) => {
    breathT -= dt;
    if (breathT <= 0) { breath.spawn(0.6 + (rnd() - 0.5) * 1.2, 0.3 + rnd() * 0.5, -3.1); breathT = 0.25; }
    breath.tick(dt, t);
    face.userData.turn = Math.max(0, (face.userData.turn || 0) - dt);
    faceM.uniforms.uAlpha.value = 0.25 + Math.sin(t * 0.6) * 0.05 + (face.userData.turn ? 0.35 : 0);
  };
});

chapterRoom("iceCave", {
  ch: 4, name: "The Cave of the Ice Elves", w: 10, d: 7, h: 3.4,
  wall: "ice", floor: "ice", ceil: 0x8ab0c8,
  back: ["caveMouth", "cave mouth"],
  doorCols: ["#4a6a80", "#0a1420"],
  light: { amb: 0x6080a0, dir: [0, -1, -0.2], dirCol: 0x406080, pts: [[[0, 2.5, -1], 0xa0e0ff, 7], [[-3, 1, 1], 0x6090c0, 4]] },
  fog: [0x0a1a28, 6, 18],
  onEnter: [["", "Deep in the hill, the cave walls turn to blue ice. Something moves inside the ice."],
    ["Ice elf", "..."], ["Dwarf", "Er. Hello. Cold in here, isn't it?"],
    ["Sir Wendeline", "The way on is that door at the back. Solid ice, by the look of it."],
    ["Orrin", "And no fire to melt it. Hm. There's light, though. Somewhere above us."]],
}, (L, R) => {
  const f = S.flags;
  const ice = mat({ color: 0xc0e8ff, em: 0.35 });
  scatter(L, 22, [-4.6, 4.6, -3.2, 3.2], (x, z) => {
    const h = 0.4 + rnd() * 0.9;
    put(L, new THREE.ConeGeometry(0.12 + rnd() * 0.1, h, 5).rotateX(Math.PI).translate(0, 3.4 - h / 2, 0), ice, x, 0, z);
  });
  scatter(L, 8, [-4.5, 4.5, -3.3, -2.9], (x, z) => { if (Math.abs(x - 3) > 0.9) put(L, new THREE.ConeGeometry(0.3, 0.6 + rnd(), 5).translate(0, 0.5, 0), ice, x, 0, z); });

  // ---- the elves: one in the room, more frozen in the walls ----
  iceElfSprite();
  const elf = addChar(L, "iceElf", 0.6, -1.9, 1.25, {
    name: "Ice elf",
    say: () => f.iceDoorOpen ? [["Ice elf", "The cold keeps us. The light remembers us. Go, small warm one. Go well."],
        ["Ice elf", "And watch the tall one in the hat. He has passed this way before. Many times."]]
      : f.elfPointed ? [["", "The ice elf looks at the mirrors, then at the door, then back at the dwarf. It waits."]]
      : [["Ice elf", "..."], ["", "The ice elf just looks at the dwarf, unblinking. Its breath doesn't fog."],
        ["", "Then, slowly, it lifts one thin blue finger, and points: up at the slit in the wall, then at the mirrors, then at the door."],
        () => { f.elfPointed = true; save(); }],
    stand: [0.2, -1.2],
  }, "Ice elf");
  elf.face = -1;
  solidCircle(L, 0.6, -1.9, 0.3);   // the elf stays put
  const wallElves = [-3.4, -1.6, 1.6].map((x) => { const m = put(L, planeG(0.7, 1.1), mat({ map: SPR.iceElf.tex, color: 0x90c0e0, em: 0.4, alpha: 0.35 }), x, 0.6, -3.42); return m; });

  // ---- the light: a slit high in the left wall, packed with snow ----
  const slit = group(L, -4.95, 1.0, 1.0, Math.PI / 2, {
    name: "Slit in the wall",
    say: () => f.lightIn ? [["", "Daylight pours through the slit, sharp and white."]]
      : [["", "High up the wall, a slit to the outside, packed with snow. A little grey light leaks round the edges."],
        ["Dwarf", "Too high for me. Most things are."]],
    use: { mallet: () => f.lightIn ? [["Dwarf", "It's clear."]] : [["Dwarf", "I can't reach it. Not even with the mallet. Someone taller, then."]] },
    stand: [-3.9, 1.2],
  });
  put(L, planeG(0.25, 0.6), mat({ color: 0xffffff, em: 1 }), 0, 0, 0, 0, null, slit);
  const snow = put(L, boxG(0.32, 0.66, 0.1), mat({ color: 0xf0f4f8 }), 0, -0.03, 0.02, 0, null, slit);

  // ---- three ice mirrors, each turning in 45-degree steps ----
  // The beam is worked out flat on the floor plan (x, z). A mirror at angle a reflects the beam
  // off the line (cos a, sin a). The right answer is 135 degrees (step 3) for all three.
  const SOURCE = [-4.9, 1.0], DOOR = [3.0, -3.4];
  const MIRRORS = [[-2.0, 1.0], [-2.0, -2.3], [3.0, -2.3]];
  if (!f.mirrorSteps) f.mirrorSteps = [1, 0, 2];
  const steps = f.mirrorSteps;
  const glassM = mat({ color: 0xe0f4ff, em: 0.6, alpha: 0.75, side: THREE.DoubleSide });
  const mirrors = MIRRORS.map(([x, z], i) => {
    const g = group(L, x, 0, z, 0, {
      name: ["First", "Second", "Third"][i] + " ice mirror",
      say: () => turnMirror(i),
      use: { mallet: () => turnMirror(i) },
      stand: [x + (i === 2 ? -0.9 : 0.9), Math.max(-1.6, z + 0.8)],
    });
    put(L, boxG(0.3, 0.2, 0.3), mat({ map: T.ice, color: 0x8ab0c8 }), 0, 0, 0, 0, null, g);
    const pane = put(L, boxG(1.0, 1.3, 0.06), glassM, 0, 0.2, 0, 0, null, g);
    solidCircle(L, x, z, 0.35);
    return { g, pane };
  });
  function turnMirror(i) {
    if (f.iceDoorOpen) return [["Dwarf", "I'll leave it be. It did its job."]];
    if (!f.frost) { f.frost = true; save(); }
    steps[i] = (steps[i] + 1) % 4; save(); trace();
    // Each line is said once. After that the mirrors just turn.
    const lines = [];
    if (!f.mirrorSaid) { f.mirrorSaid = true; save(); lines.push(["", "The dwarf puts his shoulder to the mirror. It grinds round on the ice with a squeal."]); }
    if (!f.lightIn) { if (!f.mirrorDarkSaid) { f.mirrorDarkSaid = true; save(); lines.push(["Dwarf", "Not much use without light to bounce."]); } }
    else if (beamHitsDoor) lines.push(["", "The beam leaps from mirror to mirror, all the way to the ice door, and the door starts to glow."]);
    return lines;
  }

  // Follow the beam from the slit, bouncing off the mirrors, until it hits a wall or the door.
  let beamHitsDoor = false;
  const beam = new THREE.Group(); L.scene.add(beam);
  const beamM = mat({ color: 0xfff8d0, em: 1, alpha: 0.8 });
  function trace() {
    beam.clear(); beamHitsDoor = false;
    if (!f.lightIn) return;
    let p = SOURCE.slice(), d = [1, 0];
    const pts = [p.slice()];
    for (let bounce = 0; bounce < 8; bounce++) {
      // The nearest mirror ahead, on the line of the beam.
      let best = null, bestT = 1e9;
      MIRRORS.forEach(([mx, mz], i) => {
        const t = (mx - p[0]) * d[0] + (mz - p[1]) * d[1];
        const off = Math.abs((mx - p[0]) * d[1] - (mz - p[1]) * d[0]);
        if (t > 0.05 && off < 0.2 && t < bestT) { bestT = t; best = i; }
      });
      // Where the beam would leave the room, or reach the door.
      const toWall = Math.min(d[0] > 0 ? (4.95 - p[0]) / d[0] : d[0] < 0 ? (-4.95 - p[0]) / d[0] : 1e9,
        d[1] > 0 ? (3.45 - p[1]) / d[1] : d[1] < 0 ? (-3.4 - p[1]) / d[1] : 1e9);
      if (best === null || bestT > toWall) {
        p = [p[0] + d[0] * toWall, p[1] + d[1] * toWall]; pts.push(p);
        beamHitsDoor = Math.abs(p[0] - DOOR[0]) < 0.6 && Math.abs(p[1] - DOOR[1]) < 0.1;
        break;
      }
      p = MIRRORS[best].slice(); pts.push(p.slice());
      const a = steps[best] * Math.PI / 4, m = [Math.cos(a), Math.sin(a)], dm = d[0] * m[0] + d[1] * m[1];
      d = [2 * dm * m[0] - d[0], 2 * dm * m[1] - d[1]].map((v) => Math.round(v * 1000) / 1000);
    }
    for (let k = 1; k < pts.length; k++) {
      const [ax, az] = pts[k - 1], [bx, bz] = pts[k], len = Math.hypot(bx - ax, bz - az);
      const seg = put(L, boxG(len, 0.06, 0.06), beamM, (ax + bx) / 2, 0.97, (az + bz) / 2, -Math.atan2(bz - az, bx - ax));
      beam.attach(seg);
    }
  }

  // ---- the ice door at the back, and the way on ----
  const doorM = mat({ color: 0xa8d8f0, em: 0.5, alpha: 0.85 });
  const door = put(L, boxG(1.3, 2.3, 0.2), doorM, DOOR[0], 0, -3.35);
  door.visible = !f.iceDoorOpen;
  onWall(L, "back", R, doorTex("#4a6a80", "#0a1420"), 1.1, 2.0, DOOR[0], 0, { name: "Way out of the caves", go: "hutWood", show: () => f.iceDoorOpen, stand: [DOOR[0], -1.7] });
  group(L, DOOR[0], 0, -3.2, 0, {
    name: "Ice door", show: () => !f.iceDoorOpen,
    say: () => [["", "A door of solid ice, thick as a dwarf is wide. On the other side, blurry, daylight, and dark green trees."],
      ...(f.lightIn ? [] : [["Orrin", "Fire would melt it. We have no fire. But light... light might do."]])],
    use: { mallet: () => [["", "Tink. Tink. The mallet barely scratches it. This ice is old, and stubborn."]] },
    stand: [DOOR[0], -1.7],
  }).add(new THREE.Mesh(boxG(1.3, 2.3, 0.1), mat({ alpha: 0 })));
  L.entries.hutWood = [DOOR[0], -1.6];
  let melt = f.iceDoorOpen ? 1 : 0, glowT = 0;

  // ---- coming back: the meltwater has frozen into a slide, and the wall elves have stepped out ----
  // The bonus: slide on it. The elves like that.
  const back = () => !!f.back_iceCave;
  const slickM = mat({ color: 0xe8f8ff, em: 0.55, alpha: 0.85, scroll: [0.02, 0] });
  const slick = put(L, floorG(4.8, 0.9), slickM, 1.4, 0.015, 2.4);
  let sliding = 0;
  function slide() {
    sliding = 2.2; L.player.speed = 7; L.player.target = new THREE.Vector2(3.6, 2.4);
    f.iceSlides = (f.iceSlides || 0) + 1; save();
  }
  group(L, 1.4, 0, 2.4, 0, {
    name: "Frozen meltwater", show: back,
    say: () => {
      const n = f.iceSlides || 0;
      if (n === 0) return [slide, ["", "The dwarf takes a run at it, and slides. Arms out. Beard flying. All the way across."],
        ["Dwarf", "Wheee! Ahem. I mean: the ice is sound."]];
      if (n === 1) return [slide, ["", "Again. This time he spins, twice, and stops with a bow."],
        ["", "Sir Wendeline takes a run at it too. Armour, meet ice. Clang. Clang. Clang."],
        ["Sir Wendeline", "I meant to do that."]];
      if (n === 2) return [slide, ["", "The dwarf slides. Behind him, without a sound, the ice elf glides the whole slick backwards, spins, and stops."],
        ["Ice elf", "Again, small warm one."],
        ["Dwarf", "It talks, and it likes sliding! Best cave yet."]];
      return [slide, ["", "Whoosh. The dwarf is getting rather good at this."]];
    },
    stand: [-1.0, 2.4],
  }).add(new THREE.Mesh(boxG(4.8, 0.1, 0.9), mat({ alpha: 0 })));
  const outElves = [[-3.8, -1.8], [-1.0, -2.5], [4.2, -1.6]].map(([x, z], i) => {
    const c = addChar(L, "iceElf", x, z, 1.1, {
      name: "Ice elves", show: back,
      say: () => (f.iceSlides || 0) >= 3 ? [["Ice elf", "..."], ["", "One of them waves, very slowly."]]
        : [["Ice elf", "..."], ["", "The elves have stepped out of the walls. They look at the slick of ice, then at the dwarf. They wait."]],
      stand: [x + (x < 0 ? 0.8 : -0.8), Math.max(-1.6, z + 0.7)],
    }, "Ice elf");
    c.show = back;
    if (x > 0) c.face = -1;
    return c;
  });

  // ---- the company ----
  company(L, {
    w: [-3.2, 2.2], o: [2.2, 1.6],
    wSay: () => f.lightIn ? [["Sir Wendeline", "Turn them carefully. The elf's watching, and I don't think it likes mess."]]
      : [["Sir Wendeline", "Cold enough to freeze the words in your mouth."],
        { choices: [
          ["Can you reach that slit?", () => [["Sir Wendeline", "Stand back."],
            ["", "She jumps, swings her sword pommel, and knocks the snow clean out of the slit. Daylight spears into the cave."],
            () => { f.lightIn = true; save(); trace(); },
            ["", "The beam hits the first ice mirror and splashes off it, somewhere useless."],
            ["Orrin", "Ha! Now we're cooking. Well, not cooking. Bouncing."]]],
          ["Nothing.", () => [["Sir Wendeline", "Then let's not stand still. Feet freeze."]]],
        ] }],
    oSay: () => f.back_iceCave && !f.iceSlides ? [["Orrin", "The meltwater froze into a slide. I'm too old for slides. You are not."]]
      : f.iceDoorOpen ? [["Orrin", "Light remembers warmth. I'll write that down. Later. When my fingers work."]]
      : !f.lightIn ? [["Orrin", "That slit up there. Daylight, if someone tall could clear the snow. Someone in armour, perhaps."]]
      : [["Orrin", "Each mirror turns. Get the beam from the slit to the first, to the second, to the third, and onto the door."],
        ["Orrin", "Watch where it goes after each turn. Light only ever goes straight until something stops it."]],
  });

  // ---- song moments ----
  let elfGlide = null;
  L.cues = [
    [86, () => { wallElves.forEach((m) => (m.userData.turn = 1)); if (!talking()) say([["", "Inside the walls, the frozen elves all turn their heads at once, to look at the dwarf."]]); }],
    [164, () => {
      if (talking() || f.iceDoorOpen || !f.lightIn) return;
      const wrong = steps.findIndex((s) => s !== 3);
      if (wrong < 0) return;
      elfGlide = wrong;
      say([["", "The ice elf glides across the floor without a sound, lays one hand on a mirror, and turns it."],
        () => { steps[wrong] = 3; save(); trace(); }, ["Ice elf", "..."], ["Dwarf", "Thank you? I think?"]]);
    }],
  ];
  trace();
  L.update = (t, dt) => {
    snow.visible = !f.lightIn;
    slick.visible = back();
    slickM.uniforms.uEm.value = 0.5 + Math.sin(t * 1.5) * 0.08;
    if (sliding > 0) { sliding -= dt; if (sliding <= 0) L.player.speed = 2.4; }
    mirrors.forEach((m, i) => { m.g.rotation.y += (-(steps[i] * Math.PI / 4) - m.g.rotation.y) * Math.min(1, dt * 8); });
    wallElves.forEach((m) => (m.visible = !back()));
    wallElves.forEach((m, i) => { m.material.uniforms.uAlpha.value = 0.25 + (m.userData.turn ? 0.2 : 0) + Math.sin(t * 0.7 + i) * 0.05; });
    beamM.uniforms.uAlpha.value = 0.65 + Math.sin(t * 6) * 0.15;
    if (elfGlide !== null) { const [mx, mz] = MIRRORS[elfGlide]; elf.target = new THREE.Vector2(mx + 0.6, Math.max(-1.9, mz + 0.6)); elfGlide = null; }
    // The door glows while the beam is on it, then melts on the next beat of the song.
    if (beamHitsDoor && !f.iceDoorOpen) {
      glowT += dt; doorM.uniforms.uEm.value = Math.min(1, 0.5 + glowT * 0.3);
      if (glowT > 2.5 && SONG.beat < 0.1) {
        f.iceDoorOpen = true; save(); renderExits();
        if (!talking()) say([["", "The ice door glows white, sags, and runs away in a rush of meltwater."],
          ["Ice elf", "The cold keeps us. The light remembers us. Go, small warm one. Go well."],
          ["Dwarf", "It talks!"], ["Orrin", "It chooses when to. Like all the best wizards."]]);
      }
    } else if (!f.iceDoorOpen) { glowT = 0; doorM.uniforms.uEm.value = 0.5; }
    if (f.iceDoorOpen && melt < 1) melt = Math.min(1, melt + dt * 0.6);
    door.scale.y = Math.max(0.01, 1 - melt); door.visible = melt < 1;
    doorM.uniforms.uAlpha.value = 0.85 * (1 - melt * 0.8);
  };
});

sceneGoal("iceCave", () => {
  const f = S.flags;
  if (f.iceDoorOpen) return "The ice door has melted. Go on, out of the caves.";
  if (!f.lightIn) return "The ice door won't budge. Let some light into the cave.";
  return "Turn the ice mirrors so the beam of light reaches the ice door.";
});
RETURNS.iceCave = () => [["", "The ice elf is where it was, watching. It nods, very slightly."]];
solvedRoom("iceCave", () => S.flags.iceDoorOpen,
  [["", "The meltwater from the ice door has frozen again, into a long, smooth slick across the floor."],
    ["", "And the elves in the walls have stepped out of them. They stand about the cave, watching the warm ones come back."],
    ["Orrin", "They've made something for us, I think. Or for sliding."]],
  [["", "The ice elves are still watching. One of them nods, very slightly."]]);
checkpoint("Ch IV: light in", "iceCave", { lightIn: 1, elfPointed: 1 }, ["mallet"]);
checkpoint("Ch IV: door melted", "iceCave", { lightIn: 1, elfPointed: 1, iceDoorOpen: 1, mirrorSteps: [3, 3, 3] }, ["mallet"]);
checkpoint("Ch IV: back to the slide", "iceCave", { back_iceCave: 1 }, ["mallet"]);
