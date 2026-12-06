// 217-odds-and-ends.js: small things to look at, set into rooms that were a bit bare.
// Nothing here changes the story: each is just something to click on, with a line or two.
// Each room's own builder runs first; then ODDS[id] adds its bits. Spots were picked clear of the
// doors, the paths and where the company stands (mostly the back corners).
// To add one: put a line in ODDS with [x, z, maker, name, lines]. Makers are below.
{
  const wood = () => mat({ map: T.wood }), stone = () => mat({ map: T.stone, color: 0x80808a });
  const col = (c, em = 0) => mat({ color: c, em });
  const cyl = (rt, rb, h, n = 8) => { const g = new THREE.CylinderGeometry(rt, rb, h, n); g.translate(0, h / 2, 0); return g; };
  const MAKE = {
    broom: (L, g) => { put(L, boxG(0.04, 1.3, 0.04), wood(), 0, 0, 0, 0, null, g).rotation.z = 0.18;
      put(L, cyl(0.06, 0.16, 0.35, 6), col(0xb8963a), -0.12, 0, 0, 0, null, g); },
    bucket: (L, g) => { put(L, cyl(0.22, 0.17, 0.32), wood(), 0, 0, 0, 0, null, g);
      put(L, floorG(0.36, 0.36, 1, 1), col(0x3a4a5a, 0.2), 0, 0.3, 0, 0, null, g);
      put(L, boxG(0.1, 0.9, 0.04), wood(), 0.18, 0.1, 0, 0, null, g).rotation.z = -0.35; },
    mittens: (L, g) => { [[0xc03030, -0.15], [0x3050c0, 0.1], [0xe0d0a0, 0.0], [0x30a050, 0.2]].forEach(([c, x], i) =>
      put(L, boxG(0.22, 0.08, 0.16), col(c), x, i * 0.07, (i % 2) * 0.1 - 0.05, i * 0.7, null, g)); },
    spoons: (L, g) => { put(L, boxG(0.5, 0.06, 0.3), wood(), 0, 0, 0, 0, null, g);
      for (let i = 0; i < 7; i++) put(L, boxG(0.04, 0.02, 0.22), col(0xd8d8e0, 0.4), -0.18 + i * 0.06, 0.06 + (i % 3) * 0.02, 0, (i - 3) * 0.12, null, g); },
    barrow: (L, g) => { put(L, boxG(0.8, 0.3, 0.5), wood(), 0, 0.25, 0, 0, null, g);
      const wh = new THREE.CylinderGeometry(0.18, 0.18, 0.06, 10); wh.rotateX(Math.PI / 2);
      put(L, wh, col(0x3a2a1a), 0.45, 0.18, 0, 0, null, g);
      put(L, boxG(0.5, 0.04, 0.04), wood(), -0.6, 0.45, 0.18, 0, null, g); put(L, boxG(0.5, 0.04, 0.04), wood(), -0.6, 0.45, -0.18, 0, null, g);
      put(L, boxG(0.6, 0.16, 0.4), col(0x4a3a24), 0, 0.5, 0, 0, null, g); },
    crowPost: (L, g) => { put(L, boxG(0.12, 1.1, 0.12), wood(), 0, 0, 0, 0, null, g);
      put(L, boxG(0.16, 0.14, 0.26), col(0x141418), 0, 1.1, 0, 0, null, g); put(L, boxG(0.1, 0.1, 0.1), col(0x141418), 0, 1.22, 0.12, 0, null, g);
      put(L, boxG(0.03, 0.03, 0.06), col(0xd8b040), 0, 1.24, 0.2, 0, null, g); },
    sticks: (L, g) => { for (let i = 0; i < 5; i++) { const s = put(L, boxG(0.04, 1.1 + (i % 2) * 0.2, 0.04), wood(), -0.1 + i * 0.05, 0, 0, 0, null, g); s.rotation.z = -0.15 + i * 0.07; s.rotation.x = 0.1; } },
    pool: (L, g) => { put(L, floorG(0.8, 0.5, 1, 1), col(0x2a5a7a, 0.5), 0, 0.015, 0, 0, null, g);
      [[-0.45, 0], [0.42, 0.1], [0, -0.3], [0.1, 0.28]].forEach(([x, z]) => put(L, boxG(0.18, 0.1, 0.16), stone(), x, 0, z, 0, null, g)); },
    fossil: (L, g) => { put(L, boxG(0.6, 0.5, 0.2), stone(), 0, 0.1, 0, 0, null, g);
      for (let i = 0; i < 6; i++) put(L, boxG(0.06, 0.06, 0.02), col(0xe8dcc0, 0.3), Math.cos(i * 1.1) * i * 0.03, 0.35 + Math.sin(i * 1.1) * i * 0.03, 0.11, 0, null, g); },
    coop: (L, g) => { put(L, boxG(0.8, 0.6, 0.6), wood(), 0, 0, 0, 0, null, g); put(L, boxG(0.9, 0.06, 0.7), col(0x6a3a2a), 0, 0.6, 0, 0, null, g);
      put(L, planeG(0.22, 0.26), col(0x14100c), 0, 0.12, 0.31, 0, null, g); put(L, boxG(0.14, 0.18, 0.2), col(0xeee8d8), 0.25, 0, 0.45, 0, null, g);
      put(L, boxG(0.05, 0.05, 0.05), col(0xd03020), 0.25, 0.2, 0.52, 0, null, g); },
    cart: (L, g) => { put(L, boxG(1.1, 0.35, 0.7), wood(), 0, 0.3, 0, 0, null, g);
      const wh = new THREE.CylinderGeometry(0.28, 0.28, 0.06, 10); wh.rotateX(Math.PI / 2);
      put(L, wh, col(0x3a2a1a), -0.3, 0.28, 0.38, 0, null, g); const bad = put(L, wh, col(0x3a2a1a), 0.35, 0.12, -0.42, 0, null, g); bad.rotation.y = 1.2;
      put(L, boxG(0.9, 0.2, 0.5), col(0xc8a050), 0, 0.65, 0, 0, null, g); },
    frogStone: (L, g) => { put(L, boxG(0.5, 0.25, 0.4), stone(), 0, 0, 0, 0.3, null, g);
      put(L, boxG(0.18, 0.1, 0.16), col(0x4a9a3a, 0.2), 0, 0.25, 0, 0, null, g);
      [-0.05, 0.05].forEach((x) => put(L, boxG(0.04, 0.04, 0.04), col(0xe8e060, 0.6), x, 0.34, 0.06, 0, null, g)); },
    log: (L, g) => { const lg = new THREE.CylinderGeometry(0.2, 0.22, 1.4, 8); lg.rotateZ(Math.PI / 2);
      put(L, lg, wood(), 0, 0.2, 0, 0, null, g); put(L, boxG(1.0, 0.06, 0.3), col(0x4a7a32), 0.1, 0.38, 0, 0, null, g);
      [-0.3, 0.2].forEach((x) => { put(L, cyl(0.02, 0.02, 0.1, 5), col(0xe8e0d0), x, 0.4, 0.05, 0, null, g); put(L, cyl(0.08, 0.02, 0.05, 6), col(0xc04a2a), x, 0.5, 0.05, 0, null, g); }); },
    firewood: (L, g) => { const lg = new THREE.CylinderGeometry(0.09, 0.09, 0.9, 6); lg.rotateX(Math.PI / 2);
      [[-0.2, 0], [0, 0], [0.2, 0], [-0.1, 1], [0.1, 1], [0, 2]].forEach(([x, r]) => put(L, lg, wood(), x, 0.09 + r * 0.16, 0, 0, null, g));
      put(L, boxG(0.04, 0.5, 0.04), wood(), 0.45, 0, 0.1, 0, null, g).rotation.z = -0.4; put(L, boxG(0.14, 0.1, 0.04), col(0x8a8a90, 0.3), 0.55, 0.42, 0.1, 0, null, g); },
  };

  const ODDS = {
    castleStair: [
      [-1.4, -3.15, "broom", "Broom", [["", "A broom leans by the pantry door, worn down to a stub on one side."], ["Dwarf", "Somebody here only ever sweeps to the left."]]],
      [3.9, -3.0, "bucket", "Mop bucket", [["", "A bucket of grey water with a mop standing in it like a flag."], ["Dwarf", "That water's seen things."]]],
    ],
    keep: [
      [-2.2, -3.0, "mittens", "Pile of mittens", [["", "A nest of odd mittens, all different colours. Something small has been sleeping in it."], ["Dwarf", "Not a pair among them. Raccoons only steal the left one."]]],
      [2.8, -3.1, "spoons", "Tray of spoons", [["", "A tray of spoons, laid out in rows and polished till they shine."], ["Dwarf", "They've counted them. I can tell. There are fourteen, and they know it."]]],
    ],
    keepGate: [
      [-4.6, -2.4, "crowPost", "Crow on a post", [["", "A crow sits on a fence post, watching the arrow slits."], ["Dwarf", "You're keeping an eye on them too, eh?"], ["", "The crow doesn't answer. It's on duty."]]],
      [4.6, -1.4, "barrow", "Wheelbarrow", [["", "A wheelbarrow, piled with earth. Someone was digging, and stopped."], ["Dwarf", "Little hand prints all along the handles."]]],
    ],
    grottoMouth: [
      [-2.4, -4.4, "pool", "Drip pool", [["", "Water drips from the arch into a still little pool. Plink. Plink."], ["Dwarf", "It's kept time like that for a thousand years. Better than a drummer."]]],
      [2.8, -4.5, "sticks", "Walking sticks", [["", "A bundle of walking sticks leans on the rock, left by people who went in."], ["Dwarf", "They didn't need them coming back out. Or they didn't come back out."]]],
    ],
    grotto: [
      [2.6, 1.0, "pool", "Black puddle", [["", "A puddle so still it looks like a hole in the floor. The dwarf's face looks up out of it."], ["Dwarf", "Beard's looking well, at least."]]],
      [-3.2, -5.25, "fossil", "Shell in the stone", [["", "A curled shell, set in the rock like a brooch. This was all sea, once."], ["Dwarf", "Long before the souls came. Long before anyone."]]],
    ],
    village: [
      [-3.5, -2.0, "coop", "Hen house", [["", "A hen house. One hen stands outside it, glaring at the pies."], ["Dwarf", "She knows what's in them. Don't tell her."]]],
      [3.4, 1.6, "cart", "Cart with a broken wheel", [["", "A cart of straw with one wheel off and lying in the mud."], ["Dwarf", "Wants a new pin, that's all. Ten minutes' work. If I had ten minutes."]]],
    ],
    akalea: [
      [-1.75, -2.8, "frogStone", "Frog on a stone", [["", "A green frog sits on a mossy stone by the water."], ["Dwarf", "Evening."], ["", "The frog blinks, once, slowly. It seems to approve."]]],
      [4.0, -2.3, "log", "Mossy log", [["", "A fallen log, soft with moss, with two red-capped toadstools growing out of it."], ["Dwarf", "Not for eating. I've learned that much on this road."]]],
    ],
    hutWood: [
      [-4.4, -2.3, "firewood", "Stack of firewood", [["", "Firewood, stacked very neatly, with a little axe beside it."], ["Dwarf", "Split with the grain. Whoever lives here knows what they're about."]]],
    ],
  };

  for (const [id, list] of Object.entries(ODDS)) {
    const plain = LV[id];
    if (!plain) continue;
    LV[id] = () => {
      const L = plain();
      list.forEach(([x, z, kind, name, lines]) => {
        const g = group(L, x, 0, z, 0, { name, say: lines, stand: [x + (x < 0 ? 0.4 : -0.4), Math.max(L.walk[2], z + 0.8)] });
        MAKE[kind](L, g);
      });
      return L;
    };
  }
}
