// 120-moonlit-fog.js: Chapter XI, Running Through the Moonlit Fog.

chapterRoom("fogMoor", {
  ch: 11, name: "The Moors", outdoor: true, w: 12, d: 8,
  floor: "grass", floorColor: 0x7088b0,
  back: ["belltower", "belltower"], next: ["keepGate", "abandoned keep"],
  light: { amb: 0x5a6888, dir: [-0.3, -1, -0.5], dirCol: 0x7a90c0, pts: [] },
  fog: [0x34425e, 2.5, 13],
  goal: "Run! Find the keep through the fog.",
  onEnter: [["", "The dwarf runs. Behind, the bell is still ringing. Ahead, nothing but fog and moon."],
    ["Dwarf", "Keep moving. Short legs, big heart. Keep moving."]],
}, (L) => {
  // The moon, big and low, glowing through the fog.
  const sky = group(L, 3.5, 5.5, -9, 0, { name: "Moon", say: [["Dwarf", "Full moon. Bright enough to read by, if the fog would let it."]] });
  put(L, new THREE.CircleGeometry(1.6, 12), mat({ color: 0xf0f0e0, em: 1, fog: 0.4 }), 0, 0, 0.01, 0, null, sky);

  // Long grass, silver in the moonlight.
  scatter(L, 220, [-9, 9, -6, 4], (x, z) => put(L, boxG(0.03, 0.3 + rnd() * 0.35, 0.03), mat({ color: [0x8a9ab8, 0x6a7a98, 0xa8b4c8][(rnd() * 3) | 0] }), x, 0, z, rnd() * 3));
  const bark = mat({ color: 0x1a1a1a });
  const tree = (x, z, hot) => {
    const g = group(L, x, 0, z, rnd() * 3, hot);
    put(L, boxG(0.18, 2.6, 0.18), bark, 0, 0, 0, 0, null, g);
    put(L, boxG(1.2, 0.08, 0.08), bark, 0.4, 1.8, 0, 0.5, null, g);
    put(L, boxG(0.9, 0.07, 0.07), bark, -0.3, 2.2, 0, -0.4, null, g);
    return g;
  };
  scatter(L, 10, [-9, 9, -6, -2.5], (x, z) => tree(x, z));
  // A row of standing stones, marching off into the fog. The first one is close enough to touch.
  menhir(L, 2.8, -2.2, 1.9, { lean: 0.08, color: 0xd8e0f0, fog: 0.45, hot: {
    name: "Standing stone",
    say: [["", "A standing stone, alone on the moor. Behind it, a row of them, marching off into the fog."],
      ["Dwarf", "Going the same way I am. Good. Follow the stones."]],
    stand: [2.5, -1.4],
  } });
  [[2.2, -4.2], [1.4, -6], [0.4, -7.8], [-0.6, -9.6]].forEach(([x, z], i) => menhir(L, x, z, 1.8 - i * 0.1, { lean: (i % 2 ? -1 : 1) * 0.1, color: 0xd8e0f0, fog: 0.55 + i * 0.1 }));
  tree(-2, -1.8, { name: "Dead tree", say: [["", "A dead tree, bent as if it's running too."]], stand: [-2, -1.0] });
});
