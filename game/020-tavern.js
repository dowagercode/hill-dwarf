// 20-tavern.js: Chapter I, A Meeting of Heroes at Mossy Tavern.
// The dwarf meets the company. Their map to the Eye is grown over with moss: sharpen a knife, scrape it clean, hand it over.

ROOM_CHAPTER.tavern = 1;

LV.tavern = () => {
  const L = newLevel("tavern", "The Mossy Tavern");
  const RW = 10, RD = 7, R = [RW, RD];
  // A vaulted stone cellar, like an old Prague tavern: walls to 3m, then a low barrel vault overhead.
  const stoneM = mat({ map: T.cellarStone, rep: [RW / 1.4, 3 / 1.4] });
  put(L, floorG(RW, RD), mat({ map: T.mossFloor, rep: [RW, RD] }));
  put(L, planeG(RW, 3), stoneM, 0, 0, -RD / 2);
  put(L, planeG(RD, 3), mat({ map: T.cellarStone, rep: [RD / 1.4, 3 / 1.4] }), -RW / 2, 0, 0, Math.PI / 2);
  put(L, planeG(RD, 3), mat({ map: T.cellarStone, rep: [RD / 1.4, 3 / 1.4] }), RW / 2, 0, 0, -Math.PI / 2);
  const vault = new THREE.CylinderGeometry(RW / 2, RW / 2, RD, 14, 1, true, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).scale(1, 0.38, 1);
  put(L, vault, mat({ map: T.cellarStone, rep: [8, 5], side: THREE.DoubleSide }), 0, 3, 0);
  put(L, new THREE.CircleGeometry(RW / 2, 14, 0, Math.PI).scale(1, 0.38, 1), stoneM, 0, 3, -RD / 2 + 0.01);
  // Vault ribs.
  [-2.2, 0.6, 3.0].forEach((z) => put(L, new THREE.TorusGeometry(RW / 2 - 0.05, 0.1, 4, 14, Math.PI).scale(1, 0.38, 1), mat({ map: T.stone, color: 0x8a7a68 }), 0, 3, z));

  // Herbs, pots and lanterns hanging from the vault.
  const string = mat({ color: 0x2a2018 }), herbCols = [0x5a6a32, 0x7a6a3a, 0x4a5a2a, 0x8a5a3a];
  scatter(L, 16, [-3.8, 3.8, -2.8, 0.4], (x, z, i) => {
    const y = 3 + 1.9 * 0.38 * Math.sqrt(Math.max(0, 1 - (x / 5) ** 2)) - 0.1, len = 0.4 + rnd() * 0.5;
    put(L, boxG(0.015, len, 0.015), string, x, y - len, z);
    if (i % 3 === 2) put(L, new THREE.CylinderGeometry(0.12, 0.1, 0.14, 7), mat({ color: 0x8a5a2a }), x, y - len - 0.14, z);
    else put(L, new THREE.ConeGeometry(0.1, 0.35, 5).rotateX(Math.PI), mat({ color: herbCols[i % 4] }), x, y - len - 0.17, z);
  });
  const lamps = [[-2.6, 0.6], [0.8, -1.2], [3.2, -2]].map(([x, z]) => {
    put(L, boxG(0.015, 0.7, 0.015), string, x, 3.05, z);
    return put(L, boxG(0.16, 0.22, 0.16), mat({ color: 0xffc860, em: 1 }), x, 2.83, z);
  });

  // Moss creeping over the stones.
  scatter(L, 14, [-4.8, 4.8, -3.45, -3.44], (x, z) => put(L, planeG(0.3 + rnd() * 0.6, 0.2 + rnd() * 0.4), mat({ map: T.mossyMap }), x, rnd() * 2.6, z + 0.02));

  // The great hearth, with the old map above it.
  const hearth = group(L, -1.6, 0, -RD / 2 + 0.4, 0, {
    name: "Hearth",
    say: [["Dwarf", "A good fire. Peat and pine. Smells like home, almost."]],
    stand: [-1.6, -1.6],
  });
  put(L, boxG(2.4, 1.5, 0.7), mat({ map: T.stone, rep: [2.4, 1.5] }), 0, 0, 0, 0, null, hearth);
  put(L, boxG(1.4, 0.95, 0.72), mat({ color: 0x0a0806 }), 0, 0, 0.01, 0, null, hearth);
  put(L, boxG(2.7, 0.14, 0.85), mat({ map: T.wood, color: 0x5a4030 }), 0, 1.5, 0, 0, null, hearth);
  [-0.25, 0.25].forEach((x) => put(L, new THREE.CylinderGeometry(0.07, 0.07, 0.9, 5).rotateZ(Math.PI / 2).rotateY(x), mat({ color: 0x3a2414 }), 0, 0.08, 0.2, 0, null, hearth));
  const fire = put(L, new THREE.ConeGeometry(0.42, 0.75, 5), mat({ color: 0xff8a2a, em: 1 }), 0, 0.15, 0.2, 0, null, hearth);
  const fire2 = put(L, new THREE.ConeGeometry(0.22, 0.5, 5), mat({ color: 0xffd060, em: 1 }), 0.12, 0.15, 0.3, 0, null, hearth);

  const map = onWall(L, "back", R, T.mossyMap, 1.3, 0.85, -1.6, 1.8, {
    name: "Map above the hearth",
    show: () => !S.flags.got_map,
    say: () => {
      if (S.flags.mapClean) return [["", "The map shows a road up into the mountains, to a red eye drawn in ink."], ...take("map")];
      if (!S.flags.metHeroes) return [["Dwarf", "A lump of moss in a frame. Odd thing to hang on a wall."]];
      return [["Dwarf", "The moss has grown right into the paper. My fingers just tear it."], flag("triedMap")];
    },
    use: {
      oldKnife: () => [["Dwarf", "Too rusty. It just smears the moss around."], flag("triedMap")],
      whetstone: () => [["Dwarf", "Rubbing it with a stone won't do. I need a blade."]],
      // The dagger is kept: it has other uses on the road (210-dagger-uses.js).
      sharpKnife: () => S.flags.mapClean ? [["Dwarf", "It's clean. Any more and I'll shave the mountains off."]]
        : [["", "The dwarf shaves the moss away, strip by strip, as gently as a barber."],
        () => { S.flags.mapClean = true; save(); },
        ["Dwarf", "There. Roads, rivers, and... an eye, at the top of the mountain."],
        ["", "He wipes the blade on his sleeve and slides it into his belt. A good edge is worth keeping."]],
    },
    stand: [-1.6, -1.5],
  }, 0x2a2018);

  // The bar, with Old Moss behind it and a whetstone on top.
  const bar = group(L, 3.2, 0, -2.2, 0, { name: "Bar", say: [["Dwarf", "Sticky. Every tavern bar is sticky. It's a law."]], stand: [3.0, -1.0] });
  put(L, boxG(2.6, 1.05, 0.7), mat({ map: T.wood, color: 0x8a6a4a, rep: [3, 1] }), 0, 0, 0, 0, null, bar);
  [[-0.8, 0x6a4a2a], [-0.2, 0x5a3a1a]].forEach(([x, c]) => put(L, new THREE.CylinderGeometry(0.33, 0.33, 0.6, 8).rotateZ(Math.PI / 2), mat({ map: T.wood, color: c }), x + 3.2, 0.33, -3.1));

  const keeper = addChar(L, "keeper", 1.5, -2.3, 1.15, {
    name: "Old Moss",
    say: () => S.flags.tavernBullseye ? [["Old Moss", "Your tab's a silver lighter. Don't let it go to your head."]]
      : S.flags.back_tavern ? [["Old Moss", "Back already? Throw a few darts. Hit the middle and I'll knock a silver off your tab."]]
      : S.flags.ch1done ? [["Old Moss", "Off you go, then. Bring back stories. And pay your tab."]]
      : !S.flags.metHeroes ? [["Old Moss", "Wet one, eh? The ones who sent for you are at the corner table."]]
      : [["Old Moss", "Need something?"],
        { choices: [
          ["Something sharp?", () => [["Old Moss", "I don't hand out knives to dwarves. Bad for the furniture."],
            ["Old Moss", "Though somebody left one stuck in the far table after a wager."]]],
          ["Why is it all mossy?", () => [["Old Moss", "Built it on a bog. Moss grows on everything. On me, too, if I sit still."]]],
          ["Nothing.", () => [["Old Moss", "Good. Nothing is free."]]],
        ] }],
    stand: [1.5, -1.3],
  });
  keeper.face = -1;

  const stone = group(L, 2.5, 1.05, -2.1, 0, {
    name: "Whetstone", show: () => !S.flags.got_whetstone,
    say: () => [["Old Moss", "That's the sharpening stone. Take it, if it gets you out of my hair."], ...take("whetstone")],
    stand: [2.5, -1.2],
  });
  // A pale stone that catches the firelight, big enough to see on a phone, with a see-through block around it
  // so a finger doesn't have to land exactly on it.
  put(L, boxG(0.46, 0.11, 0.2), mat({ color: 0xb4b4c2, em: 0.3 }), 0, 0, 0, 0.3, null, stone);
  put(L, boxG(0.34, 0.02, 0.1), mat({ color: 0xe6e6f0, em: 0.5 }), 0, 0.11, 0, 0.3, null, stone);
  put(L, boxG(0.8, 0.4, 0.45), mat({ color: 0x000000, alpha: 0 }), 0, 0, 0, 0, null, stone);

  // The heroes' table.
  const table = group(L, -2.6, 0, 0.6, 0, { name: "Corner table", say: [["Dwarf", "A table with three chairs. One of them is meant for me."]], stand: [-1.6, 1.4] });
  put(L, boxG(2.8, 0.08, 0.9), mat({ map: T.wood }), 0, 0.72, 0, 0, null, table);
  put(L, boxG(2.8, 0.01, 0.4), mat({ color: 0xe8e0c8 }), 0, 0.8, 0, 0, null, table);
  [[-1.3, -0.38], [1.3, -0.38], [-1.3, 0.38], [1.3, 0.38]].forEach(([x, z]) => put(L, boxG(0.1, 0.72, 0.1), mat({ color: 0x4a3420 }), x, 0, z, 0, null, table));
  [-0.9, 0, 0.9].forEach((x) => {
    put(L, new THREE.CylinderGeometry(0.05, 0.05, 0.2, 6), mat({ color: 0xe8e0c0 }), x, 0.81, 0, 0, null, table);
    put(L, new THREE.ConeGeometry(0.03, 0.07, 4), mat({ color: 0xffd060, em: 1 }), x, 1.04, 0, 0, null, table);
  });
  [[-0.5, 0.25], [0.45, -0.25], [1.1, 0.25]].forEach(([x, z]) => put(L, new THREE.CylinderGeometry(0.15, 0.15, 0.02, 8), mat({ color: 0xc8c0b0 }), x, 0.81, z, 0, null, table));
  [[-1.1, -0.2], [0.3, 0.28]].forEach(([x, z]) => put(L, new THREE.CylinderGeometry(0.06, 0.05, 0.16, 6), mat({ color: 0x6a6a72 }), x, 0.81, z, 0, null, table));
  // Benches either side.
  [-0.75, 0.75].forEach((z) => put(L, boxG(2.6, 0.42, 0.3), mat({ map: T.wood, color: 0x6a4a30 }), 0, 0, z, 0, null, table));

  const knight = addChar(L, "knight", -3.5, 0.3, 1.2, {
    name: "Sir Wendeline",
    say: () => S.flags.ch1done ? [["Sir Wendeline", "Whenever you are ready, friend."]]
      : S.flags.metHeroes ? [["Sir Wendeline", "Without that map we'd be wandering the hills till winter."]]
      : [["Sir Wendeline", "You came! A dwarf from under the hills. Sit, sit."],
        ["Orrin", "We sent for you because something has opened its eye on the mountain."],
        ["Sir Wendeline", "There's an old map of the way up. It hangs over the hearth. But look at it."],
        ["Orrin", "Moss. Everything in this place grows moss. Clean it off, and we'll set out tonight."],
        flag("metHeroes"),
        { choices: [
          ["I'll clean it.", () => [["Dwarf", "Dwarves are good with old things. I'll see to it."]]],
          ["What eye?", () => [["Orrin", "A red one. It doesn't blink. That's all we know."], ["Dwarf", "Lovely."]]],
        ] }],
    use: {
      map: () => [["Sir Wendeline", "The road to the Eye! You found it under all that moss."],
        () => { remove("map"); S.flags.ch1done = true; save(); renderExits(); },
        ["Orrin", "Then the company is complete: a knight, a wizard, and a dwarf. Everything I need."],
        ["Sir Wendeline", "We leave tonight. Through the glass columns, where the old road begins."]],
    },
    stand: [-2.4, 1.5],
  });
  const wizard = addChar(L, "wizard", -1.7, 0.1, 1.25, {
    name: "Orrin",
    say: () => S.flags.ch1done ? [["Orrin", "The columns ring when the wind goes through them. You'll see."]]
      : [["Orrin", "Hm? Oh, I don't scrape. Wizards never scrape."]],
    stand: [-1.4, 1.5],
  });
  wizard.face = -1;

  // An empty table with a dagger stuck in it.
  const t2 = group(L, 1.4, 0, 1.6, 0, { name: "Far table", say: [["Dwarf", "Nobody sits here. It's wobbly."]], stand: [1.4, 2.4] });
  put(L, new THREE.CylinderGeometry(0.55, 0.55, 0.07, 8), mat({ map: T.wood }), 0, 0.7, 0, 0, null, t2);
  put(L, boxG(0.1, 0.7, 0.1), mat({ color: 0x4a3420 }), 0, 0, 0, 0, null, t2);
  const knife = group(L, 1.5, 0.74, 1.6, 0.4, {
    name: "Dagger stuck in the table", show: () => !S.flags.got_oldKnife,
    say: () => [["", "It takes a good tug. The blade comes free, brown with rust."], ...take("oldKnife")],
    stand: [1.4, 2.4],
  });
  // A rusty dagger stabbed point-down, leaning a little: tapered flat blade, crossguard, wooden grip, pommel.
  const kt = new THREE.Group(); kt.rotation.set(0.1, -0.5, -0.2); kt.scale.setScalar(1.4); knife.add(kt);
  const bs = new THREE.Shape(); bs.moveTo(0, -0.03); bs.lineTo(0.05, 0.1); bs.lineTo(0.05, 0.3); bs.lineTo(-0.05, 0.3); bs.lineTo(-0.05, 0.1); bs.closePath();
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.02, bevelEnabled: false }); bg.translate(0, 0, -0.01);
  put(L, bg, mat({ color: 0xc0a890 }), 0, 0, 0, 0, null, kt);                      // dull metal blade
  put(L, boxG(0.018, 0.2, 0.024), mat({ color: 0xe8e0d0 }), -0.02, 0.1, 0, 0, null, kt);   // bright edge
  put(L, boxG(0.03, 0.12, 0.024), mat({ color: 0xa8582a }), 0.02, 0.17, 0, 0, null, kt);   // rust patch
  put(L, boxG(0.17, 0.04, 0.06), mat({ color: 0x8a7258 }), 0, 0.3, 0, 0, null, kt);        // crossguard
  put(L, boxG(0.06, 0.16, 0.055), mat({ color: 0x4a2c14 }), 0, 0.34, 0, 0, null, kt);      // grip
  put(L, boxG(0.07, 0.02, 0.07), mat({ color: 0x6a5a48 }), 0, 0.37, 0, 0, null, kt);       // rivets
  put(L, boxG(0.085, 0.045, 0.07), mat({ color: 0x6a5a48 }), 0, 0.5, 0, 0, null, kt);      // pommel

  // ---- coming back, after the company has set out ----
  // Old Moss has hung a dartboard where the map was, and a sign on the heroes' table.
  // Darts are a bonus: hit the bullseye and he knocks a silver off the dwarf's tab.
  const f = S.flags, back = () => f.back_tavern;
  const boardTex = C(32, 32, (x) => {
    [["#1a1410", 16], ["#d8c8a0", 14], ["#2a2018", 11], ["#c8382a", 8], ["#d8c8a0", 5], ["#2a7a3a", 3], ["#c8382a", 1.5]].forEach(([c, r]) => {
      x.fillStyle = c; x.beginPath(); x.arc(16, 16, r, 0, Math.PI * 2); x.fill();
    });
  });
  onWall(L, "back", R, boardTex, 0.7, 0.7, -1.6, 1.9, {
    name: "Dartboard", show: back,
    say: () => {
      f.dartRound = (f.dartRound || 0) + 1; save();
      if (f.tavernBullseye) return [["", "The dwarf throws for fun. Board, board, and one in the wall, for old times' sake."]];
      if (f.dartRound === 1) return [["", "The dwarf throws three darts. One hits the wall. One hits the floor. One hits a hanging pot, which rings."],
        ["Old Moss", "That's not the board. That's never been the board."]];
      if (f.dartRound === 2) return [["", "Three more. One in the edge of the board. One in the herbs. One, somehow, in the ceiling."],
        ["Dwarf", "The ceiling is closer than it looks."]];
      if (f.dartRound === 3) return [["", "The dwarf squints, breathes out, and throws. Thunk. Thunk. Thunk. All three in the board."],
        ["Old Moss", "Not bad. Not the middle, though."]];
      return [["", "The dwarf throws. The last dart lands dead in the middle, right in the bullseye."],
        flag("tavernBullseye"),
        ["Old Moss", "Well, I'll be. Fine. A silver off your tab."],
        ["Dwarf", "Put it toward the next round."],
        ["Sir Wendeline", "Remind me never to stand near a dartboard with you."]];
    },
    stand: [-1.6, -1.5],
  }, 0x2a2018);
  // The darts that stuck: none after the first round, one after the second, three after that.
  const dartM = mat({ color: 0xc8a040 }), flightM = mat({ color: 0xe8e0c8 });
  const darts = [[-0.18, 0.12], [0.2, -0.15], [0, 0]].map(([dx, dy]) => {
    const g = new THREE.Group(); g.position.set(-1.6 + dx, 2.25 + dy, -RD / 2 + 0.17); L.scene.add(g);
    put(L, boxG(0.02, 0.02, 0.18), dartM, 0, 0, 0, 0, null, g);
    put(L, boxG(0.07, 0.07, 0.01), flightM, 0, -0.035, 0.09, 0, null, g);
    return g;
  });
  const heroSign = put(L, planeG(0.9, 0.2), mat({ map: signTex("HEROES' TABLE") }), -2.6, 0.82, 0.25);

  // Doors: where the dwarf came in, and the road out (once the company is ready).
  onWall(L, "left", R, doorTex("#2a2018", "#5a4430"), 1.1, 2.0, -1.4, 0, {
    name: "Tavern door",
    say: () => S.flags.ch1done ? [["Sir Wendeline", "Not that way. The road out is the back door."]] : [["Dwarf", "Back out into the rain? Not yet."]],
    stand: [-4.2, -1.2],
  });
  // (The way out is on the back wall, between the hearth and the bar: the side walls near the front are outside the picture.)
  const roadDoor = onWall(L, "back", R, doorTex("#2a2018", "#8a6a48"), 1.1, 2.0, 0.75, 0, {
    name: "Road to the glass columns",
    show: () => S.flags.ch1done,
    go: "glassHall",
    stand: [0.75, -1.45],
  });
  put(L, planeG(0.8, 0.2), mat({ map: signTex("THE ROAD"), em: 0.5 }), 0, 2.08, 0.07, 0, null, roadDoor);

  // Solid furniture: the dwarf walks around it. (The benches are left walk-through: that's where everyone sits.)
  solid(L, -1.6, -RD / 2 + 0.4, 2.7, 0.85);   // hearth
  solid(L, 3.2, -2.2, 2.6, 0.7);              // bar
  solid(L, -2.6, 0.6, 2.8, 0.9);              // heroes' table
  solidCircle(L, 1.4, 1.6, 0.55);             // far table

  L.walk = [-3.8, 4.3, -1.6, 2.9];   // right up to the bottom of the picture
  L.start = [-2.2, 2.0];
  L.entries = { glassHall: [0.75, -1.2], stormWood: [-3.6, -1.2] };   // stormWood: in at the tavern door
  L.light = { amb: 0x4a4038, dir: [0.3, -1, -0.4], dirCol: 0x403020,
    pts: [[[-1.6, 0.9, -2.5], 0xff8a3a, 7.5], [[-2.6, 1.6, 0.6], 0xffc070, 4.5], [[3.0, 2.4, -1.8], 0xffb060, 5]] };
  L.fog = [0x100c08, 9, 20]; L.bg = 0x100c08;
  cam(L, [0, 2.9, 6.6], [0, 1.0, -0.9], 52);

  // The fire follows the song: taller when it's louder, and it flares on the big hits.
  let flare = 0;
  L.onHit = () => { flare = 1; };
  L.update = (t, dt) => {
    flare = Math.max(0, flare - dt * 2.5);
    const grow = 0.75 + SONG.energy * 0.5 + flare * 0.45;
    fire.scale.set(1 + Math.sin(t * 11) * 0.08 + flare * 0.2, (1 + Math.sin(t * 7.3) * 0.15) * grow, 1);
    fire2.scale.set(1, (1 + Math.sin(t * 13.1) * 0.25) * grow, 1);
    lamps.forEach((m, i) => m.material.uniforms.uEm.value = 0.85 + Math.sin(t * 5 + i * 2) * 0.15);
    const r = f.dartRound || 0, stuck = !back() ? 0 : f.tavernBullseye ? 3 : r >= 3 ? 3 : r === 2 ? 1 : 0;
    darts.forEach((g, i) => (g.visible = i < stuck));
    darts[2].position.x = -1.6 + (f.tavernBullseye ? 0 : 0.05);   // the bullseye dart, dead centre
    heroSign.visible = !!back();
    map.children[map.children.length - 1].material.uniforms.map.value = S.flags.mapClean ? T.cleanMap : T.mossyMap;
  };

  L.onEnter = [["", "The Mossy Tavern: a stone cellar under the hill, all candlelight and hanging herbs. Moss on the vaults, moss on the stools, moss in the ale."],
    ["Dwarf", "Whoever sent that letter had better be buying."]];
  return L;
};

solvedRoom("tavern", () => S.flags.ch1done,
  [["", "Old Moss has been busy while the company was away. Where the map hung, there's a dartboard now."],
    ["Old Moss", "The wall looked lonely. Hit the middle and I'll knock a silver off your tab."],
    ["Dwarf", "And someone's put a sign on our table."]],
  [["Dwarf", "Still smells of wet moss and old ale."]]);
checkpoint("Ch 1: back after setting out", "tavern", { back_tavern: 1 }, []);
