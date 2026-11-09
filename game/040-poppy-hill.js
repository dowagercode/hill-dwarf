// 40-poppy-hill.js: Chapter III, Poppies on the Hill.
// Out of the hall and up onto an open hill, red with poppies.

chapterRoom("poppyHill", {
  ch: 3, name: "The Poppy Hill", outdoor: true, w: 12, d: 8,
  floor: "grass",
  back: ["glassHall", "glass hall"], next: ["iceCave", "ice caves"],
  light: { amb: 0x9a9890, dir: [0.4, -1, -0.3], dirCol: 0x8a8070, pts: [] },
  fog: [0xc8c4b4, 10, 42],
  goal: "Cross the poppy hill.",
  onEnter: [["", "Out of the dark, onto a hill so red with poppies it looks like it's bleeding."],
    ["Dwarf", "The air smells sweet. Too sweet. I could lie down right here..."]],
}, (L) => {
  const red = mat({ color: 0xc81818, em: 0.4 }), stem = mat({ color: 0x3a5a22 });
  scatter(L, 160, [-9, 9, -6, 5], (x, z) => {
    put(L, boxG(0.02, 0.22, 0.02), stem, x, 0, z);
    put(L, boxG(0.12, 0.08, 0.12), red, x, 0.22, z);
  });
  // Seed pods among the flowers, and mountains far away.
  scatter(L, 40, [-9, 9, -6, 4], (x, z) => { put(L, boxG(0.02, 0.4, 0.02), stem, x, 0, z); put(L, new THREE.SphereGeometry(0.06, 5, 4), mat({ color: 0x7a9a6a }), x, 0.42, z); });
  [[-14, 9, 6], [-4, 12, 8], [8, 10, 7], [18, 13, 6]].forEach(([x, r, h]) => put(L, new THREE.ConeGeometry(r, h, 5).translate(0, h / 2, 0), mat({ color: 0x7a8090, fog: 0.85 }), x, -0.5, -30));
  const patch = group(L, -0.6, 0, -0.8, 0, { name: "Poppies", say: [["Dwarf", "They turn their heads to follow me. Flowers shouldn't do that."]], stand: [-0.6, 0] });
  [[0, 0], [0.3, 0.1], [-0.25, 0.2], [0.1, -0.25]].forEach(([x, z]) => { put(L, boxG(0.03, 0.4, 0.03), stem, x, 0, z, 0, null, patch); put(L, boxG(0.2, 0.12, 0.2), red, x, 0.4, z, 0, null, patch); });

  const rock = group(L, 2.6, 0, -1.8, 0.4, { name: "Standing stone", say: [["", "A grey stone, leaning. Someone has scratched a little hill dwarf into it, holding a poppy."]], stand: [2.4, -1.0] });
  put(L, boxG(0.7, 1.8, 0.4), mat({ map: T.stone, color: 0x9a9a90 }), 0, 0, 0, 0, null, rock);
});
