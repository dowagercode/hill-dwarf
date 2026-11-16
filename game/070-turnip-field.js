// 70-turnip-field.js: Chapter VI, The Turnips Have Grown Appendages.
// Night, behind Thistlebone's hut. His tonic woke the carved turnip lanterns, and they follow the song:
//   0:00-1:04  calm. The turnips toddle about, sweet as anything. Step into the field and they hug
//              you and walk you back to the fence. You can only stay out there hidden behind cover.
//   1:04       the music sours. The candles flare green and the turnips come for the company.
//   1:04-2:00  the hunt. Each turnip walks its own furrow in a fixed pattern, stepping on the beat,
//              and its green light catches anyone out in the open. Watch from behind the fence, then
//              dash from cover to cover: scarecrow, wheelbarrow, gate.
//   2:00-2:10  the song goes quiet and the turnips freeze, candles down to embers. That's the second
//              way through: walk while they're still. It's dark, so the dwarf shuffles slowly and
//              only gets about halfway. He has to end up behind cover before the song starts again.
// Once the dwarf reaches the gate, he flings it open, the turnips chase the noise, and the others run for it.
// Coming back: dawn. The turnips are replanted and asleep. One little sprout tags along until tucked in.

let turnipPhase = "calm";   // calm | hunt | freeze (read by the goal line)

function turnipHint() {
  const f = S.flags, n = f.turnipCaught || 0;
  if (f.back_turnipField) return [["Orrin", "They look so innocent asleep. I don't trust it."]];
  if (f.turnipsPassed) return [["Orrin", "Onward, before they learn to climb."]];
  if (!f.saw_turn) return [["Orrin", "Sweet little things. I wouldn't turn my back on them."],
    ["Orrin", "There was something restless in that tonic. Something that wanted to go somewhere."]];
  const freeze = f.saw_freeze ? [["Orrin", "And did you see? When the night goes quiet, they stop dead. Not a twitch."],
    ["Orrin", "You'd be walking blind in that dark, mind. Slow going. Be behind something before they wake."]] : [];
  if (n < 2) return [["Orrin", "Watch them first, dwarf. From here, behind the fence."], ["Orrin", "Everything that walks has a pattern."], ...freeze];
  return [["Orrin", "Each one keeps to its own furrow. When its light is far off, run for the next bit of cover."],
    ["Orrin", "The scarecrow. Then the barrow. Then the gate."], ...freeze];
}

chapterRoom("turnipField", {
  ch: 6, name: "The Turnip Field", outdoor: true, w: 12, d: 8,
  floor: "dirt",
  back: ["potionShop", "potion master's"],
  light: { amb: 0x403e48, dir: [0.4, -1, -0.2], dirCol: 0x202030, pts: [[[-1.5, 0.6, -0.4], 0xff9a30, 2.5], [[1.2, 0.6, 0.6], 0xff9a30, 2.5], [[2.8, 0.6, -1.0], 0xff9a30, 2.5]] },
  fog: [0x0c0c12, 6, 18],
  onEnter: [["", "Night, behind the potion master's house. Something green has leaked into the turnip field."],
    ["", "Someone carved faces into the turnips, the old way, and set candles in them. And now..."],
    ["Dwarf", "Those turnips are standing up."],
    ["", "Three turnip lanterns toddle along the furrows. One of them waves."],
    ["Sir Wendeline", "Oh! They're sweet!"],
    ["Orrin", "They're vegetables, Wendeline. Vegetables shouldn't be sweet. Not like that."]],
}, (L) => {
  const f = S.flags;
  const MAP = SONG_MAPS[6], DUR = MAP.dur, TURN = 64.04, QUIET = 120.0;
  const FENCE = -3.7, END = 4.2;          // the fence (safe behind it) and the gate side (made it)
  const LANES = [-2.9, 0.1, 3.1];         // the furrow each turnip walks
  const COVER = [[-1.4, 1.3], [1.6, 1.3]];   // where the dwarf stands to hide: scarecrow, wheelbarrow
  const LIGHT_R = 1.05;

  // ---- dawn when the dwarf comes back ----
  const night = L.light, nightFog = L.fog;
  const dawn = { amb: 0x8a8090, dir: [0.6, -0.7, -0.3], dirCol: 0xa08060, pts: [] }, dawnFog = [0x8a7c84, 8, 26];
  const back = () => !!S.flags.back_turnipField;
  Object.defineProperty(L, "light", { get: () => back() ? dawn : night, configurable: true });
  Object.defineProperty(L, "fog", { get: () => back() ? dawnFog : nightFog, configurable: true });
  Object.defineProperty(L, "bg", { get: () => L.fog[0], configurable: true });

  // ---- the field: furrows running front to back, one per turnip ----
  const soil = mat({ color: 0x4a3626 });
  LANES.forEach((x) => put(L, boxG(0.7, 0.12, 6.4), soil, x, 0, 0.5));
  scatter(L, 34, [-3.6, 4.4, -2.6, 3.2], (x, z) => {
    if (LANES.some((lx) => Math.abs(x - lx) < 0.5)) return;
    put(L, boxG(0.18, 0.25, 0.04), mat({ color: 0x4a8a2a }), x, 0.15, z, rnd() * 3);
  });
  // The fence by the hut, with a gap to step through.
  const wood = mat({ map: T.wood, color: 0x8a7a68 });
  for (let z = -2.6; z <= 3.5; z += 0.7) put(L, boxG(0.1, 0.7, 0.1), wood, FENCE - 0.1, 0, z);
  [[-2.6, 0.6], [2.0, 3.5]].forEach(([a, b]) => solid(L, FENCE - 0.1, (a + b) / 2, 0.1, b - a));   // solid, except the gap
  [[-2.6, 0.6], [2.0, 3.5]].forEach(([a, b]) => [0.25, 0.55].forEach((y) => put(L, boxG(0.05, 0.07, b - a), wood, FENCE - 0.1, y, (a + b) / 2)));

  // ---- cover ----
  const seen = (k, lines) => () => f["saw_" + k] ? [] : [() => { f["saw_" + k] = true; save(); }, ...lines];
  // A boundary stone the farmers have always ploughed around, and a cairn of stones cleared from the field.
  menhir(L, -4.4, -3.3, 1.6, { w: 0.6, lean: 0.06, color: 0xe0dcd0 });
  cairn(L, 4.0, -3.5, 1.6);
  const crow = group(L, -1.4, 0, 0.9, 0, {
    name: "Scarecrow", stand: COVER[0],
    say: seen("scarecrow", [["", "A scarecrow in a patched coat, its sack face stitched into a frown."], ["Dwarf", "Wide enough to hide behind. Just about."]]),
  });
  put(L, boxG(0.08, 1.6, 0.08), wood, 0, 0, 0, 0, null, crow);
  solidCircle(L, -1.4, 0.9, 0.15);
  put(L, boxG(1.1, 0.07, 0.07), wood, 0, 1.15, 0, 0, null, crow);
  put(L, boxG(0.5, 0.55, 0.18), mat({ color: 0x5a4a30 }), 0, 0.65, 0, 0, null, crow);
  put(L, boxG(0.3, 0.3, 0.25), mat({ color: 0xb8a070 }), 0, 1.3, 0, 0, null, crow);
  put(L, new THREE.ConeGeometry(0.24, 0.3, 6).translate(0, 0.15, 0), mat({ color: 0x2a2018 }), 0, 1.58, 0, 0, null, crow);
  const barrow = group(L, 1.6, 0, 0.85, 0.2, {
    name: "Wheelbarrow", stand: COVER[1],
    say: seen("barrow", [["", "A wheelbarrow, heaped with turnip tops. Nothing in it is moving. Yet."], ["Dwarf", "Good cover. Smells of soup."]]),
  });
  put(L, boxG(0.95, 0.4, 0.6), wood, 0, 0.18, 0, 0, null, barrow);
  solid(L, 1.6, 0.85, 0.9, 0.5);
  put(L, boxG(0.8, 0.18, 0.45), mat({ color: 0x4a8a2a }), 0, 0.55, 0, 0, null, barrow);
  put(L, new THREE.CylinderGeometry(0.17, 0.17, 0.08, 8).rotateX(Math.PI / 2), mat({ color: 0x3a2a1a }), 0.55, 0.17, 0, 0, null, barrow);
  // The garden gate, by the way out.
  [0.4, 2.0].forEach((z) => { put(L, boxG(0.12, 0.9, 0.12), wood, 4.6, 0, z); solidCircle(L, 4.6, z, 0.08); });
  const hinge = group(L, 4.6, 0, 0.4);
  [0.25, 0.65].forEach((y) => put(L, boxG(0.05, 0.08, 1.55), wood, 0, y, 0.8, 0, null, hinge));
  [0.3, 0.8, 1.3].forEach((z) => put(L, boxG(0.05, 0.75, 0.08), wood, 0, 0.05, z, 0, null, hinge));

  // ---- turnip sprites: calm, hunting, embers, asleep ----
  const turnipRows = (eyes, mouth, brows, armsUp) => [
    ".....g.g......",
    "....ggggg.....",
    ".....ggg......",
    armsUp ? "a...wwwww...a." : "....wwwww.....",
    armsUp ? ".a.w" + brows + "w.a.." : "...w" + brows + "w....",
    armsUp ? "..aw" + eyes + "wa..." : "a..w" + eyes + "w..a.",
    armsUp ? "...wwwwwwwww.." : ".aawwwwwwwaa..",
    "...p" + mouth + "pp...",
    "....ppppp.....",
    ".....ppp......",
    "....l...l.....",
    "...l.....l....",
  ];
  const pal = (o) => ({ g: "#4a8a2a", w: "#c8b8a0", o, d: "#3a2a20", p: "#a04a8a", a: "#a89880", l: "#a89880" });
  if (!SPR.turnip) pixelSprite("turnip", turnipRows("owwwo", "ooooo", "wwwww"), pal("#ffb030"));
  if (!SPR.turnipHunt) pixelSprite("turnipHunt", turnipRows("owwwo", "opopo", "dwwwd", true), pal("#80ff40"));
  if (!SPR.turnipEmber) pixelSprite("turnipEmber", turnipRows("owwwo", "ooooo", "wwwww"), pal("#5a2a10"));
  if (!SPR.turnipSleep) pixelSprite("turnipSleep", turnipRows("dwwwd", "ppdpp", "wwwww"), pal("#5a2a10"));

  const CALM_LOOK = [
    [["", "The turnip lantern waves its little arms. Candlelight flickers out of its carved eyes."], ["Dwarf", "I am not going to eat you. Probably."]],
    [["Turnip", "Pip!"], ["Dwarf", "Pip to you too."]],
    [["", "The turnip hums to itself. It's a tune the dwarf almost knows."]],
  ];
  const homes = [[-2.9, -0.6], [0.1, 0.4], [3.1, -1.2]];
  const turnips = homes.map(([x, z], i) => {
    const c = addChar(L, "turnip", x, z, 0.6, {
      name: "Turnip",
      // Looked at from where the dwarf stands, so he doesn't walk out into the field.
      get stand() { return [L.player.pos.x, L.player.pos.y]; },
      say: () => back() ? [["", "Fast asleep, tucked in up to its candle. It mumbles something about rain."]]
        : turnipPhase === "hunt" ? [["Dwarf", "Not while its eyes are green. I'll wait till it's looking the other way."]]
        : turnipPhase === "freeze" ? [["", "Stock still. The candle inside is a red ember. It doesn't even blink."]]
        : CALM_LOOK[(f.turnipLooks = ((f.turnipLooks || 0) + 1)) % CALM_LOOK.length],
    }, "Turnip");
    c.speed = 0.8;
    const pool = put(L, new THREE.CircleGeometry(LIGHT_R, 16).rotateX(-Math.PI / 2), mat({ color: 0x70ff50, em: 1, alpha: 0.22 }), x, 0.03, z);
    const zz = put(L, planeG(0.45, 0.14), mat({ map: snoreTex(), em: 1 }), LANES[i], 0.5, -1.6);
    return { c, pool, zz, i };
  });
  const look = (name) => turnips.forEach((t) => (t.c.body.material.uniforms.map.value = SPR[name].tex));

  // Each turnip's walk during the hunt: one z per beat, looping. The dwarf crosses near z = 1.3.
  const steps = (from, to, n) => Array.from({ length: n }, (_, k) => from + (to - from) * (k + 1) / n);
  const PATTERNS = [
    // The pacer: back and forth, one step a beat.
    [-2.2, ...steps(-2.2, 3.2, 9), ...steps(3.2, -2.2, 9).slice(0, -1)],
    // The lurker: waits at the back, dashes to the front, stares, creeps back.
    [...Array(6).fill(-2.2), ...steps(-2.2, 3.2, 3), ...Array(3).fill(3.2), ...steps(3.2, -2.2, 9).slice(0, -1)],
    // The dancer: two steps back, one step forward, all the way down; then a dash to the front.
    (() => {
      const zs = [3.2]; let z = 3.2;
      for (let k = 0; z > -2.2; k++) { z = Math.max(-2.2, z + (k % 3 === 2 ? 0.6 : -0.6)); zs.push(z); }
      return [...zs, ...steps(-2.2, 3.2, 3).slice(0, -1)];
    })(),
  ];
  const turnBeat = MAP.beats.findIndex((b) => b >= TURN - 0.05);
  const beatAt = (t) => { let lo = 0, hi = MAP.beats.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (MAP.beats[m] <= t) lo = m; else hi = m - 1; } return lo; };

  // ---- the company, behind the fence (by the gate once they're through) ----
  const { knight, wizard } = company(L, {
    w: [-4.6, -1.3], o: [-4.2, -0.1],
    wSay: () => f.turnipsPassed ? [["Sir Wendeline", "Never again. Porridge from now on. Only porridge."]]
      : turnipPhase === "hunt" ? [["Sir Wendeline", "I can't fight a vegetable, friend. My father would never let me hear the end of it."]]
      : [["Sir Wendeline", "Look at its little arms! Can we keep one?"]],
    oSay: turnipHint,
  });
  knight.body.userData.hot.stand = [-4.3, -0.8];   // the fence is solid: stand on this side of it
  const atGate = () => {
    knight.pos.set(4.8, -1.2); wizard.pos.set(4.6, 0.0);
    knight.body.userData.hot.stand = [4.6, -0.5]; wizard.body.userData.hot.stand = [4.4, 0.7];
  };
  if (f.turnipsPassed) atGate();

  // ---- the way on ----
  const inField = (p) => p.x > FENCE && p.x < END;
  const hidden = (p) => COVER.some(([x, z]) => Math.hypot(p.x - x, p.y - z) < 0.55);
  const open = (p) => inField(p) && !hidden(p);
  const gateHot = { name: "Path to the old road", go: "beetleRoad", show: () => !!f.turnipsPassed, stand: [4.9, 1.2] };
  const shutHot = { name: "Path to the old road", show: () => !f.turnipsPassed, stand: [4.9, 1.2],
    run: () => { if (!f.turnipsPassed && L.player.pos.x < END) say([["Dwarf", "The gate's on the far side of the field. Through the turnips."]]); } };
  exitPost(L, 5.4, 1.0, gateHot, "OLD ROAD");
  exitPost(L, 5.4, 1.0, shutHot, "OLD ROAD");
  L.entries.beetleRoad = [4.7, 1.4];
  L.start = [-4.4, 1.3]; L.entries.potionShop = [-4.4, 1.3];   // behind the fence

  const toFence = () => { L.player.pos.set(FENCE - 0.7, 1.3); L.player.target = null; L.player.onArrive = null; };
  const stop = () => { L.player.target = null; L.player.onArrive = null; };
  const caught = (hunting) => {
    stop();
    const n = f.turnipCaught = (f.turnipCaught || 0) + (hunting ? 1 : 0);
    turnips.forEach((t) => (t.c.hopT = 0.3));
    if (!hunting) {
      const first = !f.saw_hug; f.saw_hug = true; save();
      return say(first ? [["Turnip", "Hug! Hug!"],
        ["", "The turnips wrap their little arms round the dwarf's ankles and walk him back to the fence. They're very pleased about it."],
        toFence, ["Dwarf", "Yes. Lovely. Let go now."]]
        : [["Turnip", "Hug!"], ["", "Back to the fence, ankles first."], toFence]);
    }
    save();
    say(n === 1 ? [["Turnip", "Got him! Got him!"],
      ["", "Three turnips hoist the dwarf over their heads and carry him back to the fence, cheering."],
      toFence, ["", "They tip him over it, into the nettles."], ["Dwarf", "Ow."]]
      : n === 2 ? [["Turnip", "Again! Again!"], ["", "Back over the fence he goes."], toFence,
        ["Orrin", "Watch them first, dwarf. Everything that walks has a pattern."]]
      : [["Turnip", "Wheee!"], ["", "Over the fence, once more."], toFence]);
  };
  const through = () => {
    stop();
    f.turnipsPassed = true; save(); renderExits();
    say([["Dwarf", "Made it!"],
      ["", "The dwarf flings the gate open. It shrieks on its hinges."],
      ["", "Every carved face spins toward the noise. Then they all come pattering over the furrows at him, arms out."],
      ["Dwarf", "Now! Run for it!"],
      ["", "Sir Wendeline and Orrin sprint across the empty field behind them, and all three tumble through the gate."],
      atGate,
      ["", "The dwarf slams it shut. Little fists drum on the boards for a while, then give up."],
      ["Sir Wendeline", "Never again. Porridge from now on. Only porridge."],
      ["Orrin", "Did you see their feet? Every step on the beat, like a dance. Fascinating. Horrible, but fascinating."]]);
  };

  // ---- coming back at dawn: a sprout that tags along until it's tucked in ----
  const sprout = addChar(L, "turnip", -3.2, 2.2, 0.32, {
    name: "Turnip sprout",
    show: () => back(),
    get stand() { return [L.player.pos.x, L.player.pos.y]; },
    say: () => f.sproutTucked ? [["", "The sprout sleeps in the end of the furrow, smiling round its stub of a candle."]]
      : [["Turnip", "Pip?"], ["", "The littlest turnip is wide awake. It's been following the dwarf about since he came back."],
        { choices: [
          ["Tuck it in", () => [["Dwarf", "Bedtime, little one. Your brothers are all asleep."],
            () => { sprout.follow = null; sprout.target = new THREE.Vector2(LANES[1] + 0.6, -1.6); sprout.speed = 1.2; f.sproutTucked = true; save(); },
            ["", "The sprout toddles over to the end of a furrow, wriggles down into the soil, and yawns."],
            ["Turnip", "Pip."], ["Sir Wendeline", "Oh, I can't bear it."]]],
          ["Let it tag along", () => [["Dwarf", "Go on, then. Just to the gate."], ["Turnip", "Pip! Pip!"]]],
        ] }],
  }, "Turnip");
  sprout.show = back;
  const sproutZz = put(L, planeG(0.32, 0.1), mat({ map: snoreTex(), em: 1 }), LANES[1] + 0.6, 0.35, -1.6);

  // ---- the song clock: the music's own time when it's playing, otherwise a stand-in clock ----
  L.songT = 0; L.seek = null;
  let seekWait = 0;
  const clock = (dt) => {
    const a = MUSIC.el, playing = MUSIC.ch === 6 && !MUSIC.next && !a.paused && a.currentTime > 0;
    if (L.seek != null) {
      L.songT = L.seek;
      if (playing) { songSeek(L.seek); L.seek = null; seekWait = 0; }
      else if ((seekWait += dt) > 3) { L.seek = null; seekWait = 0; }
      return L.songT;
    }
    L.songT = playing ? a.currentTime : (L.songT + dt) % DUR;
    return L.songT;
  };

  let phase = "", openFor = 0, chaser = null, hintedCalm = false;
  const gold = new THREE.Color(0xff9a30), green = new THREE.Color(0x70ff50), ember = new THREE.Color(0x401808);
  L.update = (t, dt) => {
    const p = L.player.pos;
    if (f.dbg_turnipTurn) { delete f.dbg_turnipTurn; L.seek = TURN - 6; }

    // At dawn: everyone's asleep, and only the sprout is up.
    if (back()) {
      turnips.forEach(({ c, pool, zz, i }) => {
        c.pos.set(LANES[i], -1.6); c.target = null; c.yOff = -0.12; pool.visible = false;
        zz.visible = true; zz.position.y = 0.5 + Math.sin(t * 1.6 + i) * 0.05;
      });
      look("turnipSleep");
      hinge.rotation.y = 0;
      if (!f.sproutTucked && !sprout.follow) sprout.follow = L.player;
      sprout.body.material.uniforms.map.value = SPR[f.sproutTucked && !sprout.target ? "turnipSleep" : "turnip"].tex;
      sproutZz.visible = !!f.sproutTucked && !sprout.target;
      return;
    }
    sproutZz.visible = false;
    turnips.forEach(({ zz }) => (zz.visible = false));
    hinge.rotation.y = f.turnipsPassed ? -Math.PI / 2 : 0;

    const st = clock(dt), now = st < TURN ? "calm" : st < QUIET ? "hunt" : "freeze";
    const quiet = talking() || busy;
    if (now !== phase) {
      phase = turnipPhase = L.phase = now; openFor = 0; chaser = null;
      look(now === "calm" ? "turnip" : now === "hunt" ? "turnipHunt" : "turnipEmber");
      turnips.forEach(({ c }) => { c.target = null; c.hopT = 0.3; });
      if (now === "hunt" && !f.saw_turn) {
        f.saw_turn = true; save();
        // A gross-up of one turnip, right on the turn in the song (017-gross-up.js), then the lines.
        grossUp("grossup-turnip", () => say([["", "The candles in the turnips gutter... and flare up green."],
          ["Dwarf", "...Why have they stopped waving?"],
          ["", "Every carved face turns, all at once, toward the company. Then they come."],
          ["Sir Wendeline", "Behind the fence! Now!"],
          ["Orrin", "Turnips can't climb. Can they? Tell me they can't climb."]]));
      }
      if (now === "freeze") { f.saw_freeze = true; save(); }
      renderHud(); renderExits();
    }
    // A hint, partway through the first calm.
    if (now === "calm" && !f.saw_turn && !hintedCalm && st > 44 && !quiet) {
      hintedCalm = true;
      say([["", "One of the turnips stops waving. Its candle gutters, just for a moment. Then it waves again."]]);
    }

    // The candlelight follows the turnips: gold, then green, then embers.
    turnips.forEach(({ c, pool }, i) => {
      G.uPt.value[i].set(c.pos.x, 0.6, c.pos.y);
      G.uPtCol.value[i].copy(now === "calm" ? gold : now === "hunt" ? green : ember);
      G.uPtR.value[i] = now === "freeze" ? 0.9 : 2.6;
      pool.visible = now === "hunt";
      pool.position.set(c.pos.x, 0.03, c.pos.y);
      c.yOff = 0;
    });
    G.uAmb.value.set(now === "freeze" ? 0x1c1a24 : night.amb);

    // In the dark, the dwarf can only shuffle.
    const base = DBG.fastWalk ? 9.6 : 2.4;
    L.player.speed = now === "freeze" && inField(p) && !f.turnipsPassed ? base * 0.29 : base;

    if (now === "calm") {
      turnips.forEach(({ c }, i) => {
        if (c === chaser) return;
        c.speed = 0.8;
        if (!c.target && rnd() < 0.01) c.target = new THREE.Vector2(LANES[i] + (rnd() - 0.5) * 2, -2 + rnd() * 4.6);
      });
      // Out in the open (the gate side too)? He stops dead, and the nearest turnip comes for a hug.
      if (!f.turnipsPassed && !quiet && p.x > FENCE && !hidden(p)) {
        stop(); openFor += dt;
        if (openFor > 0.35) {
          if (!chaser) chaser = turnips.map((x) => x.c).sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p))[0];
          chaser.speed = 3.0; chaser.target = p.clone();
          if (chaser.pos.distanceTo(p) < 0.45) { chaser.target = null; chaser = null; openFor = 0; caught(false); }
        }
      } else { openFor = 0; if (chaser) { chaser.target = null; chaser = null; } }
    } else if (now === "hunt") {
      const k = beatAt(st) - turnBeat;
      turnips.forEach(({ c }, i) => {
        c.speed = 4;
        if (quiet) { c.target = null; return; }
        const pat = PATTERNS[i];
        // First they march at the fence, then they take up their furrows.
        c.target = k < 8 ? new THREE.Vector2(FENCE + 0.4, homes[i][1] + 1) : new THREE.Vector2(LANES[i], pat[(k - 8) % pat.length]);
      });
      if (!f.turnipsPassed && !quiet && open(p) && turnips.some(({ c }) => c.pos.distanceTo(p) < LIGHT_R + 0.1)) caught(true);
    } else {
      turnips.forEach(({ c }) => (c.target = null));
    }

    // Reached the gate side without being caught.
    if (!f.turnipsPassed && !quiet && now !== "calm" && p.x >= END) through();
  };
});

sceneGoal("turnipField", () => {
  const f = S.flags;
  if (f.back_turnipField || f.turnipsPassed) return "Take the path to the old road.";
  if (turnipPhase === "hunt") return "Cross the field from cover to cover. Stay out of the turnips' light.";
  if (turnipPhase === "freeze" && f.saw_turn) return "The turnips have frozen. Move, slowly, and be behind cover before they wake.";
  if (f.saw_turn) return "Get across the turnip field to the gate. Watch the turnips from behind the fence.";
  return "Get across the turnip field to the gate.";
});
solvedRoom("turnipField", () => S.flags.turnipsPassed,
  [["", "Dawn has come up over the turnip field. Every turnip is back in its furrow, planted to the neck, fast asleep."],
    ["", "Their candles have burned down to stubs. One of them is snoring."],
    ["Turnip", "Pip!"],
    ["Dwarf", "...Except that one."]],
  [["Dwarf", "Quiet, the lot of them. Let's keep it that way."]]);
checkpoint("Ch VI: just before the turn", "turnipField", { dbg_turnipTurn: 1 }, ["mallet"]);
checkpoint("Ch VI: past the turnips", "turnipField", { saw_turn: 1, saw_freeze: 1, turnipsPassed: 1 }, ["mallet"]);
checkpoint("Ch VI: back at dawn", "turnipField", { saw_turn: 1, turnipsPassed: 1, back_turnipField: 1 }, ["mallet"]);
