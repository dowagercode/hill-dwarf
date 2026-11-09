// 30-glass-columns.js: Chapter II, Walking Among the Glass Columns.
// A long, dark hall where the old road begins, lined with columns of glass.

chapterRoom("glassHall", {
  ch: 2, name: "The Hall of Glass Columns", w: 12, d: 7, h: 3.6,
  wall: "stone", floor: "darkTile", ceil: 0x06080a,
  back: ["tavern", "tavern"], next: ["poppyHill", "poppy hill"],
  light: { amb: 0x404858, dir: [0.2, -1, -0.3], dirCol: 0x303848, pts: [[[0, 3, -1], 0x9ad8ff, 9]] },
  fog: [0x0a1822, 6, 18],
  goal: "Walk the length of the hall of glass columns.",
  onEnter: [["", "The old road runs into the hill, between columns of glass taller than any tree."],
    ["Dwarf", "Who carves a hall out of glass? Not dwarves. We'd have used good granite."]],
}, (L, R) => {
  // Two rows of glass columns. They glow faintly and hum.
  const glass = mat({ color: 0xa8e0f0, alpha: 0.35, em: 0.5 });
  // A grid of columns behind the path, and along both sides.
  const colG = new THREE.CylinderGeometry(0.26, 0.26, 3.6, 6).translate(0, 1.8, 0);
  for (let x = -5; x <= 5; x += 1.25) [-3.0, -2.25].forEach((z, r) => { if (Math.abs(x - 3.2) > 0.9 || r) put(L, colG, glass, x + r * 0.6, 0, z); });
  [-1.0, 0.4, 1.8].forEach((z) => [-5.4, 5.4].forEach((x) => put(L, colG, glass, x, 0, z)));
  // Light falling through a gridded skylight onto the floor.
  const beam = mat({ color: 0xc8f0ff, em: 1, alpha: 0.18 });
  for (let x = -4.5; x <= 4.5; x += 1.5) for (let z = -1.5; z <= 2.5; z += 1.5) put(L, floorG(0.9, 0.9), beam, x, 0.01, z);
  for (let x = -4.5; x <= 4.5; x += 1.5) put(L, boxG(0.9, 0.02, 4.8), mat({ color: 0xc8f0ff, em: 1, alpha: 0.05 }), x, 0.02, 0.5);
  const col = group(L, -1, 0, -1.6, 0, { name: "Glass column", say: [["", "The dwarf lays a hand on the glass. It hums, low, like an organ note far underground."],
    ["", "For a moment, there are faces in the glass. Old dwarves, long dead, walking this same road."]], stand: [-1, -0.9] });
  put(L, new THREE.CylinderGeometry(0.3, 0.3, 3.6, 6).translate(0, 1.8, 0), glass, 0, 0, 0, 0, null, col);

  // The columns pulse on every beat and flash where the song swells; the skylight follows its energy.
  let pulse = 0;
  L.onBeat = () => { pulse = Math.max(pulse, 1); };
  L.onRise = () => { pulse = 2.5; };
  L.update = (t, dt) => {
    pulse = Math.max(0, pulse - dt * 3);
    glass.uniforms.uEm.value = 0.3 + SONG.energy * 0.35 + pulse * 0.22;
    beam.uniforms.uAlpha.value = 0.08 + SONG.energy * 0.25;
  };

  onWall(L, "back", R, TEX.arch, 1.5, 2.5, 3.2, 0.2, { name: "Carved archway", say: [["Dwarf", "Two pillars and an empty arch. The road beyond it is painted on the wall. Painted, or real?"]], stand: [3.2, -1.6] });
});
