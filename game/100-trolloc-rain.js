// 100-trolloc-rain.js: Chapter IX, Will the Trollocs Attack in the Rain?
// The trollocs here are our own: small, mean bog trolls who carry torches and hate rain because it puts them out.

chapterRoom("rainCamp", {
  ch: 9, name: "The Castle Walls", outdoor: true, w: 12, d: 8,
  floor: "stone",
  back: ["princessRoom", "princess"], next: ["belltower", "belltower"],
  light: { amb: 0x404858, dir: [0.2, -1, -0.2], dirCol: 0x303848, pts: [[[-2, 1.6, -2], 0xff9a40, 4], [[3, 1.6, -2], 0xff9a40, 4]] },
  fog: [0x0e1218, 5, 18],
  goal: "Keep watch from the walls.",
  onEnter: [["", "Night, and rain. From the castle walls, the forest is full of shapes, and the shapes are carrying torches."],
    ["Dwarf", "Trollocs. Bog trolls, knee-high to a pony and twice as mean. Dozens of them."],
    ["Dwarf", "They can't abide rain. It puts their torches out, and a trolloc in the dark is just a frightened lump. Keep raining. Please keep raining."]],
}, (L) => {
  // The wall's battlements, at the back.
  for (let x = -7; x <= 7; x += 1.1) put(L, boxG(0.6, 1.1, 0.5), mat({ map: T.stone, color: 0x606068 }), x, 0, -3.0);
  [-2, 3].forEach((x) => { put(L, boxG(0.08, 1.4, 0.08), mat({ color: 0x3a2a1a }), x, 0, -2.6); put(L, boxG(0.14, 0.2, 0.14), mat({ color: 0xffa040, em: 1 }), x, 1.4, -2.6); });
  const crenel = group(L, 0.5, 0, -2.7, 0, { name: "Battlements", say: [["", "Beyond the wall: trees, rain, and torches bobbing between the trunks."],
    ["", "Now and then one hisses out, and somewhere down there a trolloc wails like a kettle."]], stand: [0.5, -1.6] });
  put(L, boxG(0.6, 1.1, 0.5), mat({ map: T.stone, color: 0x707078 }), 0, 0, 0, 0, null, crenel);

  // Torches moving through the forest beyond the wall, closer and closer.
  const torches = [];
  for (let i = 0; i < 14; i++) torches.push(put(L, boxG(0.1, 0.12, 0.1), mat({ color: 0xff8a30, em: 1, fog: 0.5 }), (rnd() - 0.5) * 18, 0.9 + rnd() * 0.4, -6 - rnd() * 10));
  // Rain: thin lines falling and starting again at the top.
  const N = 260, pos = new Float32Array(N * 6);
  for (let i = 0; i < N; i++) { const x = (rnd() - 0.5) * 16, y = rnd() * 6, z = -4 + rnd() * 10; pos.set([x, y, z, x - 0.04, y - 0.35, z], i * 6); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  L.scene.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x8a9ab0, transparent: true, opacity: 0.45 })));
  L.update = (t, dt) => {
    for (let i = 0; i < N; i++) { const o = i * 6; let y = pos[o + 1] - dt * 9; if (y < 0) y += 6; pos[o + 1] = y; pos[o + 4] = y - 0.35; }
    geo.attributes.position.needsUpdate = true;
    torches.forEach((m) => { m.position.z += dt * 0.25; if (m.position.z > -4.5) m.position.z = -16; m.visible = Math.sin(t * 3 + m.position.x) > -0.8; });
  };
});
