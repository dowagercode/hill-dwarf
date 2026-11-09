// 140-spring-akalea.js: Chapter XIII, The Spring of Akalea.
// (Wayward Wanderings on the Merchants' Highway begins.) Off the merchants' road, a holy spring in a quiet glade.

chapterRoom("akalea", {
  ch: 13, name: "The Spring of Akalea", outdoor: true, w: 12, d: 8,
  floor: "grass", floorColor: 0xb0c890,
  back: ["keep", "keep"], next: ["grotto", "grotto"],
  light: { amb: 0x909a88, dir: [0.3, -1, -0.4], dirCol: 0xa09870, pts: [[[0, 0.8, -1.4], 0xa0f0ff, 5]] },
  fog: [0xc8d0b0, 8, 26],
  goal: "Drink from the Spring of Akalea.",
  onEnter: [["", "Off the merchants' highway, a path leads to a glade, and a spring so clear it seems to hold its own light."],
    ["Dwarf", "Akalea. Merchants leave coins here for luck. Dwarves leave nothing. Dwarves are thrifty."]],
}, (L) => {
  // The spring: a ring of stones round a glowing pool.
  const spring = group(L, 0, 0, -1.4, 0, {
    name: "The spring",
    say: [["", "The dwarf cups a hand and drinks. The water is so cold it rings in the teeth."], ["Dwarf", "My feet don't ache. For the first time in a hundred miles, my feet don't ache."]],
    stand: [0, -0.3],
  });
  put(L, new THREE.CircleGeometry(1.2, 12).rotateX(-Math.PI / 2), mat({ color: 0x8ae0f0, em: 0.8, wave: 1 }), 0, 0.03, 0, 0, null, spring);
  for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; put(L, boxG(0.32, 0.22, 0.26), mat({ map: T.stone, color: 0xb0b0a0 }), Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3, -a, null, spring); }

  const statue = group(L, 2.8, 0, -2.4, 0, { name: "Statue", say: [["", "A worn statue of a woman pouring water from a jar. Her face has been rubbed smooth by a thousand hopeful hands."]], stand: [2.4, -1.2] });
  put(L, boxG(0.7, 0.4, 0.7), mat({ map: T.stone }), 0, 0, 0, 0, null, statue);
  put(L, new THREE.CylinderGeometry(0.18, 0.3, 1.3, 6), mat({ map: T.stone, color: 0xc8c8b8 }), 0, 1.05, 0, 0, null, statue);
  put(L, new THREE.SphereGeometry(0.16, 6, 5), mat({ map: T.stone, color: 0xc8c8b8 }), 0, 1.85, 0, 0, null, statue);
  // Coins glinting under the water.
  scatter(L, 14, [-0.9, 0.9, -2.2, -0.6], (x, z) => put(L, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 6), mat({ color: 0xe8c860, em: 0.6 }), x, 0.04, z));
});
