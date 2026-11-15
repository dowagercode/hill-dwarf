// 130-raccoon-keep.js: Chapter XII, Raccoon Bandits Have Occupied the Abandoned Keep.
// The end of the first long road (the album ends here; the EP starts at Akalea).
// The puzzle: raccoons can't resist anything shiny.
//   1. Take the old shield off the wall. It's black with tarnish, and the raccoons call it junk.
//   2. Scrub it with wet grit from the rain barrel: now it shines.
//   3. Stand in the moonlight that falls through the broken roof and catch it with the shield.
//      A spot of light dances across the floor and out of the door, and every raccoon runs after it.
// Then a breather: the company sits by the fire, looks back on the road so far, and sleeps till dawn.
// Coming back: morning sun through the roof, the fire gone to ash, and one little raccoon who came
// back for the loot. Flash the shield for it and it plays.

Object.assign(ITEMS, {
  oldShield: ["🛡️", "Tarnished shield"],
  brightShield: ["🪞", "Polished shield"],
});

function keepHint() {
  const f = S.flags;
  if (f.back_keep) return [["Orrin", "The highway runs south, through the woods. Merchants, mules, and mud. Lovely."]];
  if (f.rested) return [["Orrin", "Halfway, dwarf. The rest of the road is still ahead of us."]];
  if (f.raccoonsGone) return [["Orrin", "Sit by the fire. We've earned it. Even I have."]];
  if (has("brightShield")) return [["Orrin", "Now it shines. But nothing shines in the dark. It needs a light to catch."]];
  if (has("oldShield")) return [["Orrin", "Too dirty to catch anything. Scrub it. Water and grit, the way your grandmother did the pots."]];
  return [["Orrin", "Raccoons can't resist anything shiny. Look at that pile."], ["Orrin", "Now look up."]];
}

// ---- outside first: the Keep Gate (same song as the keep, so it runs on inside) ----
approachScene("keepGate", {
  ch: 12, name: "The Keep Gate", floor: "grass", floorColor: 0x6a7a9a,
  back: ["fogMoor", "moors"],
  inside: ["keep", "Into the keep"], door: [-0.4, -2.9],
  light: { amb: 0x5a6888, dir: [-0.3, -1, -0.5], dirCol: 0x7a90c0, pts: [[[-0.4, 1.2, -2.4], 0xffa050, 3]] },
  fog: [0x34425e, 5, 22],
  goal: ["Go into the keep.", "Go into the keep."],
  onEnter: [["", "Out of the fog at last: an old keep, half fallen down. Shelter, at least."],
    ["", "Little eyes glint in the arrow slits. Something giggles, and something else shushes it."],
    ["Sir Wendeline", "Someone's at home. Several someones. Small ones."]],
  first: [["", "The dwarf knocks. Silence. Then a lot of whispering. Then the door swings open, and nobody is behind it."],
    ["Orrin", "That's an invitation, or a trap. With raccoons, it's usually both."]],
}, (L) => {
  const f = S.flags;
  const stone = mat({ map: T.stone, color: 0x70707a, rep: [4, 3] });
  // The keep: a squat block with one broken tower.
  put(L, boxG(7, 3.6, 2.2), stone, -0.4, 0, -4.4);
  put(L, boxG(1.8, 5.2, 1.8), stone, -3.4, 0, -4.3);
  put(L, boxG(1.8, 1.2, 1.8), stone, 2.6, 3.6, -4.3, 0.3);
  for (let x = -3.6; x <= 2.8; x += 0.8) put(L, boxG(0.45, 0.45, 2.2), stone, x, 3.6, -4.4);
  scatter(L, 7, [-6, 6, -3.2, -2.4], (x, z) => { if (Math.abs(x + 0.4) > 1.2) put(L, boxG(0.4 + rnd() * 0.4, 0.25 + rnd() * 0.3, 0.4), stone, x, 0, z, rnd() * 3); });
  put(L, planeG(1.1, 1.9), mat({ map: doorTex("#1a1612", "#4a3a2a") }), -0.4, 0, -3.28);
  // Arrow slits, with eyes that blink.
  const slitM = mat({ color: 0x08080a }), eyeM = mat({ color: 0xfff0a0, em: 1 });
  const eyes = [];
  [[-2.6, 2.2], [-1.2, 2.5], [0.6, 2.3], [1.9, 2.6], [-3.4, 3.8]].forEach(([x, y]) => {
    put(L, planeG(0.16, 0.5), slitM, x, y - 0.25, x < -3 ? -3.38 : -3.28);
    eyes.push([-0.03, 0.03].map((dx) => put(L, boxG(0.03, 0.03, 0.02), eyeM, x + dx, y + 0.05, -3.24)));
  });
  clickSpot(L, -0.4, 2.4, -3.3, 5, 1.0, 0.3, {
    name: "Arrow slits",
    say: [["", "Two little eyes blink in a dark slit. Then two more. Then they're gone."], ["Dwarf", "I saw you. I can see you seeing me."]],
    stand: [-0.4, -1.8],
  });
  // A washing line of stolen socks between the tower and a post.
  const line = group(L, 3.4, 0, -2.7, 0, {
    name: "Washing line",
    say: [["", "Socks. Dozens of socks, and not one pair that matches. And a single lace glove."], ["Sir Wendeline", "That's my other sock! I lost it in the tavern!"]],
    stand: [3.2, -1.8],
  });
  put(L, boxG(0.08, 1.6, 0.08), mat({ map: T.wood }), 1.4, 0, 0, 0, null, line);
  put(L, boxG(2.8, 0.02, 0.02), mat({ color: 0x8a7a6a }), 0, 1.5, 0, 0, null, line);
  const socks = [-1.2, -0.7, -0.2, 0.3, 0.8].map((x, i) => put(L, boxG(0.12, 0.3, 0.03), mat({ color: [0xc03030, 0x3050c0, 0xe0e0d0, 0x30a050, 0xc0a020][i] }), x, 1.2, 0, 0, null, line));
  // Little hand-shaped tracks leading to the door.
  const track = mat({ color: 0x2a2a30 });
  for (let k = 0; k < 9; k++) put(L, floorG(0.07, 0.07, 1, 1), track, -0.4 + Math.sin(k) * 0.3, 0.012, 2 - k * 0.45);
  clickSpot(L, -0.4, 0, 0.2, 0.9, 0.2, 3.6, {
    name: "Little tracks",
    say: [["", "Tracks in the mud, like tiny hands. Lots of them, going in. None coming out."]],
    stand: [0.4, 0.4],
  });

  company(L, {
    w: [-2.0, 2.5], o: [3.0, 1.0],
    wSay: () => [["Sir Wendeline", "Bandits, is it? I've dealt with bandits. Never with small furry ones."]],
    oSay: () => [["Orrin", "Raccoons can't resist anything shiny. Remember that, in there."]],
  });

  let blink = 0;
  L.cues = [[59, () => { blink = 1.2; }]];
  L.update = (t, dt) => {
    blink = Math.max(0, blink - dt);
    eyes.forEach((pair, i) => pair.forEach((m) => { m.visible = blink > 0 ? blink % 0.4 < 0.2 : Math.sin(t * 0.7 + i * 2.1) > -0.2; }));
    socks.forEach((m, i) => { m.rotation.z = Math.sin(t * 1.5 + i) * 0.15; });
  };
});

chapterRoom("keep", {
  ch: 12, name: "The Abandoned Keep", w: 11, d: 7, h: 3.6,
  wall: "stone", floor: "stone", ceil: 0x0a0a0c,
  back: ["keepGate", "keep gate"], next: ["highway", "merchants' highway"],
  nextOpen: () => !!S.flags.rested,
  nextLocked: [["Dwarf", "Out there again? Not tonight. Not before I've sat down."]],
  light: { amb: 0x585460, dir: [0.3, -1, -0.3], dirCol: 0x403c48, pts: [[[1.4, 1.2, -1.6], 0xffa050, 5], [[-1.8, 2.5, -0.4], 0x9ab0e0, 3]] },
  fog: [0x0a0a0c, 8, 20],
  goal: "Drive the raccoon bandits out of the keep.",
  onEnter: [["", "Inside the old keep. Shelter at last. But someone has already moved in."],
    ["Raccoon bandit", "Oi! This is OUR keep. Finders keepers."]],
}, (L, R) => {
  const f = S.flags;
  const V2 = (x, z) => new THREE.Vector2(x, z);
  const BEAM = [-1.8, -0.4], DOOR = [-5.2, 1.2];

  // ---- night, then dawn after the rest, then a sunny morning when he comes back ----
  const night = L.light, nightFog = L.fog;
  const dawn = { amb: 0x8a7a70, dir: [0.4, -1, -0.3], dirCol: 0xc89060, pts: [[[1.4, 1.2, -1.6], 0xffa050, 6], [[-1.8, 2.5, -0.4], 0xffd8a0, 4]] };
  const day = { amb: 0x9a948a, dir: [0.4, -1, -0.3], dirCol: 0xd8b888, pts: [[[-1.8, 2.5, -0.4], 0xfff0c0, 5]] };
  const morning = () => !!f.rested;
  Object.defineProperty(L, "light", { get: () => f.back_keep ? day : morning() ? dawn : night, configurable: true });
  Object.defineProperty(L, "fog", { get: () => morning() ? [0x2a2420, 9, 22] : nightFog, configurable: true });
  Object.defineProperty(L, "bg", { get: () => L.fog[0], configurable: true });

  // Fallen stones and a pile of stolen things.
  scatter(L, 8, [-5, 5, -3.2, -2.4], (x, z) => put(L, boxG(0.5 + rnd() * 0.5, 0.3 + rnd() * 0.4, 0.5), mat({ map: T.stone, color: 0x707070 }), x, 0, z, rnd() * 3));
  const loot = group(L, 0, 0, -2.2, 0, {
    name: "Pile of loot",
    say: () => f.raccoonsGone ? [["Dwarf", "They left it all behind. Spoons, buttons, a tiara, somebody's false teeth."], ["Dwarf", "I'll not touch it. Finders keepers, I suppose."]]
      : [["Dwarf", "Spoons. Buttons. A tiara. Somebody's false teeth. Raccoons will steal anything shiny."]],
    stand: [0, -1.2],
  });
  put(L, new THREE.ConeGeometry(0.8, 0.6, 7).translate(0, 0.3, 0), mat({ color: 0xc8a840, em: 0.3 }), 0, 0, 0, 0, null, loot);
  solidCircle(L, 0, -2.2, 0.6);
  [[-0.3, 0.45, 0.2, 0xe8e8f0], [0.25, 0.4, -0.1, 0xd0b050], [0.05, 0.6, 0.05, 0xf0d070]].forEach(([x, y, z, c]) =>
    put(L, boxG(0.12, 0.04, 0.08), mat({ color: c, em: 0.5 }), x, y, z, x * 4, null, loot));

  // ---- the raccoons' little fire, which becomes the company's campfire ----
  const camp = group(L, 1.4, 0, -1.6, 0, {
    name: "The fire", stand: [1.4, -0.6],
    say: () => f.back_keep ? [["Dwarf", "Cold ash. Still smells of a good night, though."]]
      : f.rested ? [["Dwarf", "Burned down to embers. Best fire I've sat by since the tavern."]]
      : f.raccoonsGone ? restScene()
      : [["Raccoon bandit", "Our fire! Ours! Warm your own hands."]],
  });
  solidCircle(L, 1.4, -1.6, 0.5);   // the fire
  const ring = mat({ map: T.stone, color: 0x8a8278 });
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; put(L, boxG(0.2, 0.14, 0.16), ring, Math.cos(a) * 0.42, 0, Math.sin(a) * 0.42, -a, null, camp); }
  const logs = [0.4, -0.5, 1.6].map((a) => put(L, new THREE.CylinderGeometry(0.05, 0.05, 0.7, 5).rotateZ(Math.PI / 2), mat({ color: 0x3a2414 }), 0, 0.06, 0, a, null, camp));
  const flame = put(L, new THREE.ConeGeometry(0.2, 0.4, 5).translate(0, 0.2, 0), mat({ color: 0xff8a2a, em: 1 }), 0, 0.02, 0, 0, null, camp);
  const flame2 = put(L, new THREE.ConeGeometry(0.12, 0.3, 5).translate(0, 0.15, 0), mat({ color: 0xffd060, em: 1 }), 0.06, 0.02, 0.05, 0, null, camp);
  const ash = put(L, new THREE.CylinderGeometry(0.3, 0.34, 0.05, 7), mat({ color: 0x4a4440 }), 0, 0, 0, 0, null, camp);

  // ---- the hole in the roof, and the moonlight (or sunlight) falling through it ----
  const skyM = mat({ color: 0x8090c0, em: 1 });
  put(L, planeG(1.0, 1.0).rotateX(Math.PI / 2), skyM, BEAM[0], 3.59, BEAM[1] - 0.5);
  const beamM = mat({ color: 0xb8c8f0, em: 1, alpha: 0.14 }), patchM = mat({ color: 0xc8d4f0, em: 1, alpha: 0.4 });
  put(L, boxG(0.9, 3.6, 0.9), beamM, BEAM[0], 0, BEAM[1] - 0.25, 0.1);
  put(L, floorG(1.0, 1.0, 1, 1), patchM, BEAM[0], 0.015, BEAM[1]);
  put(L, boxG(1.0, 0.05, 1.0), mat({ color: 0, alpha: 0.001 }), BEAM[0], 0.01, BEAM[1], 0, {
    get name() { return morning() ? "Sunlight" : "Moonlight"; },
    stand: [BEAM[0], BEAM[1] + 0.2],
    say: () => morning() ? [["Dwarf", "Sun through the roof. Warm on the beard."]]
      : [["", "Moonlight falls through a hole in the roof, in one bright square on the floor."], ["Dwarf", "The moon's followed us all the way from the moors."]],
    use: {
      oldShield: () => [["", "The dwarf holds the shield up in the moonlight. The light just sits on it, dull and grey."],
        ["Dwarf", "Too dirty to shine."], flag("triedShield")],
      brightShield: () => chase(),
      mallet: () => [["Dwarf", "You can't hit moonlight. I've tried. Long story."]],
    },
  });
  // The spot of light the shield throws, that the raccoons chase.
  const spot = put(L, new THREE.CircleGeometry(0.22, 10).rotateX(-Math.PI / 2), mat({ color: 0xf0f4ff, em: 1, alpha: 0.85 }), BEAM[0], 0.03, BEAM[1]);
  spot.visible = false;
  let spotPath = null, spotT = 0;

  // ---- the old shield on the wall; after the chase he hangs it back up, polished ----
  const shieldTex = (dull) => C(24, 24, (x) => {
    x.fillStyle = dull ? "#5a5448" : "#d8dce4"; x.beginPath(); x.arc(12, 12, 11, 0, Math.PI * 2); x.fill();
    x.strokeStyle = dull ? "#7a6a4a" : "#8a8e98"; x.lineWidth = 2; x.stroke();
    x.fillStyle = dull ? "#2a2824" : "#f8f8ff"; x.beginPath(); x.arc(12, 12, 3, 0, Math.PI * 2); x.fill();
    if (dull) noise(x, 24, 24, ["#4a4436", "#3e3a2e", "#6a5a3a"], 90);
    else { x.fillStyle = "#ffffff"; x.fillRect(6, 6, 3, 2); }
  }, false);
  onWall(L, "back", R, shieldTex(true), 0.9, 0.9, -3.4, 1.3, {
    name: "Old shield", show: () => !f.got_oldShield, stand: [-3.4, -1.4],
    say: () => [["", "A round shield, black with tarnish. Nobody's polished it in a hundred years."],
      ["Raccoon bandit", "Take it. It's junk. We only keep the good stuff."], ...take("oldShield")],
  });
  let kitPlay = 0;
  onWall(L, "back", R, shieldTex(false), 0.9, 0.9, -3.4, 1.3, {
    name: "Polished shield", show: () => !!f.raccoonsGone, stand: [-3.4, -1.4],
    say: () => !f.back_keep ? [["Dwarf", "Back on the wall where it belongs. Shining, now."]]
      : [["", "The polished shield hangs on the wall, flashing in the sun."],
        { choices: [
          ["Flash it for the little one", () => [["", "The dwarf tips the shield. A spot of sunlight skips across the floor."],
            () => { kitPlay = 5; }, ["", "The little raccoon chases it round and round, and round, and falls over."],
            ["Raccoon bandit", "Again! Again!"],
            ...(f.kitGift ? [] : [["Raccoon bandit", "Here. For you. You look like you need them."],
              ["", "It drops something in the dwarf's hand. Somebody's false teeth."],
              ["Dwarf", "I have all my own teeth, thank you."],
              ["Sir Wendeline", "Take them. It's a present. It would be rude not to."], flag("kitGift")])]],
          ["Leave it", () => [["Dwarf", "Let it shine."]]],
        ] }],
  });

  // ---- the rain barrel, with grit at the bottom ----
  solidCircle(L, 4.3, -2.6, 0.4);   // the rain barrel
  const barrel = group(L, 4.3, 0, -2.6, 0, {
    name: "Rain barrel", stand: [3.8, -1.6],
    say: [["", "A barrel under a crack in the wall, full of rainwater. There's a layer of wet grit at the bottom."]],
    use: {
      oldShield: () => [["", "The dwarf scoops up a fistful of wet grit and scrubs. Round and round, and round."],
        ["", "The black comes off in flakes. Under it, silver."],
        () => remove("oldShield"), ...take("brightShield"),
        ["Dwarf", "I can see my own beard in it. Handsome beard."]],
      brightShield: () => [["Dwarf", "Any cleaner and it'll wear through."]],
      mallet: () => [["", "Bonk. The barrel answers with a deep, wet bonk."]],
    },
  });
  put(L, new THREE.CylinderGeometry(0.4, 0.36, 0.95, 9).translate(0, 0.475, 0), mat({ map: T.wood, color: 0x7a5a3a }), 0, 0, 0, 0, null, barrel);
  put(L, new THREE.CircleGeometry(0.37, 9).rotateX(-Math.PI / 2), mat({ color: 0x3a4a5a, em: 0.2, wave: 1 }), 0, 0.9, 0, 0, null, barrel);
  [0.2, 0.75].forEach((y) => put(L, new THREE.CylinderGeometry(0.41, 0.41, 0.05, 9, 1, true), mat({ color: 0x2a2420, side: THREE.DoubleSide }), 0, y, 0, 0, null, barrel));

  // ---- the raccoons ----
  if (!SPR.raccoon) pixelSprite("raccoon", [
    "..e.......e...",
    "..ee.....ee...",
    "..ggggggggg...",
    ".ggkkkgkkkgg..",
    ".gkwkkgkkwkg..",
    "..ggggwgggg...",
    "...gggnggg....",
    "...rrrrrrr....",
    "..rrrrrrrrr...",
    ".g.rrrrrrr.g..",
    "...ggggggg..t.",
    "...gg...gg.tt.",
    "...kk...kk.t..",
  ], { e: "#3a3a3a", g: "#8a8a8a", k: "#1a1a1a", w: "#f0f0f0", n: "#101010", r: "#7a2a2a", t: "#5a5a5a" });
  const lines = [
    [["Raccoon bandit", "No dwarves! Can't you read the sign? Oh. There's no sign. Well, NO DWARVES."]],
    [["Raccoon bandit", "We've got the high ground. And the snacks."]],
    [["Raccoon bandit", "Don't look at the loot. Stop looking at the loot."]],
  ];
  const raccoonUse = {
    oldShield: () => [["Raccoon bandit", "That? Dull. Rusty. Worthless. Take it away."]],
    brightShield: () => [["Raccoon bandit", "Ooh. Shiny. Wait, no. In the dark it's just a plate."]],
    mallet: () => [["Raccoon bandit", "You hit us, we bite you. Fair's fair."]],
  };
  let chasing = false;
  const gang = [[-0.9, -1.5], [2.6, -1.8], [3.8, 0.4]].map(([x, z], i) => {
    const c = addChar(L, "raccoon", x, z, 0.85, { name: "Raccoon bandit", say: lines[i], use: raccoonUse }, "Raccoon bandit");
    if (x > 0) c.face = -1;
    c.show = () => !f.raccoonsGone || (chasing && !c.out);
    return c;
  });

  // The one who came back, for the return visit.
  const kit = addChar(L, "raccoon", 0.7, -1.3, 0.65, {
    name: "Little raccoon", stand: [1.0, -0.6],
    say: () => [["Raccoon bandit", "I came back for the spoons. Don't tell the others."]],
    use: raccoonUse,
  }, "Raccoon bandit");
  kit.show = () => !!f.back_keep;

  // ---- the chase ----
  function chase() {
    return [["", "The dwarf steps into the moonlight and tips the polished shield."],
      () => { L.player.pos.set(BEAM[0], BEAM[1] + 0.2); L.player.target = null; spot.visible = true; spot.position.set(-0.6, 0.03, 0.4); },
      ["", "A spot of light leaps off it and lands on the floor. It wobbles. It glitters."],
      ["Raccoon bandit", "...Ooooh."],
      () => { gang.forEach((c, i) => { c.speed = 1.2; c.target = V2(-0.2 + i * 0.5, 0.2 + i * 0.3); }); },
      ["Raccoon bandit", "Shiny. Shiny! It's the shiniest thing I've ever seen!"],
      ["", "The dwarf tilts the shield, slowly, slowly, toward the door. The spot of light creeps after it."],
      () => {
        chasing = true; f.raccoonsGone = true; save();
        spotPath = [V2(-0.6, 0.4), V2(...DOOR)]; spotT = 0;
        gang.forEach((c, i) => { c.speed = 2.8 + i * 0.3; c.target = V2(DOOR[0] + 0.2, DOOR[1] + (i - 1) * 0.4); c.onArrive = () => { c.out = true; }; });
      },
      ["", "Out of the door it goes, into the night, and every raccoon in the keep goes tumbling after it."],
      ["Raccoon bandit", "Mine! No, mine! Get it! GET IT!"],
      () => { gang.forEach((c) => { c.out = true; }); chasing = false; spot.visible = false; remove("brightShield"); },
      () => { knight.speed = 3; knight.target = V2(DOOR[0] + 0.5, DOOR[1]); },
      ["", "Sir Wendeline slams the door behind them and puts her back to it."],
      ["Sir Wendeline", "Ha! Finders keepers!"],
      ["", "The dwarf hangs the shield back on the wall, shining now."],
      ["Orrin", "Clever. Now. A fire, and a sit down, before something else wants this keep."]];
  }

  // ---- the breather: the end of the first long road ----
  function restScene() {
    return [["", "The raccoons are gone. The keep is quiet. For the first time in days, nobody is chasing anybody."],
      ["Sir Wendeline", "Sit, friend. Sit down before you fall down."],
      () => { fireBig = true; },
      ["", "Wendeline feeds the raccoons' little fire with old chair legs, until it crackles."],
      () => sitDown(),
      ["", "The three of them sit round it. Boots off. Socks steaming."],
      ["Dwarf", "A tavern full of moss. Glass that sings. Poppies. Ice elves."],
      ["Sir Wendeline", "A potion master. Turnips with legs. An army in beetle shells."],
      ["Dwarf", "A castle. A mirror. Orcs in the rain. A bell, and a long run through the fog."],
      ["Sir Wendeline", "And raccoons."],
      ["Dwarf", "And raccoons."],
      ["Sir Wendeline", "When you say it all at once, it's a lot of road."],
      { choices: [
        ["What will you do, after?", () => [["Sir Wendeline", "Go home. Hang up my sword. Grow beans."],
          ["Sir Wendeline", "I'll talk to them. I hear it helps."], ...goodnight()]],
        ["Do you miss home?", () => [["Dwarf", "Under the hills it's always the same. Warm, and dark, and quiet."],
          ["Dwarf", "I didn't know I'd miss the rain. But I think I would."], ...goodnight()]],
        ["Say nothing", () => [["", "The dwarf says nothing. The fire says plenty."], ...goodnight()]],
      ] }];
  }
  // (A choice replaces the rest of the talk, so what comes after it is added to each answer.)
  function goodnight() {
    return [["Orrin", "Halfway, by my reckoning. Tomorrow, the merchants' highway. Then the mountain."],
      ["Orrin", "Sleep, both of you. I'll keep watch. I always do."],
      ["", "Wendeline is asleep first, still in her armour. She snores like a kettle."],
      ["", "The dwarf lies back on his cloak and watches the moonlight creep across the floor."],
      ["", "Orrin sits by the door with his staff across his knees, looking up the road, toward the mountain."],
      () => { fade.style.opacity = 0.6; },
      ["", "So ends the first long road."],
      () => { f.rested = true; save(); applyLight(L); renderExits(); standUp(); fade.style.opacity = 0; },
      ["", "Morning comes, grey and gold. Below the keep, the merchants' highway winds south into the trees."],
      ["Sir Wendeline", "I dreamed of beans."],
      ["Dwarf", "Boots on. Let's go."]];
  }

  // ---- the company ----
  const HOME = { w: [-4.3, 0.1], o: [-2.0, 2.6] };
  const SIT = { w: [0.2, -1.3], o: [2.7, -1.8], p: [2.1, -0.6] };
  const { knight, wizard } = company(L, {
    w: HOME.w, o: HOME.o,
    wSay: () => f.back_keep ? [["Sir Wendeline", "A raccoon came back. A small one. Can we keep it? I know. I know."]]
      : f.rested ? [["Sir Wendeline", "Best sleep I've had since the tavern. Even with Orrin muttering all night."]]
      : f.raccoonsGone ? [["Sir Wendeline", "Come and sit by the fire, friend. The road can wait one night."]]
      : [["Sir Wendeline", "I won't fight raccoons. They have little hands. It would be like fighting children."]],
    oSay: keepHint,
    wUse: { brightShield: () => [["Sir Wendeline", "Oh, that's lovely. I can see right up my own nose."]] },
    oUse: { brightShield: () => [["Orrin", "Don't point that at me. I know what I look like."]] },
  });
  const place = (who, [x, z], dx) => { who.pos.set(x, z); who.target = null; who.body.userData.hot.stand = [x + dx, z + 0.5]; };
  function sitDown() { knight.target = V2(...SIT.w); wizard.target = V2(...SIT.o); L.player.target = V2(...SIT.p); }
  function standUp() { place(knight, SIT.w, 0.8); place(wizard, SIT.o, -0.8); wizard.face = -1; }
  if (f.raccoonsGone && !f.back_keep) standUp();

  let fireBig = !!f.rested;
  L.update = (t, dt) => {
    // The fire: small (the raccoons'), big (the company's), embers at dawn, ash on the way back.
    const lit = !f.back_keep, big = fireBig, ember = f.rested && !f.back_keep;
    const k = (big ? (ember ? 0.9 : 1.8) : 1) * (1 + Math.sin(t * 8) * 0.18);
    [flame, flame2].forEach((m, i) => { m.visible = lit; m.scale.set(big ? 1.6 : 1, k * (i ? 1.1 : 1), big ? 1.6 : 1); });
    logs.forEach((m) => (m.visible = big));
    ash.visible = !!f.back_keep;
    const sun = morning() || !!f.back_keep;
    beamM.uniforms.uColor.value.set(sun ? 0xffe0a0 : 0xb8c8f0);
    patchM.uniforms.uColor.value.set(sun ? 0xffe8b0 : 0xc8d4f0);
    skyM.uniforms.uColor.value.set(sun ? 0xf0e0b0 : 0x8090c0);
    // The spot of light runs for the door, wobbling, with the raccoons behind it.
    if (spotPath && spot.visible) {
      spotT = Math.min(1, spotT + dt * 0.6);
      const p = spotPath[0].clone().lerp(spotPath[1], spotT);
      spot.position.set(p.x + Math.sin(t * 9) * 0.15, 0.03, p.y + Math.cos(t * 7) * 0.12);
      if (spotT >= 1) spotPath = null;
    }
    // The little raccoon, playing.
    if (kitPlay > 0) {
      kitPlay = Math.max(0, kitPlay - dt);
      const a = t * 4;
      kit.target = null; kit.pos.set(0.4 + Math.cos(a) * 0.8, -0.6 + Math.sin(a) * 0.4);
      kit.face = Math.sin(a) > 0 ? -1 : 1;
    }
  };
});

sceneGoal("keep", () => {
  const f = S.flags;
  if (f.rested) return "Set out on the merchants' highway.";
  if (f.raccoonsGone) return "Rest by the fire.";
  if (has("brightShield")) return "Catch some light with the polished shield.";
  if (has("oldShield")) return "Make the old shield shine.";
  return "Drive the raccoon bandits out of the keep.";
});
solvedRoom("keep", () => !!S.flags.rested,
  [["", "Sun pours in through the broken roof. The fire is cold ash."],
    ["", "And on the loot pile, one small raccoon, with a spoon in each hand."],
    ["Raccoon bandit", "...Finders keepers?"]],
  [["Dwarf", "The keep, in daylight. Not so grim, really."]]);
checkpoint("Ch XII: have the old shield", "keep", { got_oldShield: 1 }, ["mallet", "oldShield"]);
checkpoint("Ch XII: shield polished", "keep", { got_brightShield: 1, triedShield: 1 }, ["mallet", "brightShield"]);
checkpoint("Ch XII: raccoons gone", "keep", { raccoonsGone: 1 }, ["mallet"]);
checkpoint("Ch XII: rested till dawn", "keep", { rested: 1 }, ["mallet"]);
checkpoint("Ch XII: back in the keep", "keep", { back_keep: 1 }, ["mallet"]);
