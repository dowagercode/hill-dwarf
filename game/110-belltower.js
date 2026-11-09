// 110-belltower.js: Chapter X, Balefire from the Belltower.

chapterRoom("belltower", {
  ch: 10, name: "The Belltower", w: 7, d: 6, h: 3.6,
  wall: "stone", floor: "wood", ceil: 0x060806,
  back: ["rainCamp", "castle walls"], next: ["fogMoor", "moors"],
  light: { amb: 0x304030, dir: [0, -1, -0.2], dirCol: 0x203020, pts: [[[1.6, 1.4, -1.4], 0xe0f0ff, 7], [[0, 2.5, 2], 0x405070, 6]] },
  fog: [0x06080c, 6, 16],
  goal: "Loose the balefire from the belltower.",
  onEnter: [["", "Up among the bells. Through the slatted windows, the whole forest below, and the torches in it."],
    ["", "On an iron stand, a bar of white fire hangs in the air, too bright to look at. Balefire."],
    ["Dwarf", "They say balefire doesn't just burn a thing. It burns it out of the world, as if it had never been."]],
}, (L) => {
  const bell = group(L, -0.8, 0, -1.4, 0, { name: "The great bell", say: [["", "The dwarf taps the bell with a knuckle. It hums for a long, long time."]], stand: [-0.8, -0.6] });
  put(L, new THREE.CylinderGeometry(0.35, 0.75, 1.1, 8, 1, true), mat({ color: 0x8a6a2a, side: THREE.DoubleSide }), 0, 1.6, 0, 0, null, bell);
  put(L, boxG(0.12, 0.6, 0.12), mat({ color: 0x3a2a1a }), 0, 2.7, 0, 0, null, bell);
  put(L, boxG(3.4, 0.2, 0.2), mat({ map: T.wood }), -0.8, 3.2, -1.4);

  const fireBox = group(L, 1.6, 0, -1.4, 0, { name: "Balefire", say: [["Dwarf", "It doesn't feel hot. It feels... hungry. Like it wants to unmake something."]], stand: [1.2, -0.6] });
  put(L, new THREE.CylinderGeometry(0.45, 0.3, 0.7, 7), mat({ color: 0x2a2a2a }), 0, 0.35, 0, 0, null, fireBox);
  const flame = put(L, boxG(0.09, 1.1, 0.09), mat({ color: 0xf4faff, em: 1 }), 0, 0.85, 0, 0, null, fireBox);
  const halo = put(L, boxG(0.3, 1.25, 0.3), mat({ color: 0xc8e0ff, em: 1, alpha: 0.25 }), 0, 0.78, 0, 0, null, fireBox);
  // Slatted belfry windows on both side walls.
  [-1, 1].forEach((s) => { for (let k = 0; k < 6; k++) put(L, boxG(0.05, 0.08, 1.4), mat({ map: T.wood, color: 0x5a4a3a }), s * 3.45, 1.2 + k * 0.25, -0.6); put(L, boxG(0.02, 1.5, 1.4), mat({ color: 0x8aa0c0, em: 0.6 }), s * 3.49, 1.1, -0.6); });
  L.update = (t) => { flame.scale.set(1 + Math.sin(t * 30) * 0.15, 1, 1 + Math.sin(t * 27) * 0.15); halo.scale.set(1 + Math.sin(t * 4) * 0.1, 1, 1 + Math.sin(t * 4) * 0.1); };
});
