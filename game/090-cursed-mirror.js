// 090-cursed-mirror.js: Chapter VIII, The Princess Found a Cursed Mirror.
// The beetle army got to the castle first. The dwarf goes in to warn everyone and light the balefire
// (he won't reach it this chapter), and finds the princess has been pulled into a cursed mirror.
// Three rooms: under the castle walls, the servants' passage, and a storeroom up the back stair.
// The puzzle:
//   1. The gate is smashed and beetle sentries stand in it.
//   2. A coal hatch low in the wall is small enough for a dwarf, but its latch is rusted shut.
//      Knocking it with the tuning mallet is far too loud: a sentry comes to look.
//      Muffle it with a sheet off the washing line (drape it over the latch, or wrap the mallet),
//      knock again, and the hatch opens without a sound. The dwarf slides down alone.
//   3. Inside, beetle patrols click past. He lifts the bar on the side door and lets the others in.
//   4. Three doors: servants hiding in the pantry (warn them; they say the princess fled up the back
//      stair), a broom cupboard, and the back stair, where a girl cries out and something hums.
//   5. Cutscene: a little earlier, the princess hides in the storeroom, pulls a dust sheet off a
//      mirror, and the glass turns into a wild, swirling portal that sucks her in. The company bursts
//      in on a phrase of the song (SONG_MAPS[8]), with a fallback delay if the song isn't playing.
//   6. The rescue: reaching in, the swirl spins the dwarf round; tap the crystal spikes with the
//      tuning mallet and it slows to the music. Still too strong: tie on the rope from a crate and
//      give the end to Wendeline. Reach in, grab her hand, pull. Horns on the walls: Chapter IX.
// Coming back: a sentry dozing by the gate; the passage torches gone strange colours; the portal
// still turning, with things to poke and wave at.

Object.assign(ITEMS, {
  sheet: ["🧺", "Damp sheet"],
  rope: ["🪢", "Coil of rope"],
});
Object.assign(COMBOS, {
  "mallet+sheet": () => {
    remove("sheet"); S.flags.malletWrapped = true; save();
    return [["", "The dwarf wraps the sheet round and round the head of the mallet, and ties it off."],
      ["Dwarf", "Now it'll go thup, not clang. I hope."]];
  },
});

// Chapter VII's road leads to "princessRoom". In this chapter the castle starts outside its walls, so
// send that path here instead. (Kept in this file so Chapter VII's file stays untouched.)
{
  const plainRoad = LV.beetleRoad;
  if (plainRoad) LV.beetleRoad = () => {
    const L = plainRoad();
    L.hots.forEach((o) => { if (o.userData.hot.go === "princessRoom") o.userData.hot.go = "castleWalls"; });
    if (L.entries.princessRoom) L.entries.castleWalls = L.entries.princessRoom;
    return L;
  };
}

// A beetle-shelled soldier, as on the old road (that room makes its own; this one works without it).
function castleBeetleSprite() {
  if (SPR.castleBeetle) return;
  pixelSprite("castleBeetle", [
    "..a......a....",
    "...a....a.....",
    "....bbbbb.....",
    "...bbbbbbb....",
    "..bbhbbbhbb...",
    "..bbbbbbbbb.s.",
    ".lbbbbbbbbbls.",
    "..bbbbbbbbb.s.",
    ".lbbbbbbbbbls.",
    "..bbbbbbbbb.s.",
    "...bbbbbbb..s.",
    "...l.l.l.l....",
  ], { a: "#101418", b: "#1a1e26", h: "#c84a2a", l: "#0a0a0a", s: "#6a6a62" });
}

// ---------- 1. Under the castle walls ----------

function wallsHint() {
  const f = S.flags;
  if (f.back_castleWalls) return [["Orrin", "Look at that one. Asleep on its feet. Some sentry."]];
  if (f.hatchOpen) return [["Orrin", "Down you go, dwarf. Then find a door and let us in."]];
  if (f.hatchMuffled || f.malletWrapped) return [["Orrin", "Now. Gently."]];
  if (f.triedClang) return [["Orrin", "Something to soften the blow, dwarf. Something big and soft."],
    ["Orrin", "Someone's left their washing out."]];
  if (f.sawHatch) return [["Orrin", "That latch wants a good knock. But mind the sentries. They're not deaf."]];
  if (f.triedGate) return [["Orrin", "Every castle has a back way in. Coal, kitchens, laundry. Look along the wall."]];
  return [["Orrin", "Through the gate? Past those two? I wouldn't."]];
}

chapterRoom("castleWalls", {
  ch: 8, name: "Under the Castle Walls", outdoor: true, w: 12, d: 8,
  floor: "grass", floorColor: 0x50604a,
  back: ["beetleRoad", "old road"],
  light: { amb: 0x404a5e, dir: [0.4, -0.8, -0.5], dirCol: 0x5a6a9a, pts: [[[-2.2, 2.4, -2.8], 0xffa050, 5], [[4.4, 2.2, -2.8], 0xff9040, 4]] },
  fog: [0x101420, 8, 26],
  onEnter: [["", "Night. The castle looms over the road, black against the stars."],
    ["", "The great gate hangs off its hinges. The beetle army is already inside. Two sentries stand in the gap."],
    ["Dwarf", "We're too late to stop them. But not too late to warn everyone."],
    ["Dwarf", "We light the balefire. Then the whole valley will know."],
    ["Sir Wendeline", "The beacon's up in the belltower. Right through the middle of the castle."],
    ["Orrin", "Then we don't go through the middle. We go round. Quietly."]],
}, (L) => {
  const f = S.flags;
  const V2 = (x, z) => new THREE.Vector2(x, z);
  castleBeetleSprite();
  const WALL_Z = -3.4;
  const stoneM = mat({ map: T.stone, color: 0x7a7a90, rep: [16, 2.5] });

  // ---- the wall, battlements, a tower ----
  put(L, boxG(34, 4.4, 1.0), stoneM, 0, 0, WALL_Z - 0.5);
  for (let x = -16; x <= 16; x += 1.1) put(L, boxG(0.6, 0.5, 1.0), stoneM, x, 4.4, WALL_Z - 0.5);
  put(L, boxG(2.6, 6.4, 2.4), stoneM, -6.2, 0, WALL_Z - 1.4);
  [[-6.6, 4.2], [-5.8, 4.8], [0.8, 3.3], [3.0, 3.1]].forEach(([x, y]) =>
    put(L, boxG(0.22, 0.34, 0.05), mat({ color: 0xffb860, em: 1 }), x, y, WALL_Z + 0.02));

  // ---- the smashed gate, and its beetle sentries ----
  const GATE = -2.2;
  put(L, boxG(2.0, 3.0, 0.1), mat({ map: T.stone, color: 0x9a9aaa, rep: [2, 3] }), GATE, 0, WALL_Z + 0.02);
  put(L, planeG(1.6, 2.6), mat({ color: 0x0a0a0e }), GATE, 0, WALL_Z + 0.08);
  put(L, boxG(0.8, 2.4, 0.1).rotateZ(0.5), mat({ map: T.wood, color: 0x5a4030 }), GATE - 0.9, 0.2, WALL_Z + 0.4);   // a broken gate leaf
  put(L, boxG(0.8, 0.08, 1.6), mat({ map: T.wood, color: 0x5a4030 }), GATE + 0.6, 0, WALL_Z + 0.9, 0.3);
  const torch = (x) => { put(L, boxG(0.08, 0.5, 0.08), mat({ color: 0x3a2a1a }), x, 1.9, WALL_Z + 0.15); return put(L, boxG(0.16, 0.2, 0.16), mat({ color: 0xffa040, em: 1 }), x, 2.4, WALL_Z + 0.15); };
  const flames = [torch(GATE - 1.25), torch(GATE + 1.25), torch(4.4 + 0.75)];
  put(L, boxG(1.6, 0.04, 2.2), mat({ map: T.stone, color: 0x6a6a70, rep: [2, 3] }), GATE, 0, WALL_Z + 1.1);   // flagstones before the gate

  const POSTS = [[GATE - 0.55, -2.55], [GATE + 0.55, -2.55]];
  let jump = 0;
  const sentries = POSTS.map((p, i) => {
    const c = addChar(L, "castleBeetle", ...p, 1.45, {
      name: "Beetle sentry", stand: [GATE + 0.4, -1.5],
      say: () => f.back_castleWalls ? sleepySentry() : gateLines(),
    }, "Beetle");
    c.speed = 1.4; c.face = i ? -1 : 1;
    return c;
  });
  // Coming back, only one is left at the gate, and it's dozing.
  sentries[0].show = () => !f.back_castleWalls;
  sentries[0].body.userData.hot.show = () => !f.back_castleWalls;
  const snore = put(L, planeG(0.6, 0.2), mat({ map: snoreTex(), em: 1, alpha: 0.9 }), POSTS[1][0] + 0.3, 1.75, POSTS[1][1]);
  function gateLines() {
    if (!f.triedGate) return [["", "The dwarf walks up to the gate as if he owns it."],
      ["Beetle", "Click."], ["", "Two claws cross in front of him. A third sweeps him back down the path."],
      ["Dwarf", "Not that way, then."], flag("triedGate")];
    return [["Beetle", "Click. Click."], ["Dwarf", "Yes, yes. I'm going."]];
  }
  function sleepySentry() {
    return [["", "One sentry is left at the gate. Its head has drooped. Its claws twitch. Even beetles sleep."],
      { choices: [
        ["Shout BOO", () => [["Dwarf", "BOO!"], () => { jump = 1; },
          ["Beetle", "CLICK?!"], ["", "It spins round twice, claws up. Then it sags, and settles, and its head droops again."],
          ["Sir Wendeline", "That was unkind. Funny. But unkind."], flag("booedSentry")]],
        ["Let it sleep", () => [["Dwarf", "Sleep well. Some sentry you are."]]],
      ] }];
  }
  put(L, boxG(2.0, 0.06, 1.0), mat({ color: 0x000000, alpha: 0.001 }), GATE, 1.2, WALL_Z + 0.3, 0, {
    name: "Smashed gate", stand: [GATE + 0.4, -1.5],
    say: () => f.back_castleWalls ? [["Dwarf", "We don't need the gate now."]] : gateLines(),
  });

  // ---- barrels, and the coal hatch low in the wall ----
  const HATCH = 1.6;
  [[0.5, -2.75], [0.95, -2.55], [0.7, -2.15]].forEach(([x, z]) => {
    put(L, new THREE.CylinderGeometry(0.28, 0.28, 0.7, 8).translate(0, 0.35, 0), mat({ map: T.wood, color: 0x8a6a4a }), x, 0, z);
  });
  const hatch = group(L, HATCH, 0, WALL_Z + 0.05, 0, {
    name: "Coal hatch", stand: [HATCH, -1.9],
    show: () => !f.hatchOpen,
    say: () => [["", "A coal hatch, low down in the wall. The coal goes down a chute into the cellars."],
      ["Dwarf", "Too small for Wendeline in all that armour. Too small for Orrin's hat."], ["Dwarf", "Just right for a dwarf."],
      ["", "But the latch has rusted solid. It would take a good hard knock."], flag("sawHatch")],
    use: { mallet: hatchKnock, sheet: () => [() => { remove("sheet"); f.hatchMuffled = true; save(); },
      ["", "The dwarf folds the damp sheet and drapes it thick over the latch."], ["Dwarf", "There. Like hitting a pillow."]] },
  });
  put(L, boxG(1.0, 0.7, 0.08), mat({ color: 0x2a2420 }), 0, 0.05, 0, 0, null, hatch);
  const lid = put(L, boxG(0.86, 0.58, 0.06), mat({ map: T.wood, color: 0x6a5038 }), 0, 0.11, 0.06, 0, null, hatch);
  const latch = put(L, boxG(0.16, 0.12, 0.06), mat({ color: 0x8a4a2a }), 0, 0.42, 0.12, 0, null, hatch);
  const drape = put(L, boxG(0.42, 0.28, 0.1), mat({ color: 0xe8e8e0 }), 0, 0.33, 0.14, 0, null, hatch);
  // Open: a dark hole, the lid propped up.
  const hole = group(L, HATCH, 0, WALL_Z + 0.06, 0, {
    name: "Coal chute", go: "castleStair", stand: [HATCH, -1.9],
    show: () => !!f.hatchOpen,
  });
  put(L, planeG(0.86, 0.58), mat({ color: 0x050505 }), 0, 0.11, 0.02, 0, null, hole);
  put(L, boxG(0.86, 0.06, 0.58), mat({ map: T.wood, color: 0x6a5038 }), 0, 0.72, 0.3, 0, null, hole);

  function hatchKnock() {
    const s = sentries[1];
    if (f.hatchMuffled || f.malletWrapped) return [
      ["", "Thup. Thup. Thup. Through the sheet, the mallet makes no more noise than a cat's paw."],
      ["", "The rust gives. The latch drops, and the hatch swings open onto a black chute."],
      () => { f.hatchOpen = true; f.malletWrapped = false; f.hatchMuffled = false; save(); renderExits(); },
      ["Beetle", "...Click?"], ["", "A sentry turns its head. Nothing to see. It turns back to the road."],
      ["Dwarf", "I'll go down alone. Then I'll find a door and let you in."],
      ["Sir Wendeline", "Be careful. And be quick."]];
    return [["", "CLANG! CLANG! The mallet rings off the iron latch like a bell."],
      () => { s.target = V2(HATCH - 0.9, -2.0); L.player.target = V2(0.3, -1.7); },
      ["Beetle", "Click? Click?"],
      ["", "The dwarf dives behind the barrels. A sentry clicks over and peers into the dark, its claw raised."],
      ["", "It waits. It listens. Then it clicks back to its post."],
      () => { s.target = V2(...POSTS[1]); f.triedClang = true; save(); },
      ["", "The latch hasn't moved."],
      ["Dwarf", "Too loud. Much too loud."]];
  }

  // ---- the washing line ----
  const LINE = [4.0, 1.0];
  [-1.1, 1.1].forEach((dx) => put(L, boxG(0.08, 1.9, 0.08), mat({ map: T.wood }), LINE[0] + dx, 0, LINE[1]));
  put(L, boxG(2.2, 0.02, 0.02), mat({ color: 0xc8c0a8 }), LINE[0], 1.85, LINE[1]);
  const sheetM = mat({ color: 0xe0e0d8, side: THREE.DoubleSide });
  const sheets = [-0.7, 0, 0.7].map((dx) => put(L, planeG(0.62, 0.95), sheetM, LINE[0] + dx, 0.9, LINE[1]));
  put(L, boxG(2.2, 1.1, 0.2), mat({ color: 0x000000, alpha: 0.001 }), LINE[0], 0.8, LINE[1], 0, {
    name: "Washing line", stand: [LINE[0] - 0.4, 1.8],
    say: () => (f.got_sheet || f.hatchOpen) ? [["Dwarf", "One sheet short. Somebody's going to get the blame for that."]]
      : [["", "Bedsheets, hung out to dry and forgotten when the beetles came. Damp, heavy, and very quiet."], ...take("sheet")],
  });

  // ---- the little side door ----
  const POSTERN = 4.4;
  put(L, boxG(1.1, 2.0, 0.1), mat({ map: T.stone, color: 0x9a9aaa }), POSTERN, 0, WALL_Z + 0.02);
  put(L, planeG(0.9, 1.8), mat({ map: doorTex("#16120e", "#4a3a28") }), POSTERN, 0, WALL_Z + 0.09, 0, {
    name: "Side door", stand: [POSTERN, -1.9], show: () => !f.posternOpen,
    say: [["", "A little side door for servants. Barred on the inside."], ["Dwarf", "Someone would have to open it from in there."]],
  });
  put(L, planeG(0.9, 1.8), mat({ color: 0x1a1008 }), POSTERN, 0, WALL_Z + 0.09, 0, {
    name: "Door to the passage", go: "castleStair", stand: [POSTERN, -1.9], show: () => !!f.posternOpen,
  });
  L.entries.castleStair = [POSTERN, -1.7];

  // ---- the company ----
  company(L, {
    w: [-4.2, 0.6], o: [-3.4, 1.8],
    wSay: () => f.back_castleWalls ? [["Sir Wendeline", "Out here again. I liked it better inside. Fewer claws."]]
      : f.hatchOpen ? [["Sir Wendeline", "We'll wait by the side door. Don't get lost down there."]]
      : [["Sir Wendeline", "I'm no good at sneaking. I clank."]],
    oSay: wallsHint,
  });

  L.update = (t, dt) => {
    flames.forEach((m, i) => m.scale.set(1, 0.8 + 0.3 * Math.abs(Math.sin(t * 9 + i * 2)), 1));
    lid.visible = latch.visible = !f.hatchOpen;
    drape.visible = !!f.hatchMuffled && !f.hatchOpen;
    sheets[2].visible = !f.got_sheet;
    snore.visible = !!f.back_castleWalls && jump <= 0;
    snore.position.y = 1.75 + 0.05 * Math.sin(t * 2);
    jump = Math.max(0, jump - dt * 0.5);
    const s = sentries[1];
    if (jump > 0.6) { s.yOff = 0.15 * Math.abs(Math.sin(t * 20)); s.face = Math.sin(t * 25) > 0 ? 1 : -1; }
    else s.yOff = f.back_castleWalls ? -0.04 : 0;
  };
});
sceneGoal("castleWalls", () => {
  const f = S.flags;
  if (f.posternOpen || f.back_castleWalls) return "Go in by the side door.";
  if (f.hatchOpen) return "Climb down the coal chute.";
  if (f.hatchMuffled || f.malletWrapped) return "Knock the latch open. Quietly, this time.";
  if (f.triedClang) return "Find a way to knock the latch without making a noise.";
  if (f.sawHatch) return "Open the coal hatch.";
  return "Get into the castle without the beetles seeing.";
});
solvedRoom("castleWalls", () => S.flags.hatchOpen,
  [["", "Later now. The torches have burned low. Only one sentry is left at the gate, and it's nodding off."]],
  [["Dwarf", "Still dozing. Some sentry."]]);

// ---------- 2. The servants' passage ----------

function stairHint() {
  const f = S.flags;
  if (f.portalOpen) return [["Orrin", "Those torches. That's the mirror's doing. Can you feel it humming? I can."]];
  if (f.heardPrincess) return [["Orrin", "Up the back stair, then. The princess first. The balefire after."]];
  if (f.companyIn) return [["Orrin", "Listen at the doors before you open them. Whatever's behind them might have claws."]];
  return [["Orrin", "Read the slate. Servants know everything."]];
}

chapterRoom("castleStair", {
  ch: 8, name: "The Servants' Passage", w: 10, d: 6.5, h: 3.4,
  wall: "stone", floor: "cellarStone", ceil: 0x141018,
  light: { amb: 0x403a48, dir: [0.3, -1, -0.4], dirCol: 0x302a38, pts: [[[-3.6, 2.0, -2.6], 0xff9a50, 4.5], [[3.4, 2.0, -2.6], 0xff9a50, 4.5]] },
  fog: [0x0a080c, 8, 18],
  onEnter: [["", "Down the chute in a cloud of coal dust. The dwarf lands in a heap in a dark stone passage."],
    ["", "Click. Click. Click. Beetle feet, somewhere close. They're inside already."],
    ["Dwarf", "Quiet now. Find a door, and let the others in."]],
}, (L, R) => {
  const f = S.flags;
  const V2 = (x, z) => new THREE.Vector2(x, z);
  const [w, d] = R;
  castleBeetleSprite();

  // ---- the coal chute he came down, and the pile under it ----
  put(L, boxG(0.7, 0.1, 2.4).rotateX(-0.7), mat({ map: T.wood, color: 0x4a3a2a }), -w / 2 + 0.5, 1.4, -d / 2 + 1.0);
  scatter(L, 9, [-4.7, -3.7, -2.9, -2.2], (x, z) => put(L, new THREE.DodecahedronGeometry(0.12 + rnd() * 0.1, 0), mat({ color: 0x141414 }), x, 0.08, z, rnd() * 3));
  put(L, boxG(1.0, 0.3, 0.8), mat({ color: 0x000000, alpha: 0.001 }), -4.2, 0.1, -2.5, 0, {
    name: "Coal pile", stand: [-3.6, -1.7],
    say: [["Dwarf", "That's how I came in. No going back up that way."]],
  });

  // ---- torches ----
  const flames = [[-3.6, -d / 2 + 0.12], [3.4, -d / 2 + 0.12]].map(([x, z]) => {
    put(L, boxG(0.08, 0.5, 0.08), mat({ color: 0x3a2a1a }), x, 1.5, z);
    return put(L, boxG(0.16, 0.2, 0.16), mat({ color: 0xffa040, em: 1 }), x, 2.0, z);
  });

  // ---- the side door: barred, until the dwarf lets the others in ----
  const door = () => doorTex("#16120e", "#4a3a28");
  const bar = put(L, boxG(0.08, 0.12, 1.3), mat({ color: 0x5a3a1e }), -w / 2 + 0.12, 1.0, 1.2);
  onWall(L, "left", R, door(), 1.1, 2.0, 1.2, 0, {
    name: "Barred side door", stand: [-w / 2 + 0.8, 1.2], show: () => !f.posternOpen,
    say: () => [["", "A low side door, with a heavy wooden bar across it. The other side of it is the castle yard."],
      ["", "The dwarf heaves the bar up out of its brackets. The door creaks open."],
      () => { f.posternOpen = f.companyIn = true; save(); placeCompany(true); renderExits(); },
      ["", "In slip Sir Wendeline and Orrin, out of the dark."],
      ["Sir Wendeline", "You're black from head to toe."],
      ["Dwarf", "Coal chute. Mind the beetles. They're everywhere in here."]],
  });
  onWall(L, "left", R, door(), 1.1, 2.0, 1.2, 0, {
    name: "Door to the yard", go: "castleWalls", stand: [-w / 2 + 0.8, 1.2], show: () => !!f.posternOpen,
  });
  // Down the chute before the door's open; through the door after.
  Object.defineProperty(L.entries, "castleWalls", {
    get: () => f.posternOpen ? [-w / 2 + 1.3, 1.2] : [-3.6, -1.4], enumerable: true, configurable: true,
  });

  // ---- the servants' slate ----
  const slate = C(64, 48, (x) => {
    x.fillStyle = "#3a2a1a"; x.fillRect(0, 0, 64, 48); x.fillStyle = "#24282a"; x.fillRect(2, 2, 60, 44);
    x.fillStyle = "#c8ccc8"; [[5, 7, 40], [5, 13, 30], [5, 21, 46], [5, 27, 24], [5, 35, 36], [5, 41, 18]].forEach(([a, b, l]) => x.fillRect(a, b, l, 1));
  }, false);
  const scribble = put(L, planeG(0.26, 0.06), mat({ color: 0xe8e8e8, em: 1 }), 1.45, 1.26, -d / 2 + 0.1);
  onWall(L, "back", R, slate, 0.7, 0.52, 1.45, 1.2, {
    name: "Servants' slate", stand: [1.45, -1.6],
    say: () => f.back_castleStair ? slateBonus() : [["", "A slate on the wall, covered in a servant's chalk."],
      ["", "'IF THE CASTLE IS ATTACKED: sound the horn. Light the balefire in the belltower.'"],
      ["", "'Somebody put the brooms back properly. I mean it.'"],
      ["", "And across the bottom, scrawled in a hurry: 'THEY'RE INSIDE. HIDE.'"],
      ["Dwarf", "The balefire. That's what we're here for."], flag("readSlate")],
  });
  function slateBonus() {
    if (f.drewOnSlate) return [["", "'The dwarf was here.' It's still there."]];
    return [["", "The slate again. There's a stub of chalk on the ledge."],
      { choices: [
        ["Write on it", () => [["", "The dwarf writes, in his best runes: 'The dwarf was here.'"],
          ["Sir Wendeline", "They'll never know who that was."], flag("drewOnSlate")]],
        ["Leave it", () => [["Dwarf", "Better not."]]],
      ] }];
  }

  // ---- three doors ----
  const DOORS = [-2.8, 0, 2.8];
  const doorHot = (i, name, listen, open, show) => onWall(L, "back", R, door(), 1.0, 2.0, DOORS[i], 0, {
    name, stand: [DOORS[i], -1.6], show,
    say: () => [{ choices: [["Listen at the door", listen], ["Open it", open], ["Leave it", () => []]] }],
  }, 0x2a2018);
  doorHot(0, "Pantry door",
    () => [["", "The dwarf puts his ear to the door. Someone is breathing in there. Trying very hard not to."]],
    () => f.warnedServants ? [["Villager", "Shh! Go! Find her!"]]
      : [["", "The dwarf opens it a crack. A cook and two maids are squeezed in among the flour sacks."],
        ["Villager", "Shh! Shut it! They'll hear!"],
        ["Dwarf", "Stay hidden. We're going to light the balefire and bring help."],
        ["Villager", "The princess! She ran up the back stair, and they went after her. Please. Find her."],
        flag("warnedServants"), flag("heardPrincess")]);
  doorHot(1, "Middle door",
    () => [["", "Nothing. Then a faint creak, like wood leaning on wood."]],
    () => f.companyIn
      ? [["", "The dwarf opens the door, and brooms topple out at him. A whole cupboard full."],
        ["", "Sir Wendeline catches every one in her arms, without a sound."], ["Sir Wendeline", "...Shall I just hold these, then?"],
        ["", "She props them back in, one at a time."], flag("brooms")]
      : [["", "Brooms! A cupboard full of them clatters out across the floor."],
        () => { patrolAt = 0; },
        ["", "The dwarf freezes. A beetle patrol clicks past the end of the passage... stops... and clicks on."],
        ["Dwarf", "Phew."], ["", "He props them back in, one at a time."], flag("brooms")]);
  doorHot(2, "Door to the back stair",
    () => [["", "Stone steps wind up into the dark. From somewhere high above, a girl cries out."],
      ["", "Then nothing. Then a strange, rising hum, like a glass rubbed round its rim."], ["Dwarf", "Up there."], flag("heardPrincess")],
    () => !f.companyIn ? [["Dwarf", "Not without the others. I'd better let them in first."]]
      : [["", "Up the back stair they go, two steps at a time, towards the humming."],
        () => { f.princessDoor = true; save(); setTimeout(() => goLevel("princessRoom", "castleStair"), 0); }],
    () => !f.princessDoor);
  onWall(L, "back", R, door(), 1.0, 2.0, DOORS[2], 0, {
    name: "Door to the storeroom", go: "princessRoom", stand: [DOORS[2], -1.6], show: () => !!f.princessDoor,
  }, 0x2a2018);
  L.entries.princessRoom = [DOORS[2], -1.3];
  // Light from upstairs, once the portal is open, spilling down the back stair.
  const spill = put(L, floorG(1.0, 1.2), mat({ color: 0xff40ff, em: 1, alpha: 0.5 }), DOORS[2], 0.02, -d / 2 + 0.7);

  // ---- a beetle patrol clicks across the passage every so often ----
  const PATROL_Z = -2.15, LAP = 16;
  let patrolAt = 6;
  const patrol = [0, 1].map((i) => {
    const c = addChar(L, "castleBeetle", -7, PATROL_Z - i * 0.3, 1.35, {
      name: "Beetle patrol", stand: [L.player ? L.player.pos.x : 0, 0.8],
      say: [["Dwarf", "Don't move. Don't breathe. Don't let them see you."]],
    }, "Beetle");
    c.speed = 0;
    return c;
  });

  // ---- the company: outside until the door's unbarred ----
  const { knight, wizard } = company(L, {
    w: [-1.9, 0.6], o: [-1.1, 1.6],
    wSay: () => f.portalOpen ? [["Sir Wendeline", "Is it me, or are the torches changing colour?"]]
      : [["Sir Wendeline", "I'll keep watch. Quietly. As quietly as I can, in this."]],
    oSay: stairHint,
  });
  function placeCompany(walkIn) {
    [knight, wizard].forEach((c) => { c.show = () => !!f.companyIn; c.body.userData.hot.show = () => !!f.companyIn; });
    if (walkIn) {
      knight.pos.set(-w / 2 + 0.7, 1.2); wizard.pos.set(-w / 2 + 0.7, 1.4);
      knight.target = V2(-1.9, 0.6); wizard.target = V2(-1.1, 1.6);
    }
  }
  placeCompany(false);

  const c = new THREE.Color();
  L.update = (t, dt) => {
    bar.visible = !f.posternOpen;
    scribble.visible = !!f.drewOnSlate;
    spill.visible = !!f.portalOpen;
    flames.forEach((m, i) => m.scale.set(1, 0.8 + 0.3 * Math.abs(Math.sin(t * 9 + i * 2)), 1));
    // The patrol: across from left to right, one step at a time, then gone for a while.
    patrolAt = (patrolAt + dt) % LAP;
    const x = -6.5 + patrolAt * 1.5, step = Math.abs(Math.sin(patrolAt * Math.PI * 1.6));
    patrol.forEach((p, i) => {
      p.target = null; p.face = 1;
      p.pos.set(x - i * 0.9, PATROL_Z - i * 0.3);
      p.yOff = step * 0.05;
      p.show = () => x - i * 0.9 > -6 && x - i * 0.9 < 6;
    });
    if (f.portalOpen) {
      // The colours from upstairs have got into the torches.
      [0, 1].forEach((i) => { c.setHSL((t * 0.15 + i * 0.5) % 1, 1, 0.55); G.uPtCol.value[i].copy(c); flames[i].material.uniforms.uColor.value.copy(c); });
      c.setHSL((t * 0.15 + 0.25) % 1, 1, 0.5); spill.material.uniforms.uColor.value.copy(c);
    }
  };
});
sceneGoal("castleStair", () => {
  const f = S.flags;
  if (f.princessDoor) return f.rescued ? "Back up to the storeroom. The way onto the walls is through there." : "Up the back stair. Find the princess.";
  if (!f.companyIn) return "Find a door, and let Sir Wendeline and Orrin in.";
  if (f.heardPrincess) return "The princess went up the back stair. Go after her.";
  return "Find out who's hiding in the castle. Listen at the doors.";
});
solvedRoom("castleStair", () => S.flags.princessDoor,
  [["", "Back in the passage. Somewhere, the beetle patrols are still clicking up and down."]],
  [["Dwarf", "The passage again."]]);

// ---------- 3. The storeroom, and the mirror ----------

function storeHint() {
  const f = S.flags;
  if (f.rescued) return [["Orrin", "I could watch it for a hundred years. But the horns, dwarf. The balefire."]];
  if (f.ropeTied) return [["Orrin", "Now reach for her. Wendeline won't let go. Will you, Wendeline?"]];
  if (f.slowed && f.triedReach2) return [["Orrin", "You need an anchor, dwarf. Something to tie you to someone strong."],
    ["Orrin", "There's all sorts in those crates."]];
  if (f.slowed) return [["Orrin", "Slower. Good. Now she's close enough to reach."]];
  if (f.triedReach) return [["Orrin", "It's spinning too fast. Those spikes round the frame: crystal, like the columns on the glass road."],
    ["Orrin", "Strike them, dwarf. Crystal answers to a note. It'll slow to the music."]];
  return [["Orrin", "She's in there. Reach in and take her hand, dwarf. What's the worst that could happen?"]];
}

chapterRoom("princessRoom", {
  ch: 8, name: "The Storeroom", w: 8, d: 6, h: 3.0,
  wall: "darkWall", floor: "wood", ceil: 0x0a0a0a,
  back: ["castleStair", "back stair"], next: ["rainCamp", "castle walls"],
  nextOpen: () => !!S.flags.rescued,
  nextLocked: [["Dwarf", "Not without the princess."]],
  light: { amb: 0x707070, dir: [0.3, -1, -0.4], dirCol: 0x505050, pts: [[[1.6, 1.8, -1.8], 0xd8e0ff, 4]] },
  fog: [0x080808, 8, 18],
}, (L, R) => {
  const f = S.flags;
  const V2 = (x, z) => new THREE.Vector2(x, z);
  const [w, d] = R;

  // ---- boxes, crates, and furniture under dust sheets ----
  const dust = mat({ color: 0xd8d8d0 }), crateM = mat({ map: T.crate, color: 0xb0b0a8 });
  [[-2.9, -2.4, 0.8, 0.8], [-2.9, -2.4, 0.6, 0.6, 0.8], [-2.1, -2.6, 0.7, 0.5], [3.1, -2.3, 0.7, 0.9], [3.2, -1.2, 0.5, 0.5]].forEach(([x, z, s, h, y]) =>
    put(L, boxG(s, h, s), crateM, x, y || 0, z, rnd() * 0.4));
  // A wardrobe, a harp and a rocking horse, all under sheets.
  put(L, boxG(1.0, 2.1, 0.6), dust, -1.0, 0, -2.65);
  put(L, new THREE.ConeGeometry(0.4, 1.5, 5).translate(0, 0.75, 0), dust, 3.3, 0, 0.2);
  put(L, boxG(0.9, 0.8, 0.4), dust, -3.3, 0, 0.6, 0.4);
  put(L, boxG(0.4, 0.35, 0.4), dust, -3.1, 0.8, 0.5, 0.2);
  onWall(L, "back", R, TEX.woodcut, 0.9, 1.4, -2.5, 1.0, { name: "Old woodcut", say: [["Dwarf", "A picture of a princess, at a mirror. Old. Very old."], ["Orrin", "Older than the castle, I'd say."]], stand: [-2.5, -1.4] }, 0x101010);
  put(L, boxG(0.8, 0.5, 0.6), mat({ color: 0x000000, alpha: 0.001 }), 3.1, 0.2, -2.3, 0, {
    name: "Open crate", stand: [2.6, -1.3],
    say: () => f.got_rope ? [["Dwarf", "Candlesticks, a chipped jug, a moth-eaten flag. Nothing else useful."]]
      : [["", "An open crate, packed with straw. Candlesticks. A chipped jug. And a good long coil of rope."], ...take("rope")],
  });
  put(L, boxG(1.0, 0.8, 0.6), mat({ color: 0x000000, alpha: 0.001 }), -3.3, 0.2, 0.6, 0, {
    name: "Something under a sheet", stand: [-2.6, 1.0],
    say: [["", "The dwarf lifts a corner of the sheet. A rocking horse, with one glass eye."], ["", "It rocks, all by itself, once."], ["Dwarf", "...I'll put that back."]],
  });

  // ---- the mirror ----
  const MX = 1.6, MZ = -2.4, MY = 1.395;   // centre of the glass
  let burn = 0;
  const mirror = group(L, MX, 0, MZ, 0, {
    name: "Cursed mirror", stand: [1.1, -1.3],
    say: () => f.rescued ? portalBonus() : reach(),
    use: {
      mallet: () => f.slowed ? [["Dwarf", "It's as slow as it'll go."]] : slowIt(),
      rope: () => [["Dwarf", "Tie a rope to a mirror? No. To someone strong. Someone who won't let go."]],
    },
  });
  put(L, boxG(1.4, 0.75, 0.6), mat({ color: 0x1a1a1a }), 0, 0, 0, 0, null, mirror);
  put(L, boxG(0.9, 1.3, 0.08), mat({ color: 0x2a2a2a }), 0, 0.75, -0.2, 0, null, mirror);
  const glassM = mat({ color: 0x9aa8c0, em: 0.6 });
  put(L, planeG(0.75, 1.15), glassM, 0, 0.82, -0.15, 0, null, mirror);
  const spikes = [];
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2, x = Math.cos(a) * 0.62, y = 1.4 + Math.sin(a) * 0.82;
    if (y < 0.85) continue;
    spikes.push(put(L, new THREE.ConeGeometry(0.05, 0.28, 4).rotateZ(a - Math.PI / 2), mat({ color: 0xd8f0ff, em: 0.7 }), x, y, -0.18, 0, null, mirror));
  }
  // Its dust sheet, until the princess pulls it off.
  const cover = put(L, boxG(1.5, 2.3, 0.75), dust, 0, 0, 0.02, 0, null, mirror);

  // ---- the portal: a swirl in the glass, and a bloom of colour on the wall behind ----
  const portalMat = (halo) => new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uOpen: { value: 0 }, uPulse: { value: 0 } },
    transparent: true, depthWrite: false, blending: halo ? THREE.AdditiveBlending : THREE.NormalBlending,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `uniform float uT, uOpen, uPulse; varying vec2 vUv;
      vec3 pal(float h){ return 0.5 + 0.5 * cos(6.2832 * (h + vec3(0.0, 0.33, 0.67))); }
      void main(){
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p), a = atan(p.y, p.x);
        float warp = sin(r * 7.0 - uT * 3.0) * 0.25 * uOpen;
        float sw = a + 2.4 / (r + 0.2) - uT * 1.7 + warp;
        float bands = sin(sw * 4.0 + r * 10.0 - uT * 5.0);
        float h = fract(sw * 0.159 + r * 0.7 - uT * 0.3 + bands * 0.1);
        vec3 c = pal(h) * (0.8 + 0.4 * bands) + pal(h + 0.5) * pow(max(0.0, sin(a * 6.0 + uT * 2.0)), 6.0) * 0.6;
        c += vec3(1.0, 0.95, 1.0) * smoothstep(0.3, 0.0, r) * (0.5 + uPulse);
        c *= 1.0 + uPulse * 0.6;
        ${halo
          ? `float rays = 0.5 + 0.5 * pow(abs(sin(a * 9.0 + uT * 0.8 + sin(r * 4.0 - uT))), 3.0);
             float fall = smoothstep(uOpen, 0.0, r);
             gl_FragColor = vec4(c * rays * (fall * 0.7 + fall * fall * 0.9), 1.0);`
          : `float m = smoothstep(uOpen, uOpen - 0.3, r);
             gl_FragColor = vec4(c, m);`}
      }`,
  });
  const swirlM = portalMat(false), haloM = portalMat(true);
  const swirl = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.15), swirlM);
  swirl.position.set(0, MY, -0.13); mirror.add(swirl);
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(6, 6), haloM);
  halo.position.set(MX, MY, -d / 2 + 0.05); L.scene.add(halo);
  // Flecks of colour that spiral out of the glass into the room.
  const flecks = [];
  for (let i = 0; i < 48; i++) {
    const m = put(L, boxG(0.07, 0.07, 0.07), mat({ color: 0xffffff, em: 1 }), MX, MY, MZ);
    flecks.push({ m, p: i / 48, a: rnd() * 6.28, s: 0.6 + rnd() * 0.8 });
  }

  // ---- the princess: in the room, then inside the swirl, then out again (in colour) ----
  const princessRows = [
    "....y.y.y.....",
    "....yyyyy.....",
    "...hhhhhhh....",
    "..hhsssssh....",
    "..hhskssks....",
    "..hhssssss....",
    "..hh.sss......",
    "..hwwwwwww....",
    "..wwwwwwwww...",
    ".s.wwwwwww.s..",
    "...wpwpwpw....",
    "..wwwwwwwww...",
    ".wpwwpwwpwww..",
    ".wwwwwwwwwww..",
  ];
  if (!SPR.princess) pixelSprite("princess", princessRows.map((r) => r.replace(/p/g, "w")), { y: "#d8d8c8", h: "#2a2a2a", s: "#f0e8e0", k: "#101010", w: "#e8e8e8" });
  if (!SPR.princessBright) pixelSprite("princessBright", princessRows, { y: "#ffd040", h: "#c83a1a", s: "#f8d0b0", k: "#101010", w: "#40a0ff", p: "#ff50c0" });
  const DOOR = [-w / 2 + 0.7, 1.2], AFTER = [0.2, -1.2];
  const princess = addChar(L, "princess", ...(f.princessTaken ? AFTER : DOOR), 1.15, {
    name: "Princess", stand: [-0.4, -0.6],
    // Before she's out, she's inside the mirror, so clicking her is clicking the mirror.
    say: () => !f.rescued ? reach() : [["Princess", "Go on. Light your fire. I'll stay here, out of the way of the claws."],
      ["Princess", "And away from that thing. I'm never looking in a mirror again."]],
  }, "Princess");
  princess.speed = 1.8;
  princess.show = () => phase === "cut" || !!f.rescued;
  if (f.rescued) princess.body.material.uniforms.map.value = SPR.princessBright.tex;
  // The princess inside the swirl: small, in colour, drifting.
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), mat({ map: SPR.princessBright.tex, em: 1, alpha: 1 }));
  inside.position.set(0, MY, -0.12); mirror.add(inside);
  // Her reflection, left behind in there after she's pulled out (black and white).
  const echo = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), mat({ map: SPR.princess.tex, em: 1, alpha: 1 }));
  echo.position.set(0, MY, -0.11); mirror.add(echo);
  let suck = -1, pulled = -1, wave = 0;

  // ---- the company: they come in after the cutscene ----
  const { knight, wizard } = company(L, {
    w: [-1.9, 0.5], o: [-1.0, 1.6],
    wSay: () => f.rescued ? [["Sir Wendeline", "Your Highness, stay hidden. We'll come back for you. I swear it."]]
      : f.slowed && !f.ropeTied ? [["Sir Wendeline", "Whatever you need me to hold, I'll hold."]]
      : [["Sir Wendeline", "Hold on, Your Highness! We're coming!"]],
    wUse: { rope: () => tieRope() },
    oSay: storeHint,
  });

  // phase: "cut" (the cutscene: the princess alone), "wait" (for the music), "play" (the rescue).
  let phase = f.princessTaken ? "play" : "cut";
  const crew = () => [L.player, knight, wizard];
  let hidden = phase !== "play";
  [knight, wizard].forEach((c) => { c.show = () => !hidden; c.body.userData.hot.show = () => !hidden; });

  // Close up on the mirror for the cutscene.
  let cine = false;
  cam(L, [-1.6, 1.6, 1.7], [MX - 0.5, MY - 0.45, MZ], 50, () => cine);
  L.cams.unshift(L.cams.pop());

  // How far open: 0 shut, 1 wide open. It eases toward `target`, so the player watches it happen.
  // speed: how fast it turns (the mallet slows it to the music).
  let open = f.princessTaken ? 1 : 0, target = open, speed = f.slowed ? 0.35 : 1, swirlT = 0;
  const stage = (v, c) => () => { target = v; if (c != null) cine = c; };
  L.portal = () => ({ open, target, cine, phase, speed });   // for tests

  // ---- the cutscene: a little earlier ----
  L.onEnter = () => f.princessTaken ? [["", "The storeroom. Crates, dust sheets, and the mirror, turning."]] : [
    () => { cine = true; princess.pos.set(...DOOR); princess.target = V2(-0.6, 0.2); },
    ["", "A little earlier. A storeroom at the top of the back stair: crates, and old furniture under dust sheets."],
    ["", "The door bangs open. The princess slips in, and pushes it shut behind her."],
    ["Princess", "Click, click, click. They're on every stair."],
    () => { princess.target = V2(0.55, -1.75); },
    ["", "In the dark, under one of the dust sheets, something is humming."],
    () => { cover.visible = false; target = 0.3; },
    ["", "She pulls the sheet away. A mirror, ringed with crystal spikes."],
    ["", "In the glass, her reflection turns its head. She doesn't."],
    ["Princess", "Who... who are you?"],
    stage(1),
    ["", "The glass melts into colours. They turn and turn, faster and faster, and the room fills with them."],
    () => { suck = 0; },
    ["Princess", "No... let go! Let GO!"],
    ["", "It pulls her in, and she's gone. The colours close over her."],
    () => startWait(),
  ];

  // The company bursts in on the music: the next phrase of track 8 (a big hit on a bar line, or a new
  // section). If the song isn't playing here, or has no map, a short fallback delay does it instead.
  let waitT = 0;
  const live = () => SONG_MAPS[8] && MUSIC.ch === 8 && !MUSIC.next && !MUSIC.el.paused && MUSIC.el.currentTime > 0;
  function startWait() { phase = "wait"; waitT = 0; busy = true; }
  L.onHit = (i) => { if (phase === "wait" && waitT > 1.5 && (i % 4 === 0 || waitT > 4)) burstIn("hit"); };
  L.onBeat = (i) => { if (phase === "wait" && waitT > 5 && i % 4 === 0) burstIn("beat"); };
  L.onSection = () => { if (phase === "wait" && waitT > 0.5) burstIn("section"); };
  function burstIn(by) {
    if (phase !== "wait") return;
    L.burstBy = by;   // for tests: what the entrance landed on
    phase = "play"; hidden = false; cine = false; busy = false;
    f.princessTaken = true; save();
    crew().forEach((c, i) => { c.pos.set(DOOR[0], DOOR[1] + i * 0.25); c.target = null; });
    L.player.target = V2(-0.3, -0.4); knight.target = V2(-1.9, 0.5); wizard.target = V2(-1.0, 1.6);
    say([["", "BANG. The door flies open, and in tumble the dwarf, Sir Wendeline and Orrin."],
      ["Dwarf", "Your Highness? We heard you shout..."],
      ["Sir Wendeline", "There! In the glass!"],
      ["", "Deep inside the swirl, a tiny figure in colour beats her fists against the inside of the mirror."],
      ["Dwarf", "Hold on, Your Highness! We'll get you out!"]]);
  }

  // ---- the rescue ----
  function reach() {
    if (f.slowed && f.ropeTied) return [
      ["", "The dwarf leans into the colours, up to his shoulders. It's warm in there, and it sings."],
      ["", "His fingers find a small, cold hand."],
      ["Dwarf", "Got her! PULL!"],
      () => { pulled = 0; },
      ["", "Sir Wendeline heaves on the rope. Out they come, dwarf and princess, in a burst of colour, and land in a heap."],
      () => { f.rescued = true; save(); princess.pos.set(...AFTER); princess.body.material.uniforms.map.value = SPR.princessBright.tex; renderExits(); },
      ["", "The princess sits up. Her dress has come out blue and pink. Every colour the mirror had."],
      ["Princess", "I'm out. I'm out! Thank you. All of you."],
      ["Orrin", "...What a pity. It looked so lovely in there."],
      ["Sir Wendeline", "Orrin!"], ["Orrin", "For her, I mean. For her."],
      ["", "Far off, up on the castle walls, a horn sounds. Then another."],
      ["Dwarf", "The balefire. We still have to light the balefire. Up to the walls!"]];
    if (f.slowed) return [
      ["", "Slower now, the swirl brings her drifting close. The dwarf reaches in..."],
      ["", "...and it pulls. Hard. His boots skid across the floor."],
      ["", "Sir Wendeline grabs his belt and hauls him back out."],
      ["Sir Wendeline", "I can't hold you with my bare hands, friend. Not against that."], flag("triedReach2")];
    return [["", "The dwarf reaches into the swirl. It grabs his arm and spins him round like a top."],
      ["", "Sir Wendeline catches him by the collar and pulls him out, dizzy."],
      ["Dwarf", "It's going too fast. She's too far in. I can't reach her."], flag("triedReach")];
  }
  function slowIt() {
    return [["", "The dwarf taps the nearest crystal spike with the tuning mallet. Ting."],
      ["", "The note runs all round the frame. Spike by spike, the crystals take it up."],
      () => { speed = 0.35; f.slowed = true; save(); },
      ["", "And the swirl slows, and slows, until it turns in time with the music, like a top winding down."],
      ["", "The little figure inside drifts closer."],
      ["Princess", "...Help me!"]];
  }
  function tieRope() {
    if (!f.slowed) return [["Sir Wendeline", "A rope? It's spinning far too fast for that, friend. We'd both go in."]];
    return [() => { remove("rope"); f.ropeTied = true; save(); },
      ["", "The dwarf ties the rope round his middle and gives the other end to Sir Wendeline."],
      ["Sir Wendeline", "I won't let go. Not if it pulls my arms off."]];
  }
  function portalBonus() {
    return [["", "The portal turns slowly in the old frame, never the same twice."],
      { choices: [
        ["Poke a finger in", () => [["", "The dwarf pokes one finger into the swirl. It tingles."],
          ["", "It comes out striped like a sweet: red, gold, green and blue."],
          ["Dwarf", "...That'll wash off. Won't it?"], flag("stripyFinger")]],
        ["Wave at it", () => [() => { wave = 5; },
          ["", "Far, far inside, a tiny grey figure turns round and waves back. Her reflection, left behind."],
          ["Princess", "...She stayed."], flag("wavedPortal")]],
        ["Leave it be", () => [["Dwarf", "Best not get too close."]]],
      ] }];
  }

  // ---- light and colour ----
  const base = { amb: new THREE.Color(0x707070), dir: new THREE.Color(0x505050), fog: new THREE.Color(0x080808) };
  const col = new THREE.Color(), tmp = new THREE.Color();
  const per = 60 / ((SONG_MAPS[8] && SONG_MAPS[8].bpm) || 108);
  L.update = (t, dt) => {
    if (L.player) L.player.show = () => !hidden;
    cover.visible = cover.visible && !f.princessTaken;
    if (phase === "wait") {
      waitT += dt;
      if (waitT > (live() ? 8 : 2)) burstIn("fallback");
    }

    burn = Math.max(0, burn - dt * 0.25);
    glassM.uniforms.uColor.value.setRGB(0.6 + burn * 0.4, 0.66, 0.75 - burn * 0.6);
    open += Math.sign(target - open) * Math.min(Math.abs(target - open), dt * (phase === "cut" ? 0.3 : 0.22));
    swirlT += dt * speed;
    // The pulse follows the song's beat (or keeps time on its own when the song isn't playing here).
    const on = SONG.ch === 8 && SONG.t > 0;
    const beat = on ? SONG.beat : (t / per) % 1;
    const pulse = Math.pow(1 - beat, 3) * (0.5 + 0.5 * (on ? SONG.energy : 0.6));
    const o = open, glow = Math.min(1, o * 1.4);

    swirl.visible = o > 0.02;
    swirlM.uniforms.uT.value = haloM.uniforms.uT.value = swirlT;
    swirlM.uniforms.uOpen.value = 0.3 + o * 1.4 + pulse * 0.05;
    swirlM.uniforms.uPulse.value = haloM.uniforms.uPulse.value = pulse * glow;
    halo.visible = o > 0.2;
    haloM.uniforms.uOpen.value = Math.max(0, (o - 0.2) / 0.8) * (0.95 + pulse * 0.08);
    halo.scale.setScalar(0.6 + o * 0.5 + pulse * 0.04 * o);
    halo.rotation.z = swirlT * 0.1;

    // The spikes ring: they shimmer and shake.
    spikes.forEach((s, i) => {
      const u = s.material.uniforms;
      if (o > 0.01) { col.setHSL((swirlT * 0.4 + i / spikes.length) % 1, 1, 0.6 + 0.2 * pulse); u.uColor.value.copy(col); u.uEm.value = 1; }
      s.position.z = -0.18 + (o > 0.01 && speed > 0.5 ? Math.sin(t * 60 + i) * 0.01 : 0);
    });

    // Flecks of colour spiralling out into the room.
    const fl = Math.max(0, (o - 0.4) / 0.6);
    flecks.forEach((k) => {
      k.m.visible = fl > 0;
      if (!fl) return;
      k.p = (k.p + dt * 0.12 * k.s * (0.4 + speed * 0.6)) % 1;
      const r = 0.2 + k.p * 3.2 * fl, a = k.a + k.p * 7 + swirlT * 0.6;
      k.m.position.set(MX + Math.cos(a) * r, MY + Math.sin(a) * r * 0.55, MZ + 0.2 + k.p * 3.6);
      k.m.rotation.set(t * 3 * k.s, t * 2, 0);
      col.setHSL((k.a / 6.28 + t * 0.2 + k.p) % 1, 1, 0.6); k.m.material.uniforms.uColor.value.copy(col);
    });

    // Sucked in: she's dragged to the glass, spinning and shrinking.
    if (suck >= 0 && suck < 1) {
      suck = Math.min(1, suck + dt / 2.5);
      princess.target = null;
      princess.pos.lerp(V2(MX, MZ + 0.4), Math.min(1, dt * 2));
      princess.scaleMul = 1 - suck * 0.9; princess.yOff = suck * 0.9; princess.face = Math.sin(t * 18) > 0 ? 1 : -1;
      if (suck >= 1) { princess.scaleMul = 1; princess.yOff = 0; phase = phase === "cut" ? "cut-in" : phase; }
    }
    if (f.rescued || phase === "play" || phase === "wait") princess.scaleMul = 1, princess.yOff = 0;
    // Inside the swirl: drifting round, closer once it's slowed; then hauled out.
    const trapped = (suck >= 1 || f.princessTaken) && !f.rescued;
    inside.visible = trapped || (pulled >= 0 && pulled < 1);
    if (trapped) {
      const s = f.slowed ? 0.42 : 0.2, a = swirlT * 1.2;
      inside.scale.setScalar(s * (1 + 0.06 * pulse));
      inside.position.x = Math.cos(a) * (f.slowed ? 0.06 : 0.18);
      inside.position.y = MY + Math.sin(a) * (f.slowed ? 0.08 : 0.3);
      inside.rotation.z = f.slowed ? Math.sin(t * 2) * 0.1 : a;
    }
    if (pulled >= 0 && pulled < 1) {
      pulled = Math.min(1, pulled + dt / 1.2);
      inside.scale.setScalar(0.42 + pulled * 1.4); inside.position.z = -0.12 + pulled * 1.2; inside.rotation.z = 0;
    }
    echo.visible = wave > 0;
    if (wave > 0) { wave -= dt; echo.scale.setScalar(0.18); echo.rotation.z = Math.sin(t * 10) * 0.3; }

    // Colour floods the room: every light cycles through the rainbow, beating with the song.
    const k = Math.min(1, Math.max(0, (o - 0.15) / 0.7)) * (0.55 + 0.45 * Math.min(1, speed * 1.5));
    if (k > 0) {
      col.setHSL((t * 0.12) % 1, 1, 0.45 + 0.15 * pulse);
      G.uAmb.value.copy(base.amb).lerp(col, k * 0.8);
      tmp.setHSL((t * 0.12 + 0.33) % 1, 1, 0.5); G.uDirCol.value.copy(base.dir).lerp(tmp, k);
      for (let i = 0; i < 3; i++) {
        const a = t * (0.7 + i * 0.3) + i * 2.1;
        G.uPt.value[i].set(MX + Math.cos(a) * 2.2 * (i ? 1 : 0), MY + Math.sin(a * 1.3) * 0.6, MZ + 1.0 + (i ? Math.sin(a) * 1.5 + 1.5 : 0));
        tmp.setHSL((t * 0.25 + i / 3) % 1, 1, 0.55); tmp.multiplyScalar(k * (1.4 + pulse));
        G.uPtCol.value[i].copy(tmp); G.uPtR.value[i] = 4 + 2 * k;
      }
      tmp.setHSL((t * 0.12 + 0.6) % 1, 0.9, 0.12 * k); G.uFogCol.value.copy(base.fog).lerp(tmp, k);
      renderer.setClearColor(G.uFogCol.value);
    }
  };
});
sceneGoal("princessRoom", () => {
  const f = S.flags;
  if (f.rescued) return "Horns on the walls! Get up there, and on to the balefire.";
  if (f.ropeTied) return "Reach into the mirror and pull her out.";
  if (f.slowed && f.triedReach2) return "Find something to anchor you, so the mirror can't pull you in.";
  if (f.slowed) return "Reach in for the princess.";
  if (f.triedReach) return "Slow the swirl down. Those crystal spikes round the frame...";
  return "Get the princess out of the mirror.";
});
solvedRoom("princessRoom", () => S.flags.rescued,
  [["", "The storeroom isn't black and white any more. The portal still turns in the mirror, and colour washes over everything."],
    ["Princess", "It hasn't stopped. I don't think it ever will."]],
  [["Dwarf", "Still turning."]]);

checkpoint("Ch VIII: under the walls, with the mallet", "castleWalls", {}, ["mallet"]);
checkpoint("Ch VIII: the sentry came looking", "castleWalls", { triedGate: 1, sawHatch: 1, triedClang: 1 }, ["mallet"]);
checkpoint("Ch VIII: sheet over the latch", "castleWalls", { got_sheet: 1, hatchMuffled: 1 }, ["mallet"]);
checkpoint("Ch VIII: hatch open", "castleWalls", { hatchOpen: 1, hatchMuffled: 0 }, ["mallet"]);
checkpoint("Ch VIII: inside, alone", "castleStair", { back_castleWalls: 1 }, ["mallet"]);
checkpoint("Ch VIII: the others let in", "castleStair", { posternOpen: 1, companyIn: 1, readSlate: 1 }, ["mallet"]);
checkpoint("Ch VIII: the servants warned", "castleStair", { warnedServants: 1, heardPrincess: 1 }, ["mallet"]);
checkpoint("Ch VIII: the princess in the mirror", "princessRoom", { princessDoor: 1, princessTaken: 1 }, ["mallet"]);
checkpoint("Ch VIII: the swirl slowed", "princessRoom", { triedReach: 1, slowed: 1, triedReach2: 1 }, ["mallet"]);
checkpoint("Ch VIII: the rope tied on", "princessRoom", { got_rope: 1, ropeTied: 1 }, ["mallet"]);
checkpoint("Ch VIII: the princess rescued", "princessRoom", { rescued: 1 }, ["mallet"]);
checkpoint("Ch VIII: back in the storeroom", "princessRoom", { back_princessRoom: 1 }, ["mallet"]);
checkpoint("Ch VIII: back in the passage", "castleStair", { back_castleStair: 1 }, ["mallet"]);
checkpoint("Ch VIII: back under the walls", "castleWalls", {}, ["mallet"]);
