// 110-belltower.js: Chapter X, Balefire from the Belltower.
// Balefire in its old meaning: a great signal fire. The belltower holds the castle's warning beacon,
// and the dwarf lights it so the villages see the trollocs coming.

chapterRoom("belltower", {
  ch: 10, name: "The Belltower", w: 7, d: 6, h: 3.6,
  wall: "stone", floor: "wood", ceil: 0x060806,
  back: ["rainCamp", "castle walls"], next: ["fogMoor", "moors"],
  light: { amb: 0x304030, dir: [0, -1, -0.2], dirCol: 0x203020, pts: [[[1.6, 1.4, -1.4], 0xffa050, 7], [[0, 2.5, 2], 0x405070, 6]] },
  fog: [0x06080c, 6, 16],
  onEnter: [["", "Up among the bells. Through the slatted windows, the whole forest below, and the torches in it, creeping closer."],
    ["", "On an iron stand sits a brazier piled high with pitch-soaked wood: the castle's balefire, the old warning beacon."],
    ["Dwarf", "Light that, and every village from here to the moors will see it and bar their doors."]],
}, (L) => {
  const f = S.flags;
  const bell = group(L, -0.8, 0, -1.4, 0, { name: "The great bell", say: [["", "The dwarf taps the bell with a knuckle. It hums for a long, long time."]], stand: [-0.8, -0.6] });
  put(L, new THREE.CylinderGeometry(0.35, 0.75, 1.1, 8, 1, true), mat({ color: 0x8a6a2a, side: THREE.DoubleSide }), 0, 1.6, 0, 0, null, bell);
  put(L, boxG(0.12, 0.6, 0.12), mat({ color: 0x3a2a1a }), 0, 2.7, 0, 0, null, bell);
  put(L, boxG(3.4, 0.2, 0.2), mat({ map: T.wood }), -0.8, 3.2, -1.4);

  // The beacon: a brazier of pitch-soaked wood, unlit until the dwarf lights it.
  const fireBox = group(L, 1.6, 0, -1.4, 0, {
    name: "Balefire",
    say: () => f.beaconLit ? [["Dwarf", "Hot enough to singe a beard at ten paces. Ask me how I know."]]
      : [["", "The dwarf strikes flint over the pitch. It catches with a roar, and the balefire goes up, huge and orange, roaring through the slats."],
        () => { f.beaconLit = true; save(); },
        ["", "Far off across the dark, first one, then another, then a third: answering fires on the hills."],
        ["Dwarf", "There. Now everyone knows. Including the trollocs."]],
    stand: [1.2, -0.6],
  });
  put(L, new THREE.CylinderGeometry(0.45, 0.3, 0.7, 7), mat({ color: 0x2a2a2a }), 0, 0.35, 0, 0, null, fireBox);
  [0, 1, 2].forEach((k) => put(L, boxG(0.7, 0.08, 0.08), mat({ map: T.wood, color: 0x4a3420 }), 0, 0.74 + k * 0.07, 0, k * 1.05, null, fireBox));
  const flame = put(L, boxG(0.35, 1.1, 0.35), mat({ color: 0xffb040, em: 1 }), 0, 0.75, 0, 0, null, fireBox);
  const halo = put(L, boxG(0.6, 1.3, 0.6), mat({ color: 0xff8a30, em: 1, alpha: 0.25 }), 0, 0.72, 0, 0, null, fireBox);
  // Slatted belfry windows on both side walls.
  [-1, 1].forEach((s) => { for (let k = 0; k < 6; k++) put(L, boxG(0.05, 0.08, 1.4), mat({ map: T.wood, color: 0x5a4a3a }), s * 3.45, 1.2 + k * 0.25, -0.6); put(L, boxG(0.02, 1.5, 1.4), mat({ color: 0x8aa0c0, em: 0.6 }), s * 3.49, 1.1, -0.6); });
  // Unlit: a few embers. Lit: a big fire that grows in over a second or so.
  let size = f.beaconLit ? 1 : 0.06;
  L.update = (t, dt) => {
    size += ((f.beaconLit ? 1 : 0.06) - size) * Math.min(1, dt * 2);
    flame.scale.set((1 + Math.sin(t * 13) * 0.12) * size, (1 + Math.sin(t * 9) * 0.2) * size, (1 + Math.sin(t * 11) * 0.12) * size);
    halo.scale.set((1 + Math.sin(t * 4) * 0.1) * size, size, (1 + Math.sin(t * 4) * 0.1) * size);
    halo.visible = size > 0.2;
  };
});

Object.defineProperty(ROOM_GOALS, "belltower", { enumerable: true, get() {
  return S.flags.beaconLit ? "The beacon is lit. Run for the moors." : "Light the balefire, the castle's warning beacon.";
} });
CHECKPOINTS.push(["Ch X: beacon lit", "belltower", { beaconLit: 1 }, ["mallet", "husk"]]);
