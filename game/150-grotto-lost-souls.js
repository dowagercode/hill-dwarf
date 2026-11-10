// 150-grotto-lost-souls.js: Chapter XIV, Inhabitants of the Grotto of Lost Souls.

// ---- outside first: the Grotto Mouth (same song as the grotto, so it runs on inside) ----
approachScene("grottoMouth", {
  ch: 14, name: "The Grotto Mouth", floor: "dirt", floorColor: 0x8a8a7a,
  back: ["akalea", "spring"],
  inside: ["grotto", "Under the arch"], door: [0.4, -3.0],
  light: { amb: 0x707870, dir: [0.3, -1, -0.4], dirCol: 0x606858, pts: [[[0.4, 1.0, -2.6], 0x9ab0ff, 4]] },
  fog: [0x5a6458, 6, 24],
  goal: ["Go into the grotto.", "Go through the grotto."],
  onEnter: [["", "The merchants' road dips into a hollow, and runs straight into the hill, through a dark arch."],
    ["", "Pale lights drift out of the dark, look about, and drift back in."],
    ["Orrin", "The Grotto of Lost Souls. The road goes through it. There's no way round."],
    ["Sir Wendeline", "Then we go through. Holding hands, if anyone asks. Nobody ask."]],
  first: [["", "The dwarf steps under the arch. The air goes still and cold, and the sound of the road behind him fades away."],
    ["Dwarf", "Hold on to your names, everyone."]],
}, (L) => {
  const f = S.flags;
  // The hill, and the arch into it.
  const turf = mat({ map: T.grass, color: 0x6a7a5a, rep: [6, 2] }), stone = mat({ map: T.stone, color: 0x7a7a72 });
  put(L, new THREE.SphereGeometry(7, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), turf, 0.4, -0.5, -10.4);
  put(L, new THREE.CircleGeometry(1.1, 10, 0, Math.PI), mat({ color: 0x04050a }), 0.4, 0, -3.1);
  put(L, boxG(4.4, 2.0, 0.6), turf, 0.4, 0, -3.5);   // the bank the arch is cut into
  for (let k = 0; k <= 7; k++) { const a = (k / 7) * Math.PI; put(L, boxG(0.4, 0.4, 0.5), stone, 0.4 + Math.cos(a) * 1.3, Math.sin(a) * 1.3 - 0.2, -3.05, 0).rotation.z = a - Math.PI / 2; }
  // The road running in, worn into the dirt.
  put(L, floorG(1.8, 7, 1, 1), mat({ map: T.stone, color: 0x8a8070, rep: [1, 4] }), 0.4, 0.01, 0.5);
  // Things people dropped on the way in.
  const left = group(L, -1.4, 0, -2.6, 0, {
    name: "Things left behind",
    say: () => f.saw_leftBehind ? [["", "The boot, the hat, the faceless doll. Nobody has come back for them."]]
      : [() => { f.saw_leftBehind = true; save(); }, ["", "A boot. A hat. A doll with no face. Things people dropped on the way in, and never came back for."],
        ["Dwarf", "I'll keep a tight grip on my beard."]],
    stand: [-1.2, -1.8],
  });
  put(L, boxG(0.2, 0.25, 0.32), mat({ color: 0x4a3222 }), 0, 0, 0, 0.4, null, left);
  put(L, new THREE.ConeGeometry(0.18, 0.3, 6).translate(0, 0.15, 0), mat({ color: 0x3a3a6a }), 0.4, 0, 0.1, 0, null, left);
  put(L, boxG(0.14, 0.3, 0.08), mat({ color: 0xd8c8b0 }), -0.35, 0, 0.12, -0.3, null, left);
  // A milestone with names scratched into it.
  const mile = group(L, 2.6, 0, -2.2, -0.2, {
    name: "Milestone",
    say: [["", "A milestone. Travellers have scratched their names into it, dozens of them. Some names have been scratched out again."],
      ["Orrin", "The ones who came out cross themselves off. I count... not many crossings-off."]],
    stand: [2.4, -1.4],
  });
  put(L, boxG(0.45, 0.9, 0.3), stone, 0, 0, 0, 0, null, mile);
  put(L, new THREE.CylinderGeometry(0.225, 0.225, 0.3, 8, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), stone, 0, 0.9, 0, 0, null, mile);
  // Grey grass, and dead little trees on the slope.
  scatter(L, 6, [-6, 6, -4, -2.6], (x, z) => { if (Math.abs(x - 0.4) > 1.8) put(L, boxG(0.08, 1.2 + rnd(), 0.08), mat({ color: 0x3a3430 }), x, 0, z, rnd()); });

  company(L, {
    w: [-2.0, 2.5], o: [3.2, 1.2],
    wSay: () => [["Sir Wendeline", "Sir Wendeline. Sir Wendeline. There. Now I've said it, I'll remember it."]],
    oSay: () => [["Orrin", "Lost souls want what you have, dwarf. Your name most of all. Don't give it to them."]],
  });

  const souls = riser(L, "bubble", 4, 0.09, [0xc8d8ff, 0xe0e8ff, 0xb0c8ff]);
  let soulT = 0;
  L.cues = [[46, () => { for (let i = 0; i < 16; i++) souls.spawn(0.4 + (rnd() - 0.5) * 2, 0.3 + rnd() * 0.8, -2.8 + rnd() * 0.6, 1.4); }]];
  L.update = (t, dt) => {
    soulT -= dt;
    if (soulT <= 0) { souls.spawn(0.4 + (rnd() - 0.5) * 1.6, 0.2 + rnd() * 0.6, -2.8); soulT = 0.7 + rnd() - SONG.energy * 0.3; }
    souls.tick(dt, t * 0.4);
  };
});

chapterRoom("grotto", {
  ch: 14, name: "The Grotto of Lost Souls", w: 10, d: 7, h: 3.0,
  wall: "stone", floor: "stone", ceil: 0x05060a,
  back: ["grottoMouth", "grotto mouth"], next: ["village", "village"],
  doorCols: ["#1a2030", "#05060a"],
  light: { amb: 0x303848, dir: [0, -1, -0.2], dirCol: 0x202838, pts: [[[0, 1.4, -1], 0x9ab0ff, 6]] },
  fog: [0x04050a, 5, 15],
  goal: "Get through the grotto without losing yourself.",
  onEnter: [["", "Under the hill, the grotto opens out. Pale lights drift in the dark, sighing."],
    ["Lost soul", "Have you seen my name? I had it a moment ago..."]],
}, (L) => {
  // Drifting souls: faint lights that bob and wander.
  const souls = [];
  const lines = [
    [["Lost soul", "I came in to get out of the rain. That was... how long ago?"]],
    [["Lost soul", "Don't stay. The grotto keeps whoever forgets why they came."], ["Dwarf", "I'm here for... I'm here for... the Eye. Yes. The Eye."]],
    [["Lost soul", "Do you have a light? Mine went out."]],
  ];
  [[-2.6, -1.4], [0.4, -2.0], [2.8, -0.8]].forEach(([x, z], i) => {
    const g = group(L, x, 1.3, z, 0, { name: "Lost soul", say: lines[i], stand: [x, Math.min(z + 1.2, 1.5)] });
    put(L, new THREE.SphereGeometry(0.16, 6, 5), mat({ color: 0xd0e0ff, em: 1, alpha: 0.7 }), 0, 0, 0, 0, null, g);
    put(L, new THREE.ConeGeometry(0.14, 0.5, 6).rotateX(Math.PI), mat({ color: 0xa0b8ff, em: 0.8, alpha: 0.35 }), 0, -0.35, 0, 0, null, g);
    souls.push([g, x, z, i * 2.1]);
  });
  scatter(L, 10, [-4.6, 4.6, -3.3, -2.6], (x, z) => put(L, new THREE.ConeGeometry(0.25, 0.5 + rnd() * 0.8, 5).translate(0, 0.4, 0), mat({ map: T.stone, color: 0x50586a }), x, 0, z));
  L.update = (t) => souls.forEach(([g, x, z, p]) => g.position.set(x + Math.sin(t * 0.4 + p) * 0.6, 1.3 + Math.sin(t * 1.3 + p) * 0.15, z + Math.cos(t * 0.3 + p) * 0.3));
});
