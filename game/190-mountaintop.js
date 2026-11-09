// 190-mountaintop.js: Chapter XVIII, Bloominglightmatter Phenomenon at Mountaintop.
// The end of the road: at the peak, the Eye opens like a flower of light.

chapterRoom("mountaintop", {
  ch: 18, name: "The Mountaintop", outdoor: true, w: 10, d: 7,
  floor: "stone", floorColor: 0x6a6070,
  back: ["hornedMountain", "horned mountain"],
  light: { amb: 0x504868, dir: [0, -1, -0.2], dirCol: 0x302840, pts: [[[0, 2, -1.6], 0xffe0f0, 9]] },
  fog: [0x0a0814, 7, 24],
  goal: "Witness the phenomenon at the mountaintop.",
  onEnter: [["", "At the top of Horned Mountain, between the two horns, the Eye. Up close, it isn't an eye at all."],
    ["", "It is a bud. And as the dwarf watches, it begins to open."],
    ["Dwarf", "...Oh."]],
}, (L) => {
  // The bloom: rings of glowing petals slowly opening and turning, with motes of light rising.
  const bloom = group(L, 0, 1.4, -1.8, 0, {
    name: "Bloominglightmatter",
    say: [["", "Petals of light unfold, and unfold, and keep unfolding, more than there could ever be room for."],
      ["", "In each one, the dwarf sees a place from the road: the tavern, the glass columns, the poppies, the spring."],
      ["Dwarf", "It wasn't watching us. It was remembering us."],
      () => showCredits()],   // the end, for now
    stand: [0, -0.6],
  });
  const rings = [[8, 0.9, 0xffc0e0], [10, 1.4, 0xf0a0ff], [12, 1.9, 0xa0c0ff]].map(([n, r, col], ri) => {
    const ring = new THREE.Group(); bloom.add(ring);
    for (let k = 0; k < n; k++) {
      const p = new THREE.Group(); p.rotation.z = (k / n) * Math.PI * 2; ring.add(p);
      put(L, new THREE.CircleGeometry(0.35, 6).scale(0.6, 1.6, 1).translate(0, r * 0.55, 0), mat({ color: col, em: 1, alpha: 0.55, side: THREE.DoubleSide }), 0, 0, -ri * 0.05, 0, null, p);
    }
    return ring;
  });
  put(L, new THREE.SphereGeometry(0.4, 8, 6), mat({ color: 0xfff4e0, em: 1 }), 0, 0, 0.1, 0, null, bloom);
  const motes = [];
  scatter(L, 40, [-4.5, 4.5, -3, 1], (x, z) => motes.push(put(L, boxG(0.05, 0.05, 0.05), mat({ color: 0xffe8ff, em: 1 }), x, rnd() * 4, z)));
  // The bloom opens wider as the song grows; where it swells, the motes rush upward.
  let rush = 0;
  L.onRise = () => { rush = 1; };
  L.update = (t, dt) => {
    rush = Math.max(0, rush - dt * 0.4);
    rings.forEach((r, i) => { r.rotation.z = t * (0.1 + i * 0.05) * (i % 2 ? -1 : 1); r.scale.setScalar(0.5 + SONG.energy * 0.65 + Math.sin(t + i) * 0.04); });
    motes.forEach((m) => { m.position.y += dt * (0.4 + rush * 2.5); if (m.position.y > 4.5) m.position.y = 0; });
  };
});
