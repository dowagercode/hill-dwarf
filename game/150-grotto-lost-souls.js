// 150-grotto-lost-souls.js: Chapter XIV, Inhabitants of the Grotto of Lost Souls.

chapterRoom("grotto", {
  ch: 14, name: "The Grotto of Lost Souls", w: 10, d: 7, h: 3.0,
  wall: "stone", floor: "stone", ceil: 0x05060a,
  back: ["akalea", "spring"], next: ["village", "village"],
  doorCols: ["#1a2030", "#05060a"],
  light: { amb: 0x303848, dir: [0, -1, -0.2], dirCol: 0x202838, pts: [[[0, 1.4, -1], 0x9ab0ff, 6]] },
  fog: [0x04050a, 5, 15],
  goal: "Get through the grotto without losing yourself.",
  onEnter: [["", "The road dips under the hill, into a grotto. Pale lights drift in the dark, sighing."],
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
