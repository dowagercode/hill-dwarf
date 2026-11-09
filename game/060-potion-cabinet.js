// 60-potion-cabinet.js: Chapter V, The Potion Master's Cabinet.

chapterRoom("potionShop", {
  ch: 5, name: "The Potion Master's Room", w: 9, d: 6.5, h: 3.0,
  wall: "wood", floor: "wood", ceil: 0x1a120c,
  back: ["iceCave", "ice caves"], next: ["turnipField", "turnip field"],
  light: { amb: 0x504038, dir: [0.3, -1, -0.4], dirCol: 0x403028, pts: [[[0, 2.2, -1.5], 0xc0ff9a, 5], [[-2.5, 1.5, 0], 0xffb070, 4]] },
  fog: [0x0c0806, 8, 18],
  goal: "Search the potion master's cabinet.",
  onEnter: [["", "A cramped room that smells of burnt sugar and wet dog. Nobody is home."],
    ["Dwarf", "Every shelf is full of bottles. And that cabinet... that's the real treasure."]],
}, (L, R) => {
  // Shelves of bottles along the back wall.
  [0.9, 1.5, 2.1].forEach((y) => {
    put(L, boxG(3.0, 0.06, 0.35), mat({ map: T.wood, color: 0x7a5a3a }), -2.4, y, -3.0);
    scatter(L, 7, [-3.7, -1.1, -3.05, -2.95], (x, z) => put(L, boxG(0.12, 0.24, 0.12), mat({ color: [0xc03030, 0x30a050, 0x4050c0, 0xc0a020, 0x8030a0][(rnd() * 5) | 0], em: 0.5 }), x, y + 0.06, z));
  });
  const shelf = group(L, -2.4, 0, -2.6, 0, { name: "Bottle shelves", say: [["Dwarf", "Labels: 'Elixir of Mild Courage'. 'Tonic of Remembering Names'. 'DO NOT'."]], stand: [-2.4, -1.4] });
  put(L, boxG(3.0, 0.1, 0.1), mat({ color: 0x3a2a1a }), 0, 0.4, 0, 0, null, shelf);

  const cab = group(L, 1.8, 0, -2.8, 0, {
    name: "The Potion Master's Cabinet",
    say: [["", "A tall black cabinet with a hundred tiny drawers. Each one has a keyhole the size of a pinprick."]],
    stand: [1.8, -1.4],
  });
  put(L, boxG(1.6, 2.4, 0.6), mat({ color: 0x1a1410 }), 0, 0, 0, 0, null, cab);
  for (let r = 0; r < 6; r++) for (let c = 0; c < 4; c++) put(L, boxG(0.3, 0.3, 0.02), mat({ color: 0x3a2a1e }), -0.54 + c * 0.36, 0.2 + r * 0.36, 0.31, 0, null, cab);

  const counter = group(L, -0.2, 0, 0.4, 0, { name: "Workbench", say: [["Dwarf", "A cauldron, still warm, and a set of brass scales. Something green has dried on the rim."]], stand: [-0.2, 1.3] });
  put(L, boxG(1.6, 0.8, 0.7), mat({ map: T.wood }), 0, 0, 0, 0, null, counter);
  put(L, new THREE.CylinderGeometry(0.28, 0.22, 0.3, 7), mat({ color: 0x202020 }), 0.3, 0.8, 0, 0, null, counter);
  put(L, new THREE.CircleGeometry(0.25, 7).rotateX(-Math.PI / 2), mat({ color: 0x80ff60, em: 1 }), 0.3, 1.09, 0, 0, null, counter);
  // Brass scales.
  const brass = mat({ color: 0xc8a040, em: 0.2 });
  put(L, boxG(0.04, 0.4, 0.04), brass, -0.45, 0.8, 0, 0, null, counter);
  put(L, boxG(0.5, 0.03, 0.03), brass, -0.45, 1.2, 0, 0, null, counter);
  [-0.7, -0.2].forEach((x) => put(L, new THREE.CylinderGeometry(0.1, 0.08, 0.03, 7), brass, x, 1.0, 0, 0, null, counter));
});
