// 120-moonlit-fog.js: Chapter XI, Running Through the Moonlit Fog.
// A chase, not a puzzle room. The company runs from the burning tower across the moors, through
// four screens of fog. An old row of standing stones is the only guide:
//   1. The Moors (fogMoor): the dead tree. The stones march straight ahead.
//   2. The Deep Moor (fogMoor2): the stones go left. Ahead is a row of dead trees, right a row of boulders.
//   3. The Drowned Moor (fogMoor3): the fog is too thick to see the stones at all, until the moon breaks
//      through. It does that on the song's hits (and every few seconds anyway, if the music is off).
//      A marsh light bobs straight ahead, very easy to follow, and wrong.
//   4. The Keep Gate (fogMoor4): the stones end at the abandoned keep. In at the door: Chapter XII.
// Every screen has three ways on (left, ahead, right). A wrong one runs the company round in a circle,
// back to the dead tree on screen 1. No game over. After two circles Orrin gives a hint, after three
// a plainer one about the screen that fooled them.
// Coming back (from the keep, next morning): the fog has lifted, the whole row of stones stands in
// plain sight, and the keep is one signpost away. Bonus: tap the first stone with the tuning mallet
// and the note runs down the row; the marsh light comes out to listen.

const FOG_IN = { lost: false };
{
  const plainGo = goLevel;
  goLevel = function (id, from) {
    // Through the keep door: the chase is done, and the keep expects him to come from "fogMoor".
    if (id === "keep" && from === "fogMoor4") { S.flags.fogDone = true; S.flags.back_fogMoor = true; from = "fogMoor"; }
    return plainGo(id, from);
  };
}
const fogBack = () => !!S.flags.back_fogMoor;

// What Orrin says when asked, on each screen.
function fogHint(n) {
  const f = S.flags;
  if (fogBack()) return f.fogTune ? [["Orrin", "A marsh light. They mean no harm. They simply don't know where anything is."]]
    : [["Orrin", "Old stones hold a note, if you know how to ask. You have a mallet, I believe."]];
  if (n === 4) return [["Orrin", "A door, dwarf. Use it. I am too old to be chased across a moor."]];
  if (n === 3) return (f.fogLost || 0) >= 1
    ? [["Orrin", "Don't follow a light that moves. Wait for the moon to break through, then look for the stones."]]
    : [["Orrin", "I can't see a thing. Stand still a moment. The moon comes and goes."]];
  if (n === 2) return (f.fogLost || 0) >= 1
    ? [["Orrin", "Trees grow where they like. Boulders lie where they fell. Only a standing stone was put there on purpose."]]
    : [["Orrin", "Three rows of something. Only one of them is a road."]];
  return [["Orrin", "The stones, dwarf. Tall ones, standing up. Go only where they go."]];
}

// Three ways on from every screen: where each row of landmarks starts, how it marches off, where the dwarf stands.
const FOG_WAYS = {
  left: { at: [-3.3, -3.1], step: [-1.15, -1.2], stand: [-3.0, -1.9] },
  ahead: { at: [0.4, -3.3], step: [0.75, -1.5], stand: [0.2, -1.9] },
  right: { at: [3.3, -3.1], step: [1.15, -1.2], stand: [3.0, -1.9] },
};
const FOG_NOTES = [146.8, 174.6, 196.0, 220.0, 261.6];

// n: 1-4. o.ways: what stands in the left, ahead and right ways ("stones" is the road).
function fogScreen(n, id, name, o) {
  chapterRoom(id, {
    ch: 11, name, outdoor: true, w: 12, d: 8,
    floor: "grass", floorColor: 0x7088b0,
    back: n === 1 ? ["belltower", "belltower"] : null,
    light: { amb: 0x5a6888, dir: [-0.3, -1, -0.5], dirCol: 0x7a90c0, pts: [] },
    fog: [0x34425e, o.fog[0], o.fog[1]],
    onEnter: o.onEnter,
  }, (L) => {
    const f = S.flags;
    const pale = 0xd8e0f0;
    L.entries.lost = [-1.2, 0.4];
    if (n > 1) { L.start = [0, 2.6]; L.entries["fogMoor" + (n === 2 ? "" : n - 1)] = [0, 2.6]; }

    // By night: moon and fog. On the way back (screen 1 only): a clear morning.
    if (n === 1) {
      const night = { light: L.light, fog: L.fog };
      const dawn = { light: { amb: 0x9a9488, dir: [0.5, -1, -0.3], dirCol: 0xc0a878, pts: [] }, fog: [0xb4bcc4, 12, 44] };
      Object.defineProperty(L, "light", { configurable: true, get: () => (fogBack() ? dawn : night).light, set() {} });
      Object.defineProperty(L, "fog", { configurable: true, get: () => (fogBack() ? dawn : night).fog, set() {} });
      Object.defineProperty(L, "bg", { configurable: true, get: () => L.fog[0], set() {} });
    }

    // The moon, big and low, glowing through the fog.
    const sky = group(L, 3.5, 5.5, -9, 0, { name: "Moon", show: () => !fogBack(), say: [["Dwarf", "Full moon. Bright enough to read by, if the fog would let it."]] });
    const moonM = mat({ color: 0xf0f0e0, em: 1, fog: 0.4 });
    const moon = put(L, new THREE.CircleGeometry(1.6, 12), moonM, 0, 0, 0.01, 0, null, sky);
    const halo = put(L, new THREE.CircleGeometry(2.6, 12), mat({ color: 0xc8d4f0, em: 1, alpha: 0.12, fog: 0.5 }), 0, 0, 0, 0, null, sky);

    // Long grass, silver in the moonlight.
    scatter(L, 200, [-9, 9, -6, 4], (x, z) => put(L, boxG(0.03, 0.3 + rnd() * 0.35, 0.03), mat({ color: [0x8a9ab8, 0x6a7a98, 0xa8b4c8][(rnd() * 3) | 0] }), x, 0, z, rnd() * 3));

    const bark = mat({ color: 0x1a1a1a, fog: 0.75 });
    const tree = (x, z, hot, s = 1) => {
      const g = group(L, x, 0, z, rnd() * 3, hot);
      put(L, boxG(0.18 * s, 2.6 * s, 0.18 * s), bark, 0, 0, 0, 0, null, g);
      put(L, boxG(1.2 * s, 0.08, 0.08), bark, 0.4 * s, 1.8 * s, 0, 0.5, null, g);
      put(L, boxG(0.9 * s, 0.07, 0.07), bark, -0.3 * s, 2.2 * s, 0, -0.4, null, g);
      solidCircle(L, x, z, 0.18);
      return g;
    };

    // ---- the ways on ----
    function lost() {
      f.fogLost = (f.fogLost || 0) + 1; f.fogLostAt = n; FOG_IN.lost = true; save();
      goLevel("fogMoor", "lost");
    }
    const onward = () => goLevel("fogMoor" + (n + 1), id);
    const stones = [];   // { stone, base (how fogged it normally is) }
    let ringT = -1, rung = 0;
    const way = (dir, what) => {
      const W = FOG_WAYS[dir], right = what === "stones";
      const hot = {
        get name() { return fogBack() && right ? "Standing stone" : "Run on into the fog"; },
        way: dir, stand: W.stand,
        show: () => right || !fogBack(),
        run: () => {
          if (!fogBack()) return right ? onward() : lost();
          say([["", "A standing stone, taller than the dwarf and furred with lichen. It hums faintly when the wind catches it."],
            ["Dwarf", "Hums. I wonder what a mallet would make of it."]]);
        },
        use: { mallet: () => {
          if (!fogBack()) return [["Dwarf", "No time for music. Run!"]];
          ringT = 0; rung = 0;
          if (f.fogTune) return [["", "Tonk. The note runs down the row again, stone to stone, all the way to the keep."]];
          f.fogTune = true; save();
          return [["", "Tonk. The stone gives a low, clear note. The next stone answers it, and the next, all the way down the row."],
            ["", "A small green light drifts up out of the grass and bobs along the stones, listening."],
            ["Dwarf", "So that's who led us wrong. Go on, then. No hard feelings."]];
        } },
      };
      // A thin veil of mist to click on.
      const veil = group(L, W.at[0] - W.step[0] * 0.3, 0, W.at[1] + 0.55, 0, hot);
      put(L, planeG(2.4, 2.0), mat({ color: 0xc8d4f0, em: 1, alpha: 0.04 }), 0, 0, 0, 0, null, veil);
      for (let i = 0; i < 5; i++) {
        const x = W.at[0] + W.step[0] * i, z = W.at[1] + W.step[1] * i;
        if (what === "stones") {
          const base = o.hidden ? 1 : 0.3 + i * 0.1;
          const m = menhir(L, x, z, 1.95 - i * 0.1, { lean: (i % 2 ? -1 : 1) * 0.09, color: pale, fog: base, hot });
          stones.push({ stone: m.stone, base });
        } else if (what === "trees") {
          tree(x + (rnd() - 0.5) * 0.3, z, hot, 0.8 + rnd() * 0.3);
        } else if (what === "boulders") {
          const g = group(L, x, 0, z, rnd() * 3, hot), s = 0.8 + rnd() * 0.5;
          put(L, rockG(1.1 * s, 0.55 * s, 0.9 * s, 40 + i * 3 + n, 0.75), mat({ map: rockTex(), color: pale, fog: 0.45 + i * 0.1 }), 0, 0, 0, 0, null, g);
          solidCircle(L, x, z, 0.5 * s);
        } else if (what === "scrub" && i < 3) {
          put(L, boxG(0.5, 0.25, 0.4), mat({ color: 0x2a3444 }), x + (rnd() - 0.5), 0, z, rnd() * 3);
        }
      }
      return hot;
    };
    if (n < 4) ["left", "ahead", "right"].forEach((dir, i) => way(dir, o.ways[i]));

    // The marsh light: on screen 3 it bobs in the way ahead. On the way back it comes out for the stones' song.
    let wisp = null;
    if (o.wisp || n === 1) {
      wisp = group(L, 0.4, 1.0, -2.9, 0);
      put(L, new THREE.SphereGeometry(0.11, 6, 5), mat({ color: 0xb8ffd0, em: 1, fog: 0.1 }), 0, 0, 0, 0, null, wisp);
      put(L, new THREE.CircleGeometry(0.34, 8), mat({ color: 0x80ffb0, em: 1, alpha: 0.22, fog: 0.1 }), 0, 0, -0.02, 0, null, wisp);
    }

    // ---- screen 1: the dead tree, and (on the way back) the path to the keep ----
    if (n === 1) {
      tree(-2, -1.8, {
        name: "Dead tree", stand: [-2, -1.0],
        say: () => fogBack() ? [["", "By daylight it's only a tree. Small, and a bit embarrassed."]]
          : f.fogLost ? [["Dwarf", "You again."]]
          : [["", "A dead tree, bent as if it's running too."]],
      });
      tree(4.6, -3.4); tree(-5.6, -4.2, null, 0.8);
      exitPost(L, 5.4, 1.0, { name: "Path to the abandoned keep", go: "keep", show: fogBack, stand: [5.2, 1.2] }, "ABANDONED KEEP");
      L.entries.keep = [3.4, 1.4];
      // The keep, far down the row: lost in the fog by night, plain by day.
      const far = mat({ map: T.stone, color: 0x8a8478 });
      put(L, boxG(3.2, 2.4, 1.2), far, 5.4, 0, -12.5);
      put(L, boxG(1.0, 3.8, 1.0), far, 3.9, 0, -12.6);
    }

    // ---- screen 4: the keep ----
    if (n === 4) {
      const wall = mat({ map: T.stone, color: 0x6a7088, fog: 0.45, rep: [3, 2] });
      const keep = group(L, 0.6, 0, -3.7, 0);
      put(L, boxG(6.2, 3.4, 1.4), wall, 0, 0, 0, 0, null, keep);
      put(L, boxG(1.7, 5.0, 1.7), wall, -3.3, 0, -0.1, 0, null, keep);
      put(L, boxG(1.5, 3.9, 1.5), wall, 3.2, 0, -0.1, 0.2, null, keep);
      [-2.2, -1.2, 0.9, 1.9].forEach((x) => put(L, boxG(0.5, 0.45, 0.5), wall, x, 3.4, 0.4, 0, null, keep));
      put(L, planeG(0.4, 0.55), mat({ color: 0xffa050, em: 1, fog: 0.2 }), 1.7, 1.9, 0.71, 0, null, keep);   // firelight in a window
      solid(L, 0.6, -3.7, 9.0, 1.9);
      const door = group(L, 0.2, 0, -2.98, 0, { name: "Door to the abandoned keep", go: "keep", stand: [0.2, -2.0] });
      put(L, planeG(1.2, 2.0), mat({ map: doorTex("#16120e", "#3e3226"), fog: 0.5 }), 0, 0, 0, 0, null, door);
      // The last two stones of the row, either side of the path.
      menhir(L, -1.6, -1.2, 1.7, { lean: 0.08, color: pale, fog: 0.4, hot: { name: "Standing stone", stand: [-1.2, -0.4], say: [["", "The last stone of the row. Someone long ago wanted travellers to find this door."]] } });
      menhir(L, 2.4, -0.2, 1.5, { lean: -0.1, color: pale, fog: 0.4 });
    }

    // ---- the company, running behind ----
    const { knight, wizard } = company(L, {
      w: [-4.4, 2.2], o: [-3.4, 2.9],
      wSay: () => fogBack() ? [["Sir Wendeline", "Look how close it was. I could have thrown my helmet from the tree to the keep."]]
        : n === 4 ? [["Sir Wendeline", "Walls! And a roof! Most of a roof."]]
        : f.fogLost ? [["Sir Wendeline", "I'd know that tree anywhere now. I don't want to see it again."]]
        : [["Sir Wendeline", "I can't see my own feet, friend. I'm following your hood."]],
      oSay: () => fogHint(n),
    });
    const tag = (c, lead) => {
      c.speed = 3.2;
      let own;
      Object.defineProperty(c, "follow", { configurable: true, get: () => own !== undefined ? own : lead() || null, set: (v) => { own = v; } });
      const h = c.body.userData.hot;   // walk up to wherever they are now
      Object.defineProperty(h, "stand", { configurable: true, get: () => [Math.max(L.walk[0], Math.min(L.walk[1], c.pos.x + 0.8)), Math.max(L.walk[2], Math.min(L.walk[3], c.pos.y + 0.3))] });
    };
    tag(knight, () => L.player); tag(wizard, () => knight);

    // ---- the song: the moon breaks through on its hits ----
    let flash = 0, lastHit = -99, now = 0;
    L.onHit = () => { flash = 1; lastHit = now; };
    L.update = (t, dt) => {
      now = t;
      if (L.player) L.player.speed = fogBack() ? 2.6 : 3.4;   // he runs
      if (t - lastHit > 4.2) { flash = 1; lastHit = t; }      // no music playing: the moon still comes and goes
      flash = Math.max(0, flash - dt / 1.5);
      const day = n === 1 && fogBack(), k = flash * flash * (3 - 2 * flash);
      sky.visible = !day;
      moonM.uniforms.uFogAmt.value = 0.4 - 0.3 * k;
      moon.scale.setScalar(1 + 0.05 * k + 0.03 * SONG.energy);
      halo.scale.setScalar(1 + 0.25 * k);
      // The stones catch the moon. On the drowned moor that's the only time they show.
      if (ringT >= 0) { ringT += dt; while (rung < 5 && ringT >= rung * 0.38) ringGlass(FOG_NOTES[rung++]); if (ringT > 4) ringT = -1; }
      stones.forEach(({ stone, base }, i) => {
        const u = stone.material.uniforms;
        const ring = ringT >= 0 ? Math.max(0, 1 - Math.abs(ringT - i * 0.38) * 2.2) : 0;
        u.uFogAmt.value = day ? 1 : base - (base - 0.15) * k * (o.hidden ? 1 : 0.4);
        u.uEm.value = day ? ring * 0.6 : k * 0.3;
      });
      if (wisp) {
        wisp.visible = n === 1 ? fogBack() && !!f.fogTune : true;
        if (n === 1) wisp.position.set(1.6 + Math.sin(t * 0.5) * 1.4, 1.3 + Math.sin(t * 1.7) * 0.2, -5.0 + Math.cos(t * 0.5) * 1.6);
        else wisp.position.set(0.4 + Math.sin(t * 0.9) * 0.5, 0.9 + Math.sin(t * 2.1) * 0.15, -2.9 + Math.cos(t * 0.6) * 0.3);
      }
    };
  });
  sceneGoal(id, () => fogBack() ? "The fog has lifted. The keep is just along the stones."
    : n === 4 ? "Get inside the keep." : "Run! Follow the standing stones through the fog.");
}

fogScreen(1, "fogMoor", "The Moors", {
  fog: [3.5, 16], ways: ["scrub", "stones", "trees"],
  onEnter: [["", "The dwarf runs. Behind, the tower burns, and orc horns answer it. Ahead, nothing but fog and moon."],
    ["", "Nevira stays to bar the tower door. Her people will come to the fire."],
    ["Dwarf", "Keep moving. Short legs, big heart. Keep moving."],
    ["Orrin", "There's an old keep across the moor. Empty for a hundred years. If we can find it in this."],
    ["Sir Wendeline", "I can't see my own feet."],
    ["Dwarf", "A standing stone. And another behind it, marching off into the fog. Somebody marked a road."]],
});
fogScreen(2, "fogMoor2", "The Deep Moor", {
  fog: [3, 15], ways: ["stones", "trees", "boulders"],
  onEnter: [["", "Deeper in. The fog thickens, and now there are shapes in it on every side."],
    ["Sir Wendeline", "Which way, friend? They all look like something."]],
});
fogScreen(3, "fogMoor3", "The Drowned Moor", {
  fog: [2.5, 12.5], ways: ["trees", "scrub", "stones"], hidden: true, wisp: true,
  onEnter: [["", "The ground turns soft and wet. The fog is as thick as wool. Not a stone in sight."],
    ["", "Straight ahead, a small green light bobs in the dark, as if someone were waving a lantern."],
    ["Sir Wendeline", "A light! Someone's out here."],
    ["Orrin", "Hm. Wait. The moon comes and goes."]],
});
fogScreen(4, "fogMoor4", "The Keep Gate", {
  fog: [3.5, 16],
  onEnter: [["", "The stones end at a black wall. An old keep, broken at the top, with firelight in one window."],
    ["Sir Wendeline", "Walls! And a roof! Most of a roof."],
    ["Orrin", "Someone has a fire lit in there. Mind your manners. Or don't."]],
});

// Running in a circle: back at the dead tree.
RETURNS.fogMoor = () => {
  const f = S.flags;
  if (!FOG_IN.lost) return [];
  FOG_IN.lost = false;
  if (f.fogLost === 1) return [["", "The fog closes in. The dwarf runs, and runs, and a shape looms up ahead."],
    ["Dwarf", "The dead tree. The same dead tree."],
    ["Sir Wendeline", "We've run in a circle, friend."]];
  if (f.fogLost === 2) return [["", "Round again. The dead tree waits, bent as if it's laughing."],
    ["Orrin", "The stones, dwarf. Tall ones, standing up. Somebody set them there to mark the road. Go only where they go."]];
  return [["", "The dead tree. Again."], ...(f.fogLostAt === 1 ? [["Orrin", "Past the tree, straight ahead. A pale stone, and more behind it."]] : fogHint(f.fogLostAt))];
};
["fogMoor2", "fogMoor3", "fogMoor4"].forEach((id) => { RETURNS[id] = () => []; });

solvedRoom("fogMoor", () => !!S.flags.fogDone,
  [["", "Morning on the moors. The fog has gone, and the stones stand in a plain row, from the dead tree to the keep."],
    ["Dwarf", "That's all it was? Two hundred paces?"],
    ["Sir Wendeline", "It felt like miles."]],
  [["Dwarf", "The moors by daylight. Hardly worth the fuss."]]);

checkpoint("Ch XI: lost twice (Orrin's hint)", "fogMoor", { fogLost: 2, fogLostAt: 2 }, ["mallet", "husk"]);
checkpoint("Ch XI: back on the moors, fog lifted", "fogMoor", { fogDone: 1, back_fogMoor: 1, raccoonsGone: 1, rested: 1 }, ["mallet"]);
