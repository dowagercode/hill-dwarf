// 180-horned-mountain.js: Chapter XVII, The Arduous Climb of Horned Mountain.
// The mountain from the EP painting: two horns of rock, and the red eye at the top.

chapterRoom("hornedMountain", {
  ch: 17, name: "Horned Mountain", outdoor: true, w: 12, d: 8,
  floor: "stone", floorColor: 0x8a8478,
  back: ["greenHall", "green king's hall"], next: ["mountaintop", "mountaintop"],
  light: { amb: 0x686470, dir: [0.5, -0.8, -0.4], dirCol: 0x806a5a, pts: [] },
  fog: [0x3a3440, 9, 40],
  goal: "Climb Horned Mountain.",
  onEnter: [["", "The merchants' highway ends at the foot of Horned Mountain. From here it's a goat track, and then not even that."],
    ["", "At the top, between the two horns of rock, a red eye. Open. Watching."],
    ["Dwarf", "Every step of this whole long road, and there it is. Right. Up we go."]],
}, (L) => {
  // The two horns, far off, with the red eye between them.
  const rock = mat({ color: 0x4a4450, fog: 0.5 });
  put(L, new THREE.ConeGeometry(7, 5, 6).translate(0, 2.5, 0), rock, 0, -0.5, -16);
  [-1, 1].forEach((s) => put(L, new THREE.ConeGeometry(0.9, 4.2, 5).translate(0, 2.1, 0).rotateZ(-s * 0.4), rock, s * 1.5, 3.8, -16));
  const eye = group(L, 0, 5.6, -15.6, 0, { name: "The red eye", say: [["", "A great red eye in a crown of flame, burning at the peak. The dwarf feels it look down, and then look away, as if not yet interested."]] });
  put(L, new THREE.CircleGeometry(1.0, 10), mat({ color: 0xff7a20, em: 1, fog: 0.1 }), 0, 0, -0.02, 0, null, eye);
  put(L, new THREE.CircleGeometry(0.8, 10), mat({ color: 0xc82020, em: 1, fog: 0.1 }), 0, 0, 0, 0, null, eye);
  put(L, new THREE.CircleGeometry(0.32, 8), mat({ color: 0xf0e8d0, em: 1, fog: 0.1 }), 0, 0, 0.02, 0, null, eye);
  put(L, new THREE.CircleGeometry(0.15, 6), mat({ color: 0x100808, em: 1, fog: 0.1 }), 0, 0, 0.04, 0, null, eye);
  // Boulders along the track.
  scatter(L, 12, [-7, 7, -5, -2.4], (x, z) => put(L, new THREE.DodecahedronGeometry(0.3 + rnd() * 0.6, 0).translate(0, 0.3, 0), mat({ map: T.stone, color: 0x8a8478 }), x, 0, z));
  // Cairns marking the goat track, each one smaller, up toward the horns.
  cairn(L, -2.8, -2.8, 1.0);
  cairn(L, -3.8, -4.4, 0.9);
  cairn(L, -4.4, -6.2, 0.8);
  const track = group(L, -1.4, 0, -1.8, 0, { name: "Goat track", say: [["Dwarf", "Steep, loose, and narrow. Dwarves were made for this. Short legs, low centre of gravity."]], stand: [-1.4, -1.0] });
  put(L, new THREE.DodecahedronGeometry(0.5, 0).translate(0, 0.4, 0), mat({ map: T.stone, color: 0x9a9488 }), 0, 0, 0, 0, null, track);
  L.update = (t) => eye.scale.setScalar(1 + Math.sin(t * 2) * 0.04);
});
