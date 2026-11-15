// 090-cursed-mirror.js: Chapter VIII, The Princess Found a Cursed Mirror.
// The beetle army got to the castle first. The dwarf goes in to warn everyone and light the balefire.
// Three rooms: under the castle walls and the servants' passage (these two play on Chapter VII's
// song, the end of the beetle army's march), then the storeroom up the back stair, on this song.
// Getting in:
//   1. The gate is smashed and beetle sentries stand in it.
//   2. A coal hatch low in the wall is small enough for a dwarf, but its latch is rusted shut.
//      Knocking it with the tuning mallet is far too loud: a sentry comes to look.
//      Muffle it with a sheet off the washing line (drape it over the latch, or wrap the mallet),
//      knock again, and the hatch opens without a sound. The dwarf slides down alone.
//   3. Inside, beetle patrols click past. He lifts the bar on the side door and lets the others in.
//   4. Three doors: servants hiding in the pantry (warn them; they say the princess fled up the back
//      stair), a broom cupboard, and the back stair, where a girl cries out and something hums.
// The storeroom (the princess song starts here):
//   5. Cutscene: Princess Nevira runs down a torchlit corridor with beetles behind her, hides in the
//      storeroom, pulls a dust sheet off a mirror, and stands transfixed by her reflection.
//   6. The company bursts in when the music turns (0:54). The mirror wakes: colours, a wind that
//      blows the dust sheet up onto the wardrobe, and Nevira drifting toward the glass.
//   7. The puzzle: get the sheet back over the glass before it takes her (the pull is timed to reach
//      the glass as the song winds down, at 2:31; if it does, Wendeline catches her and it starts over).
//      Wendeline fetches the sheet off the wardrobe. Walking up to the mirror, the dwarf looks into it
//      and is transfixed too. Orrin: shut your eyes and go by the hum. Then it works.
//   8. Nevira wakes, with some of the mirror's colours left on her dress. She has the key to the tower
//      stair next to the storeroom, and leads the company up toward the balefire.
// Coming back: a sentry dozing by the gate; the passage torches gone strange colours; the mirror
// humming under its sheet (peek under it, or knock on it).

Object.assign(ITEMS, {
  sheet: ["🧺", "Damp sheet"],
  dustSheet: ["🏳️", "Dust sheet"],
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

// ---------- Princess Nevira, shared with the chapters after this one ----------
// neviraSprites(): makes SPR.princess (black and white, as the castle is) and SPR.princessBright
// (with the mirror's colours on her dress, after she's freed).
function neviraSprites() {
  if (SPR.princess) return;
  const rows = [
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
  pixelSprite("princess", rows.map((r) => r.replace(/p/g, "w")), { y: "#d8d8c8", h: "#2a2a2a", s: "#f0e8e0", k: "#101010", w: "#e8e8e8" });
  pixelSprite("princessBright", rows, { y: "#ffd040", h: "#c83a1a", s: "#f8d0b0", k: "#101010", w: "#40a0ff", p: "#ff50c0" });
}
// neviraFollows(L, x, z, say, use): Nevira as a companion in a later room, tagging along behind the
// dwarf. say: her lines (or a function). Returns the character.
function neviraFollows(L, x, z, say, use) {
  neviraSprites();
  const c = addChar(L, "princessBright", x, z, 1.15, {
    name: "Princess Nevira", say: say || [["Nevira", "Stay close. I know the way."]], use: use || {}, stand: [x + 0.7, z + 0.4],
  }, "Nevira");
  c.speed = 2.6;
  // The dwarf is added after the room is built, so follow him by looking him up each time.
  // Setting c.follow (e.g. to null, to stop her) replaces this.
  let own;
  Object.defineProperty(c, "follow", { configurable: true, get: () => own !== undefined ? own : L.player || null, set: (v) => { own = v; } });
  return c;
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
  ch: 7, name: "Under the Castle Walls", outdoor: true, w: 12, d: 8,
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
  solid(L, 0.72, -2.48, 1.0, 0.95);   // the barrels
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
  solid(L, LINE[0], LINE[1], 2.2, 0.3);   // the washing line and its sheets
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
  ch: 7, name: "The Servants' Passage", w: 10, d: 6.5, h: 3.4,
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
    name: "Coal pile", stand: [-3.6, -1.7], solid: true,
    say: [["Dwarf", "That's how I came in. No going back up that way."]],
  });

  // ---- torches ----
  const flames = [[-3.6, -d / 2 + 0.12], [3.4, -d / 2 + 0.12]].map(([x, z]) => {
    put(L, boxG(0.08, 0.5, 0.08), mat({ color: 0x3a2a1a }), x, 1.5, z);
    return put(L, boxG(0.16, 0.2, 0.16), mat({ color: 0xffa040, em: 1 }), x, 2.0, z);
  });

  // ---- the side door: barred, until the dwarf lets the others in ----
  // At the back of the right wall, where the camera can see it (the front of the side walls is off-screen).
  const SIDE_Z = -2.1, SIDE_STAND = [w / 2 - 0.8, -1.6];
  const door = () => doorTex("#16120e", "#4a3a28");
  const bar = put(L, boxG(0.08, 0.12, 1.3), mat({ color: 0x5a3a1e }), w / 2 - 0.12, 1.0, SIDE_Z);
  onWall(L, "right", R, door(), 1.1, 2.0, SIDE_Z, 0, {
    name: "Barred side door", stand: SIDE_STAND, show: () => !f.posternOpen,
    say: () => [["", "A low side door, with a heavy wooden bar across it. The other side of it is the castle yard."],
      ["", "The dwarf heaves the bar up out of its brackets. The door creaks open."],
      () => { f.posternOpen = f.companyIn = true; save(); placeCompany(true); renderExits(); },
      ["", "In slip Sir Wendeline and Orrin, out of the dark."],
      ["Sir Wendeline", "You're black from head to toe."],
      ["Dwarf", "Coal chute. Mind the beetles. They're everywhere in here."]],
  });
  onWall(L, "right", R, door(), 1.1, 2.0, SIDE_Z, 0, {
    name: "Door to the yard", go: "castleWalls", stand: SIDE_STAND, show: () => !!f.posternOpen,
  });
  // Down the chute before the door's open; through the door after.
  Object.defineProperty(L.entries, "castleWalls", {
    get: () => f.posternOpen ? [w / 2 - 1.3, -1.5] : [-3.6, -1.4], enumerable: true, configurable: true,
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
  // They march across the front of the scene, between the camera and the dwarf (in front of the area
  // he can walk in), so they pass by as big dark shapes instead of bumping into him at the doors.
  const PATROL_Z = d / 2 - 0.2, LAP = 16;
  let patrolAt = 6;
  const patrol = [0, 1].map((i) => {
    const c = addChar(L, "castleBeetle", -7, PATROL_Z - i * 0.25, 1.35, null, "Beetle");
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
      knight.pos.set(w / 2 - 0.7, -1.6); wizard.pos.set(w / 2 - 0.7, -1.4);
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
      p.pos.set(x - i * 0.9, PATROL_Z - i * 0.25);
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
  if (f.rescued) return [["Orrin", "Out onto the walls, then. Follow the princess. And keep your voice down."]];
  if (f.lookedIn) return [["Orrin", "Don't look at it, dwarf! Shut your eyes, and go by the hum. It hums in time with the music."]];
  if (has("dustSheet")) return [["Orrin", "Cover it up! Throw that sheet back over the glass!"]];
  if (f.sheetBlown) return [["Orrin", "It was quiet under its sheet. Cover it again, and quickly."],
    ["Orrin", "The wind flung the sheet onto that wardrobe. Somebody tall, perhaps?"]];
  return [["Orrin", "Don't look into the glass. Whatever you do."]];
}

chapterRoom("princessRoom", {
  ch: 8, name: "The Storeroom", w: 8, d: 6, h: 3.0,
  wall: "darkWall", floor: "wood", ceil: 0x0a0a0a,
  back: ["castleStair", "back stair"], next: ["rainCamp", "castle walls"],
  nextOpen: () => !!S.flags.rescued,
  nextLocked: [["Dwarf", "Locked. And not without the princess."]],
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
  [[-2.75, -2.45, 1.2, 0.9], [3.15, -1.8, 0.8, 1.6], [-1.0, -2.65, 1.1, 0.7]].forEach(([x, z, sw, sd]) => solid(L, x, z, sw, sd));   // crates, wardrobe
  solidCircle(L, 3.3, 0.2, 0.42);   // the harp
  solid(L, -3.3, 0.6, 1.0, 0.6);    // the rocking horse
  onWall(L, "back", R, TEX.woodcut, 0.9, 1.4, -2.5, 1.0, { name: "Old woodcut", say: [["Dwarf", "A picture of a princess, at a mirror. Old. Very old."], ["Orrin", "Older than the castle, I'd say."]], stand: [-2.5, -1.4] }, 0x101010);
  put(L, boxG(1.0, 0.8, 0.6), mat({ color: 0x000000, alpha: 0.001 }), -3.3, 0.2, 0.6, 0, {
    name: "Something under a sheet", stand: [-2.4, 1.0],
    say: [["", "The dwarf lifts a corner of the sheet. A rocking horse, with one glass eye."], ["", "It rocks, all by itself, once."], ["Dwarf", "...I'll put that back."]],
  });

  // The mirror's own dust sheet: on the mirror, then blown up onto the wardrobe, then back on.
  const sheetUp = group(L, -1.0, 2.1, -2.65, 0, {
    name: "Dust sheet on the wardrobe", stand: [-1.0, -1.5],
    show: () => !!f.sheetBlown && !f.got_dustSheet,
    say: () => [["", "The dust sheet is snagged on top of the wardrobe, flapping in the wind from the mirror."],
      ["", "The dwarf jumps. His fingers miss it by a foot. Then by two feet."],
      ["Dwarf", "Too high. Most things are."], flag("triedSheet")],
  });
  put(L, boxG(1.1, 0.1, 0.7), dust, 0, 0, 0, 0, null, sheetUp);
  const flap = put(L, planeG(0.9, 0.7), mat({ color: 0xd8d8d0, side: THREE.DoubleSide }), 0, -0.6, 0.36, 0, null, sheetUp);

  // ---- the mirror ----
  const MX = 1.6, MZ = -2.4, MY = 1.395;   // centre of the glass
  const mirror = group(L, MX, 0, MZ, 0, {
    name: "Cursed mirror", stand: [1.1, -1.3],
    say: () => f.rescued ? coveredBonus() : touchMirror(),
    use: {
      dustSheet: () => coverMirror(),
      mallet: () => f.rescued ? [["Dwarf", "Let sleeping mirrors lie."]] : [["", "The dwarf raises the mallet... and catches his own eye in the glass. His arm goes limp."],
        ["Sir Wendeline", "Don't look at it, friend! Not at it!"]],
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
  const cover = put(L, boxG(1.5, 2.3, 0.75), dust, 0, 0, 0.02, 0, null, mirror);
  cover.visible = !f.sheetBlown || !!f.mirrorCovered || !!f.rescued;   // loaded with the mirror open: no sheet on it
  solid(L, MX, MZ, 1.5, 0.75);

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
  const flecks = [];
  for (let i = 0; i < 48; i++) {
    const m = put(L, boxG(0.07, 0.07, 0.07), mat({ color: 0xffffff, em: 1 }), MX, MY, MZ);
    flecks.push({ m, p: i / 48, a: rnd() * 6.28, s: 0.6 + rnd() * 0.8 });
  }
  // While it entrances her, the mirror flares like the Eye on the mountain: two rings of flame spikes
  // behind the frame, turning opposite ways and swelling with the song, and motes of light rising
  // round the princess. Drawn white, tinted the mirror's colours each frame.
  const flame = (seed, n, size) => {
    const m = put(L, planeG(size, size).translate(0, -size / 2, 0), mat({ map: flameRingTex(seed, n, "#ffffff", "#c8c8d8"), em: 1, alpha: 0.9, side: THREE.DoubleSide }), MX, MY, MZ - 0.45);
    m.visible = false; return m;
  };
  const flameOut = flame(7, 13, 3.0), flameIn = flame(31, 11, 2.2);
  flameIn.position.z += 0.04;
  const motes = [];
  for (let i = 0; i < 30; i++) {
    const m = put(L, boxG(0.05, 0.05, 0.05), mat({ color: 0xffffff, em: 1 }), 0, 0, 0);
    m.visible = false; motes.push({ m, y: rnd() * 2.2, a: rnd() * 6.28, r: 0.2 + rnd() * 0.5, s: 0.7 + rnd() * 0.6 });
  }
  let ent = 0;   // how entranced she is: 0 not at all, 1 deep in it

  // ---- the corridor, for the cutscene: built off to the side, out of sight of the storeroom ----
  const CX = 40, hall = new THREE.Group(); L.scene.add(hall);
  const inHall = (m) => { hall.attach(m); return m; };
  inHall(put(L, floorG(18, 3), mat({ map: T.wood, rep: [9, 1.5], color: 0x8a8a8a }), CX, 0, 0));
  inHall(put(L, planeG(18, 3), mat({ map: T.darkWall, rep: [12, 2] }), CX, 0, -1.5));
  const torches = [-6, -2, 2, 6].map((x) => {
    inHall(put(L, boxG(0.08, 0.4, 0.08), mat({ color: 0x2a2018 }), CX + x, 1.4, -1.42));
    return inHall(put(L, new THREE.ConeGeometry(0.1, 0.3, 5), mat({ color: 0xffa040, em: 1 }), CX + x, 1.85, -1.4));
  });
  castleBeetleSprite();
  const chasers = [0, 1].map((i) => { const c = addChar(L, "castleBeetle", CX - 11 - i * 1.2, 0.3 + i * 0.4, 1.1); c.speed = 1.6; return c; });
  let shot = "store";   // "hall" (the corridor), "store" (close on the mirror), or the normal room view

  // ---- Princess Nevira ----
  neviraSprites();
  const DOOR = [-w / 2 + 0.7, 1.2], SPOT = [0.55, -1.55], GLASS = [MX - 0.1, MZ + 0.62];
  const princess = addChar(L, "princess", ...(f.rescued ? [-1.4, 0.4] : SPOT), 1.15, {
    name: "Princess Nevira", stand: [-0.2, -0.8],
    say: () => f.rescued ? [["Nevira", "The tower's at the far end of the walls. Stay low, stay close. I have the key to its stair."]]
      : [["Dwarf", "Your Highness! Look at me! Not at the glass!"], ["", "She doesn't turn. She's smiling at something only she can see."]],
    use: { dustSheet: () => [["Dwarf", "Covering her won't help. It's the mirror that wants covering."]] },
  }, "Nevira");
  princess.speed = 2.6;
  if (f.rescued) { princess.body.material.uniforms.map.value = SPR.princessBright.tex; princess.follow = null; }

  // ---- the company: they come in after the cutscene ----
  const { knight, wizard } = company(L, {
    w: [-1.9, 0.5], o: [-1.0, 1.6],
    wSay: () => f.rescued ? [["Sir Wendeline", "Lead on, Your Highness. We're right behind you."]]
      : f.sheetBlown && !f.got_dustSheet ? [["Sir Wendeline", "The sheet? Stand back."],
        ["", "Sir Wendeline jumps, snatches the dust sheet off the wardrobe, and lands with a clank."], ...take("dustSheet"),
        ["Sir Wendeline", "Now cover that thing up. And don't look at it."]]
      : [["Sir Wendeline", "I've got hold of her skirts if it pulls any harder. Hurry, friend!"]],
    oSay: storeHint,
  });

  // phase: "cut" (the cutscene), "wait" (for the music to turn), "play" (the rescue).
  let phase = f.sheetBlown || f.rescued ? "play" : "cut";
  const crew = () => [L.player, knight, wizard];
  let hidden = phase !== "play";
  [knight, wizard].forEach((c) => { c.show = () => !hidden; c.body.userData.hot.show = () => !hidden; });
  princess.show = () => phase !== "cut" || shot === "store" || shot === "hall";
  L.portalPhase = () => phase;

  // Two cutscene shots: the corridor, and close on the mirror.
  cam(L, [-1.6, 1.6, 1.7], [MX - 0.5, MY - 0.45, MZ], 50, () => phase === "cut" && shot === "store");
  cam(L, [CX - 3, 1.3, 4.6], [CX + 0.5, 0.35, -0.6], 52, () => phase === "cut" && shot === "hall");
  L.cams.unshift(L.cams.pop()); L.cams.unshift(L.cams.pop());

  // How far open the mirror is: 0 asleep, 1 wide open. It eases toward `target`.
  let open = f.sheetBlown && !f.rescued ? 1 : 0, target = open, swirlT = 0;
  // How far the mirror has pulled her: 0 on her feet, 1 at the glass. Wendeline grabs her at 1.
  let pull = 0, pullDur = 75, saves = 0;
  L.portal = () => ({ open, target, phase, pull, shot, ent });   // for tests

  // ---- the cutscene ----
  L.onEnter = () => f.rescued ? [["", "The storeroom. The mirror stands under its sheet, humming to itself."]]
    : f.sheetBlown ? [["", "The storeroom. The mirror is wide open, and it has the princess."]] : [
    () => { shot = "hall"; princess.pos.set(CX - 8, 0.2); princess.target = V2(CX + 9, 0.2); chasers.forEach((c, i) => { c.pos.set(CX - 11 - i * 1.2, 0.3 + i * 0.4); c.target = V2(CX + 9, 0.3); }); },
    ["", "Meanwhile, deeper in the castle."],
    ["", "Princess Nevira runs, skirts bunched in both fists, down a corridor of guttering torches."],
    ["Nevira", "Click, click, click. They're on every stair!"],
    ["", "Behind her, black shells scrape round the corner."],
    () => { shot = "store"; princess.pos.set(...DOOR); princess.target = V2(-0.6, 0.2); },
    ["", "A storeroom at the top of the back stair. She slips inside and pulls the door shut behind her."],
    ["Nevira", "Crates. Dust sheets. Somewhere to hide..."],
    () => { princess.target = V2(...SPOT); },
    ["", "Under one of the dust sheets, something is humming. Softly. Sweetly. As if it knows her name."],
    () => { cover.visible = false; target = 0.12; },
    ["", "She pulls the sheet away. A tall mirror, ringed with crystal spikes."],
    ["", "In the glass, her reflection smiles at her. She can't look away."],
    ["Nevira", "...Oh. How beautiful."],
    () => startWait(),
  ];

  // The company bursts in when the music turns: the start of the song's second section (0:54).
  // If she got there late, the next strong beat does it; with no music, a short pause.
  const SHIFT = 54, LATE = 151;   // the music turns at 0:54; the song winds down at 2:31
  let waitT = 0, waitFor = 2;
  const live = () => SONG_MAPS[8] && MUSIC.ch === 8 && !MUSIC.next && !MUSIC.el.paused && MUSIC.el.currentTime > 0;
  const songT = () => live() ? MUSIC.el.currentTime : -1;
  function startWait() {
    phase = "wait"; waitT = 0; busy = true;
    const t = songT();
    waitFor = t < 0 ? 2.5 : t < SHIFT ? SHIFT - t + 2.5 : 5;
    if (t >= 0 && t < SHIFT - 8) watchEarly();
  }
  // Early: the party comes in while the mirror is still only humming, and watches it draw her in,
  // flabbergasted, until the music turns and the mirror wakes properly.
  let wakeWaiting = false;
  function watchEarly() {
    L.burstBy = "early";
    phase = "watch"; hidden = false; shot = "room"; busy = false;
    crew().forEach((c, i) => { c.pos.set(DOOR[0], DOOR[1] + i * 0.25); c.target = null; });
    L.player.target = V2(-0.3, -0.4); knight.target = V2(-1.9, 0.5); wizard.target = V2(-1.0, 1.6);
    target = 0.35;
    say([["", "BANG. The door flies open, and in tumble the dwarf, Sir Wendeline and Orrin."],
      ["Dwarf", "Your Highness? We heard..."],
      ["", "The princess doesn't turn. She's gazing into the mirror, and the mirror is gazing back."],
      ["Sir Wendeline", "Is she... floating? Her feet aren't touching the floor!"],
      ["Dwarf", "Great granite grandmothers. Look at the glass. It's breathing."],
      ["Orrin", "Fascinating. Absolutely fascinating. Nobody touch anything."],
      ["Sir Wendeline", "Fascinating? It's eating the princess, Orrin!"],
      ["Orrin", "Slowly. It's eating her slowly. That's the fascinating part."],
      ["Dwarf", "Do something!"],
      ["Orrin", "I am doing something. I'm watching."]]);
  }
  function wake() {
    wakeWaiting = false; phase = "play"; busy = false;
    say([["", "Then the music turns, and the mirror flares."],
      () => { target = 1; f.sheetBlown = true; save(); startPull(); },
      ["", "Colours pour out of the glass, and a wind with them. It whips the dust sheet up onto the old wardrobe."],
      ["", "The princess drifts toward the glass, faster now."],
      ["Sir Wendeline", "It's pulling her in!"],
      ["Orrin", "Don't look into it! Whatever you do, don't look into the glass!"]]);
  }
  L.onSection = (i, s) => {
    if (Math.abs(s.t - SHIFT) >= 2) return;
    if (phase === "wait") burstIn("section");
    else if (phase === "watch") wakeWaiting = true;
  };
  L.onHit = (i) => { if (phase === "wait" && songT() > SHIFT && waitT > 1.5 && i % 4 === 0) burstIn("hit"); };
  function burstIn(by) {
    if (phase !== "wait") return;
    L.burstBy = by;   // for tests: what the entrance landed on
    phase = "play"; hidden = false; busy = false; shot = "room";
    crew().forEach((c, i) => { c.pos.set(DOOR[0], DOOR[1] + i * 0.25); c.target = null; });
    L.player.target = V2(-0.3, -0.4); knight.target = V2(-1.9, 0.5); wizard.target = V2(-1.0, 1.6);
    say([["", "BANG. The door flies open, and in tumble the dwarf, Sir Wendeline and Orrin."],
      ["Dwarf", "Your Highness? We heard..."],
      () => { target = 1; f.sheetBlown = true; save(); startPull(); },
      ["", "The mirror flares. Colours pour out of the glass, and a wind with them."],
      ["", "The wind whips the dust sheet off the floor and flings it up onto the old wardrobe."],
      ["", "And the princess rises onto her toes, and drifts, one slow step at a time, toward the glass."],
      ["Sir Wendeline", "It's pulling her in!"],
      ["Orrin", "Don't look into it! Whatever you do, don't look into the glass!"]]);
  }
  function startPull() {
    const t = songT();
    pullDur = (t > 0 && t < LATE - 30 ? LATE - t : 60) / (1 - pull);   // reach the glass as the song winds down
  }

  // ---- the puzzle: get the sheet back over the glass, without looking ----
  function touchMirror() {
    if (has("dustSheet")) return coverMirror();
    return [["", "The dwarf steps toward the mirror. The colours pull at his beard, his hood, his eyes..."],
      ["", "Sir Wendeline hauls him back by the collar."],
      ["Sir Wendeline", "Not with your bare hands, friend. Cover it!"]];
  }
  function coverMirror() {
    if (f.rescued) return [["Dwarf", "It's covered. It can stay covered."]];
    if (!f.lookedIn) return [["", "The dwarf marches up to the mirror with the sheet held high, and looks. Just for a moment."],
      ["", "His reflection smiles at him. It's wearing a crown. He forgets what his arms are for."],
      () => { f.lookedIn = true; save(); },
      ["", "Sir Wendeline grabs him by the hood and yanks him back."],
      ["Sir Wendeline", "Don't look at it!"],
      ["Orrin", "Shut your eyes, dwarf. Go by the hum. It hums in time with the music."]];
    return [{ choices: [
      ["Shut your eyes, go by the hum", () => freeHer()],
      ["Be quick, and don't look", () => [["", "The dwarf tries very hard not to look. He looks."],
        ["", "Sir Wendeline yanks him back again."], ["Orrin", "Eyes SHUT, dwarf. Follow the hum."]]],
    ] }];
  }
  function freeHer() {
    return [["", "Eyes squeezed shut, the dwarf follows the hum. One step on the beat. Another."],
      ["", "The hum fills his head. He lifts the sheet, and throws it over the glass."],
      () => { remove("dustSheet"); cover.visible = true; target = 0; pull = 0; f.mirrorCovered = true; save(); },
      ["", "The colours snap back into the mirror like a door slamming. The hum stops."],
      ["", "Princess Nevira drops to the floor, and blinks, as if she's just woken up."],
      () => { princess.body.material.uniforms.map.value = SPR.princessBright.tex; },
      ["", "Her dress has kept some of the mirror's colours: blue and pink and gold."],
      ["Nevira", "I couldn't look away. It was showing me... me. But not me."],
      ["Nevira", "Who are you?"],
      ["Dwarf", "A hill dwarf, Your Highness. We came to warn the castle, and to light the balefire."],
      ["Nevira", "The balefire? Then you need the tower, at the far end of the walls."],
      ["Nevira", "The walls are crawling with orcs tonight. But I know every shadow up there."],
      ["Nevira", "And the tower stair is always locked. But I have the key. Come on, I'll take you."],
      ["Sir Wendeline", "Lead the way, Your Highness."],
      ["Nevira", "Nevira. Just Nevira. Now stay low, and keep up."],
      ["Orrin", "...A pity to cover it up. Such lovely colours."],
      ["Sir Wendeline", "Orrin!"], ["Orrin", "For her, I mean. For her."],
      () => { f.rescued = true; save(); renderExits(); princess.target = V2(w / 2 - 1.2, 1.2); }];
  }
  // Coming back: the mirror under its sheet, still humming.
  function coveredBonus() {
    return [["", "The mirror stands under its dust sheet, humming quietly to itself."],
      { choices: [
        ["Peek under the sheet", () => [["", "The dwarf lifts one corner, an inch, and peeks with one eye."],
          ["", "His reflection is wearing a crown. It winks."], ["Dwarf", "Nope."], flag("peekedMirror")]],
        ["Knock on it", () => [["", "Knock, knock, on the glass through the sheet."],
          ["", "From inside the mirror, very faintly: knock, knock."], ["Dwarf", "...I'm not answering that."], flag("knockedMirror")]],
        ["Leave it be", () => [["Dwarf", "Best not."]]],
      ] }];
  }
  // If she reaches the glass before the sheet goes back on, Wendeline catches her.
  function caught() {
    saves++; pull = 0.3; pullDur = 40;
    if (!talking()) say([["", "The princess is at the glass, one hand on it, and the colours are climbing her arm."],
      ["", "Sir Wendeline dives, catches her round the waist, and drags her back."],
      ["Sir Wendeline", "I can't hold her forever! The sheet, friend!"]]);
  }
  // The song winds down: Orrin hurries them along.
  L.cues = [[LATE, () => { if (phase === "play" && !f.rescued && !talking()) say([["Orrin", "The song is ending, dwarf! The sheet! Now!"]]); }]];

  // ---- light and colour ----
  const base = { amb: new THREE.Color(0x707070), dir: new THREE.Color(0x505050), fog: new THREE.Color(0x080808) };
  const col = new THREE.Color(), tmp = new THREE.Color();
  const per = 60 / ((SONG_MAPS[8] && SONG_MAPS[8].bpm) || 108);
  L.update = (t, dt) => {
    if (L.player) L.player.show = () => !hidden;
    hall.visible = phase === "cut" && shot === "hall";
    chasers.forEach((c) => (c.root.visible = hall.visible));
    torches.forEach((m, i) => m.scale.set(1, 0.8 + Math.sin(t * 9 + i * 2) * 0.25, 1));
    if (!f.sheetBlown && phase !== "play") cover.visible = cover.visible && true;
    if (f.mirrorCovered || f.rescued) cover.visible = true;
    sheetUp.visible = !!f.sheetBlown && !f.got_dustSheet;
    flap.rotation.x = Math.sin(t * 7) * 0.4 * open;
    if (phase === "wait") { waitT += dt; if (waitT > waitFor) burstIn("fallback"); }
    if (phase === "watch") {
      waitT += dt;
      if (waitT > waitFor) wakeWaiting = true;
      if (wakeWaiting && !talking()) wake();
      // Drawn in, ever so slowly, while they watch.
      pull = Math.min(0.2, pull + dt / 150);
      princess.target = null;
      princess.pos.set(SPOT[0] + (GLASS[0] - SPOT[0]) * pull, SPOT[1] + (GLASS[1] - SPOT[1]) * pull);
      princess.yOff = pull * 0.6 + Math.sin(t * 2) * 0.03;
    }

    // The pull: she drifts toward the glass, rising and shrinking a little, until the sheet goes on.
    const pulling = phase === "play" && !!f.sheetBlown && !f.rescued && !f.mirrorCovered;
    if (pulling) {
      if (!talking() || pull < 0.95) pull = Math.min(1, pull + dt / pullDur);
      if (pull >= 1) caught();
      princess.target = null;
      princess.pos.set(SPOT[0] + (GLASS[0] - SPOT[0]) * pull, SPOT[1] + (GLASS[1] - SPOT[1]) * pull);
      princess.yOff = pull * 0.35 + Math.sin(t * 2) * 0.03; princess.scaleMul = 1 - pull * 0.3;
    } else if (phase === "play") { princess.yOff = 0; princess.scaleMul = 1; }
    if (f.rescued && !princess.target && !princess.follow && L.player) princess.follow = L.player;

    open += Math.sign(target - open) * Math.min(Math.abs(target - open), dt * (target === 0 ? 1.5 : phase === "cut" ? 0.3 : 0.4));
    swirlT += dt;
    const on = SONG.ch === 8 && SONG.t > 0;
    const beat = on ? SONG.beat : (t / per) % 1;
    const pulse = Math.pow(1 - beat, 3) * (0.5 + 0.5 * (on ? SONG.energy : 0.6));
    const o = open, glow = Math.min(1, o * 1.4);
    glassM.uniforms.uColor.value.setRGB(0.6 + o * 0.4, 0.66, 0.75);

    swirl.visible = o > 0.02 && !cover.visible;
    swirlM.uniforms.uT.value = haloM.uniforms.uT.value = swirlT;
    swirlM.uniforms.uOpen.value = 0.3 + o * 1.4 + pulse * 0.05;
    swirlM.uniforms.uPulse.value = haloM.uniforms.uPulse.value = pulse * glow;
    halo.visible = o > 0.2;
    haloM.uniforms.uOpen.value = Math.max(0, (o - 0.2) / 0.8) * (0.95 + pulse * 0.08);
    halo.scale.setScalar(0.6 + o * 0.5 + pulse * 0.04 * o);
    halo.rotation.z = swirlT * 0.1;
    spikes.forEach((s, i) => {
      const u = s.material.uniforms;
      if (o > 0.01) { col.setHSL((swirlT * 0.4 + i / spikes.length) % 1, 1, 0.6 + 0.2 * pulse); u.uColor.value.copy(col); u.uEm.value = 1; }
      else { u.uColor.value.set(0xd8f0ff); u.uEm.value = 0.7; }
      s.position.z = -0.18 + (o > 0.3 ? Math.sin(t * 60 + i) * 0.01 : 0);
    });
    const fl = Math.max(0, (o - 0.4) / 0.6);
    flecks.forEach((k) => {
      k.m.visible = fl > 0;
      if (!fl) return;
      k.p = (k.p + dt * 0.12 * k.s) % 1;
      const r = 0.2 + k.p * 3.2 * fl, a = k.a + k.p * 7 + swirlT * 0.6;
      k.m.position.set(MX + Math.cos(a) * r, MY + Math.sin(a) * r * 0.55, MZ + 0.2 + k.p * 3.6);
      k.m.rotation.set(t * 3 * k.s, t * 2, 0);
      col.setHSL((k.a / 6.28 + t * 0.2 + k.p) % 1, 1, 0.6); k.m.material.uniforms.uColor.value.copy(col);
    });

    // The Eye's flames, while she's held by the glass. They grow as she's drawn in, and go when it's covered.
    const gazing = !cover.visible && !f.rescued && !f.mirrorCovered;
    ent += ((gazing ? Math.min(1, 0.35 + Math.max(o, pull) * 0.65) : 0) - ent) * Math.min(1, dt * (gazing ? 0.8 : 3));
    const swell = 0.92 + (on ? SONG.energy : 0.5) * 0.16 + Math.sin(t * 1.3) * 0.02 + pulse * 0.05;
    [[flameOut, 0.08, 0], [flameIn, -0.12, 0.5]].forEach(([m, spin, dh], i) => {
      m.visible = ent > 0.02;
      if (!m.visible) return;
      m.rotation.z = swirlT * spin * (1 + ent);
      m.scale.setScalar(swell * (0.65 + ent * 0.35) * (1 + i * 0.05 * Math.sin(t * 2)));
      col.setHSL((swirlT * 0.12 + dh) % 1, 0.85, 0.55 + 0.15 * pulse);
      m.material.uniforms.uColor.value.copy(col); m.material.uniforms.uAlpha.value = Math.min(0.95, ent * 1.1);
    });
    const pz = princess.pos;
    motes.forEach((k, i) => {
      k.m.visible = ent > 0.05 && shot !== "hall";
      if (!k.m.visible) return;
      k.y += dt * k.s * (0.3 + ent * 0.5 + pull * 1.2);
      if (k.y > 2.2) { k.y = 0; k.a = rnd() * 6.28; }
      const a = k.a + k.y * 1.5;
      k.m.position.set(pz.x + Math.cos(a) * k.r, k.y, pz.y + Math.sin(a) * k.r * 0.6);
      col.setHSL((swirlT * 0.2 + i / motes.length) % 1, 1, 0.7); k.m.material.uniforms.uColor.value.copy(col);
    });

    // Colour floods the room while the mirror is open, beating with the song.
    const k = Math.min(1, Math.max(0, (o - 0.15) / 0.7));
    if (k > 0 && !hall.visible) {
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
    } else if (o < 0.15 && L.wasColour) applyLight(L);
    L.wasColour = k > 0;
  };
});
sceneGoal("princessRoom", () => {
  const f = S.flags;
  if (f.rescued) return "Follow Princess Nevira out onto the walls, toward the tower.";
  if (f.lookedIn && has("dustSheet")) return "Cover the mirror without looking at it.";
  if (has("dustSheet")) return "Throw the sheet back over the mirror.";
  if (f.sheetBlown) return "Cover the mirror again before it takes her. The sheet blew onto the wardrobe.";
  return "Find the princess.";
});
solvedRoom("princessRoom", () => S.flags.rescued,
  [["", "The storeroom is quiet. Under its dust sheet, the mirror hums to itself."],
    ["Nevira", "I'd rather not stay long, if it's all the same to you."]],
  [["Dwarf", "Still humming."]]);

checkpoint("Ch VII: under the walls, with the mallet", "castleWalls", {}, ["mallet"]);
checkpoint("Ch VII: the sentry came looking", "castleWalls", { triedGate: 1, sawHatch: 1, triedClang: 1 }, ["mallet"]);
checkpoint("Ch VII: sheet over the latch", "castleWalls", { got_sheet: 1, hatchMuffled: 1 }, ["mallet"]);
checkpoint("Ch VII: hatch open", "castleWalls", { hatchOpen: 1, hatchMuffled: 0 }, ["mallet"]);
checkpoint("Ch VII: inside, alone", "castleStair", { back_castleWalls: 1 }, ["mallet"]);
checkpoint("Ch VII: the others let in", "castleStair", { posternOpen: 1, companyIn: 1, readSlate: 1 }, ["mallet"]);
checkpoint("Ch VII: the servants warned", "castleStair", { warnedServants: 1, heardPrincess: 1 }, ["mallet"]);
checkpoint("Ch VIII: the mirror has her", "princessRoom", { princessDoor: 1, sheetBlown: 1 }, ["mallet"]);
checkpoint("Ch VIII: got the sheet back", "princessRoom", { got_dustSheet: 1, lookedIn: 1 }, ["mallet", "dustSheet"]);
checkpoint("Ch VIII: Nevira freed", "princessRoom", { mirrorCovered: 1, rescued: 1 }, ["mallet"]);
checkpoint("Ch VIII: back in the storeroom", "princessRoom", { back_princessRoom: 1 }, ["mallet"]);
checkpoint("Ch VII: back in the passage", "castleStair", { back_castleStair: 1 }, ["mallet"]);
checkpoint("Ch VII: back under the walls", "castleWalls", {}, ["mallet"]);
