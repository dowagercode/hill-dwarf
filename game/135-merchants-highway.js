// 135-merchants-highway.js: the road between the raccoons' keep (Chapter XII) and the Spring of Akalea.
// It opens Chapter XIII with the title card, but not the song: the road is quiet (quiet: true). The keep's
// song fades out, and there are only birds and a little wind (highwayAir, below) until the dwarf goes down
// the path. The spring's song starts at the spring. Coming back up, it fades away into the birds again.
// The spring is not signposted. It has to be discovered:
//   1. Something shiny in the road: a coin, pressed into the dirt face up. Not dropped. Put there.
//   2. Then a second one shows, a few steps off the road. Then a third, at the foot of the brambles.
//      They are luck coins, left by every merchant on the way down to the spring, and they point to it.
//   3. At the third coin the brambles swing aside like a gate, and the path down to the spring is found.
// The milestone and the cart ruts are hints. Orrin hints too.
// Coming back: the gate in the brambles stands open, and yellow butterflies have found it. The dwarf
// can leave something of his own in the row of coins (a button: dwarves are thrifty).

// ---------- the road's sound: birds, and a little wind ----------
// All made here, no recordings. It follows the music switch and volume slider, sits back while someone
// speaks, and stops by itself once the dwarf has left the road.
// highwayAir(ac, out) builds it in any audio context and returns sing(until), which writes the birds'
// calls into the time up to `until` (in the context's seconds). tests/highway-air.js renders it to check it.
function highwayAir(ac, out) {
  const R = Math.random, between = (a, b) => a + R() * (b - a);
  const noiseBuf = (secs, brown) => {
    const n = ac.sampleRate * secs, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) {
      const w = R() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return b;
  };
  // Wind: a low breath that comes and goes in slow gusts, and the leaves hissing a little with each one.
  const layer = (buf, type, f, q, gain) => {
    const s = ac.createBufferSource(); s.buffer = buf; s.loop = true;
    const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    const g = ac.createGain(); g.gain.value = gain;
    s.connect(fl).connect(g).connect(out); s.start();
    return { fl, g };
  };
  const sway = (hz, depth, param) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = hz; g.gain.value = depth; o.connect(g).connect(param); o.start();
  };
  const breath = layer(noiseBuf(7, true), "bandpass", 480, 0.6, 0.18);
  sway(0.061, 0.1, breath.g.gain); sway(0.173, 0.055, breath.g.gain); sway(0.043, 170, breath.fl.frequency);
  const leaves = layer(noiseBuf(3, false), "highpass", 3600, 0.5, 0.011);
  sway(0.061, 0.006, leaves.g.gain); sway(0.29, 0.003, leaves.g.gain);

  // Birds: each has its own place in the hedge, its own pitch and its own kind of call.
  const note = (bird, t, f0, f1, dur) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(1, t + Math.min(0.012, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bird.node); o.start(t); o.stop(t + dur + 0.02);
  };
  const CALLS = {
    // chip chip chip: short falling notes
    chirp(b, t) {
      const n = 2 + (R() * 4 | 0), step = between(0.11, 0.16);
      for (let i = 0; i < n; i++) { const f = b.f * between(0.95, 1.06); note(b, t + i * step, f * 1.25, f * 0.8, between(0.045, 0.075)); }
      return n * step;
    },
    // a quick rattle of rising notes
    trill(b, t) {
      const n = 8 + (R() * 7 | 0), step = between(0.055, 0.07), f = b.f * between(0.97, 1.04);
      for (let i = 0; i < n; i++) note(b, t + i * step, f, f * 1.14, 0.036);
      return n * step;
    },
    // two or three long notes, the last one lower
    whistle(b, t) {
      const n = 2 + (R() * 2 | 0), step = between(0.26, 0.34);
      for (let i = 0; i < n; i++) { const f = b.f * (i === n - 1 ? 0.8 : 1) * between(0.99, 1.01); note(b, t + i * step, f, f * 0.97, between(0.17, 0.24)); }
      return n * step;
    },
    // a run of notes up and down, never the same twice
    warble(b, t) {
      const n = 4 + (R() * 4 | 0), steps = [1, 1.19, 1.33, 0.89, 1.5];
      let at = t;
      for (let i = 0; i < n; i++) {
        const f = b.f * steps[R() * steps.length | 0], dur = between(0.07, 0.12);
        note(b, at, f, f * between(0.9, 1.12), dur); at += dur + between(0.01, 0.05);
      }
      return at - t;
    },
  };
  const birds = [
    { call: "chirp", f: 4200, pan: -0.7, vol: 0.14, rest: [1.5, 4.5] },
    { call: "warble", f: 3100, pan: 0.5, vol: 0.11, rest: [3, 7] },
    { call: "trill", f: 5200, pan: 0.85, vol: 0.055, rest: [5, 11] },
    { call: "whistle", f: 2500, pan: -0.25, vol: 0.085, rest: [4, 9] },
    { call: "chirp", f: 5600, pan: 0.2, vol: 0.05, rest: [2.5, 7] },   // further off
  ];
  birds.forEach((b) => {
    b.node = ac.createGain(); b.node.gain.value = b.vol;
    if (ac.createStereoPanner) { const p = ac.createStereoPanner(); p.pan.value = b.pan; b.node.connect(p).connect(out); } else b.node.connect(out);
    b.next = ac.currentTime + between(0.2, b.rest[0] + 1);
  });
  return (until) => birds.forEach((b) => {
    while (b.next < until) { const t = Math.max(b.next, ac.currentTime + 0.02); b.next = t + CALLS[b.call](b, t) + between(...b.rest); }
  });
}
const AIR = { ac: null, out: null, lvl: -1, watch: 0 };
const onRoad = () => !!L && L.id === "highway";   // the room on screen is the road (not one still being walked out of)
const AIR_VOL = 0.5;   // how loud the birds and wind are, all together: quiet, well under where a song would sit
const airLevel = () => (MUSIC.on ? Math.min(1.6, musicLevel()) * AIR_VOL * (typeof speaking !== "undefined" && speaking ? 0.5 : 1) : 0);
function airStart() {
  if (AIR.ac) { AIR.ac.resume?.(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  let ac; try { ac = new AC(); } catch { return; }
  AIR.ac = ac; AIR.lvl = -1;
  const out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); AIR.out = out;
  const sing = highwayAir(ac, out);
  AIR.watch = setInterval(() => {
    if (!onRoad()) return airStop();
    sing(ac.currentTime + 2.5);
    const lvl = airLevel();
    if (lvl !== AIR.lvl) { AIR.lvl = lvl; out.gain.setTargetAtTime(lvl, ac.currentTime, 0.5); }
  }, 300);
}
function airStop() {
  const ac = AIR.ac; if (!ac) return;
  clearInterval(AIR.watch); AIR.ac = null;
  AIR.out.gain.setTargetAtTime(0, ac.currentTime, 0.4);
  setTimeout(() => ac.close().catch(() => {}), 2500);
}
// A browser may hold the sound back until the first click.
window.addEventListener("pointerdown", () => { if (AIR.ac && AIR.ac.state === "suspended") AIR.ac.resume().catch(() => {}); }, true);
if (location.hash.startsWith("#shot")) window.__air = { AIR, highwayAir };   // for tests

function highwayHint() {
  const f = S.flags;
  if (f.foundSpring) return [["Orrin", "There. Down the path. And mind your manners. It's a faerie spring."]];
  if (f.hwCoin2) return [["Orrin", "Two coins make a line, dwarf. Follow it."]];
  if (f.hwCoin1) return [["Orrin", "One coin is an accident. Look for a second."]];
  return [["Orrin", "Merchants pay for their luck before they get it. Watch the road, dwarf, not the hedge."]];
}

chapterRoom("highway", {
  ch: 13, name: "The Merchants' Highway", outdoor: true, quiet: true, w: 12, d: 8,
  floor: "grass", floorColor: 0xa8c070,
  back: ["keep", "keep"],
  light: { amb: 0xa8a890, dir: [0.5, -1, -0.4], dirCol: 0xd8c890, pts: [] },
  fog: [0xc8d8b8, 10, 30],
  onEnter: [["", "Morning. The fog has burned off, and the moor has turned into a road: wide, rutted, and going somewhere."],
    ["Sir Wendeline", "The merchants' highway! Carts, inns, pies. We're saved, friend."],
    ["Orrin", "Before the pies. There's a spring near this road. Akalea. Travellers stop there for luck, and we shall need some."],
    ["Dwarf", "Near the road where? It's brambles from here to the sky."],
    ["Orrin", "It was three hundred years ago. There was a path. Merchants know the way. Look where merchants look."]],
}, (L, R, w, d) => {
  const f = S.flags;
  const GAP = [1.6, -1.9];   // where the path goes through the brambles

  // ---- the road: packed dirt, two deep ruts, grass either side ----
  put(L, floorG(w + 24, 2.6), mat({ map: T.dirt, color: 0xc8a878, rep: [(w + 24) / 2, 1.3] }), 0, 0.01, 1.1);
  const rut = mat({ color: 0x5a4630 });
  [0.6, 1.6].forEach((z) => put(L, floorG(w + 24, 0.16), rut, 0, 0.016, z));
  scatter(L, 16, [-7, 7, 0.1, 2.2], (x, z) => put(L, boxG(0.1 + rnd() * 0.1, 0.05, 0.1), mat({ map: T.stone, color: 0xa09888 }), x, 0, z, rnd() * 3));
  clickSpot(L, 3.4, 0, 1.1, 2.4, 0.2, 1.4, {
    name: "Cart ruts",
    say: [["", "Cart ruts, deep as the dwarf's boots. Every one of them goes straight on. Not one turns off."],
      ["Dwarf", "Carts don't go to the spring, then. Feet do."]],
    stand: [3.2, 2.4],
  });

  // ---- the brambles: a wall along the roadside, and the wood behind ----
  const leaf = mat({ map: T.leaves, color: 0x8ab070 }), leafDark = mat({ map: T.leaves, color: 0x5a8050 }), thorn = mat({ color: 0x4a3424 });
  const berry = mat({ color: 0x6a1848 });
  const clump = (x, z, s, parent) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); (parent || L.scene).add(g);
    put(L, new THREE.SphereGeometry(0.75 * s, 6, 5).scale(1.25, 1, 0.8).translate(0, 0.6 * s, 0), x * 7 % 2 > 1 ? leafDark : leaf, 0, 0, 0, x, null, g);
    for (let k = 0; k < 4; k++) put(L, boxG(0.03, 0.9 * s, 0.03), thorn, Math.sin(k * 2.1 + x) * 0.5 * s, 0.25, 0.35 * s, 0, null, g).rotation.z = Math.sin(k * 1.7 + x) * 0.9;
    for (let k = 0; k < 3; k++) put(L, boxG(0.06, 0.06, 0.06), berry, Math.sin(k * 3.3 + x * 2) * 0.6 * s, 0.4 + (k % 2) * 0.5 * s, 0.55 * s, 0, null, g);
    return g;
  };
  for (let x = -9; x <= 9; x += 1.05) if (Math.abs(x - GAP[0]) > 1.45) clump(x + Math.sin(x * 5) * 0.15, -2.6 + Math.cos(x * 3) * 0.15, 1.05 + Math.sin(x * 2.3) * 0.15);
  // The two that hide the path: they swing aside once it's found.
  const gate = [clump(GAP[0] - 0.55, -2.5, 1.15), clump(GAP[0] + 0.55, -2.55, 1.2)];
  // Behind the brambles: tall trees, and a sunk green path between them.
  const bark = mat({ map: T.wood, color: 0x7a6248 }), crown = mat({ map: T.leaves, color: 0x7aa860 });
  scatter(L, 16, [-10, 10, -7.5, -3.8], (x, z, i) => {
    if (Math.abs(x - GAP[0]) < 1.1) x += x < GAP[0] ? -1.4 : 1.4;
    const h = 2.6 + rnd() * 1.8;
    put(L, boxG(0.3, h, 0.3), bark, x, 0, z, rnd());
    put(L, new THREE.SphereGeometry(1.1 + rnd() * 0.5, 6, 5).translate(0, h + 0.5, 0), i % 3 ? crown : leafDark, x, 0, z);
  });
  put(L, floorG(1.0, 4.5), mat({ map: T.dirt, color: 0x9aa868, rep: [1, 3] }), GAP[0], 0.012, -4.4);
  solid(L, (GAP[0] - 1.1 - 10) / 2, -2.6, GAP[0] - 1.1 + 10, 1.0);   // the brambles left of the gap
  solid(L, (GAP[0] + 1.1 + 10) / 2, -2.6, 10 - GAP[0] - 1.1, 1.0);   // and right of it
  solid(L, GAP[0], -2.75, 2.2, 0.7, () => !f.foundSpring);          // the gap itself, until it's found
  clickSpot(L, -2.6, 0.2, -2.3, 5.5, 1.6, 0.6, {
    name: "Brambles", stand: [-2.4, -1.2],
    say: () => f.foundSpring ? [["Dwarf", "A hedge with a door in it. Somebody's been keeping that door a long time."]]
      : [["", "Brambles, shoulder high to a knight and well over the head of a dwarf, all along the roadside."],
        ["Dwarf", "Solid. As far as I can see. Which is not far."]],
  });

  // ---- the milestone ----
  menhir(L, -3.6, -0.6, 0.95, { lean: 0.06 });
  clickSpot(L, -3.6, 0, -0.6, 0.8, 1.1, 0.8, {
    name: "Milestone", stand: [-2.9, 0.1],
    say: [["", "A milestone, worn smooth. One side gives the miles to market. The other has a carving: a jar, tipped, and pouring."],
      ["Dwarf", "A jar, pouring. No arrow. No name. Whoever carved it thought you'd know."]],
  });
  solid(L, -3.6, -0.6, 0.6, 0.6);

  // ---- the luck coins: each one found shows the next ----
  const COINS = [[-2.2, 1.1, 0xc87a3a], [-0.3, -0.5, 0x6a9a5a], [GAP[0] - 0.15, -1.75, 0xd8b040]];
  const coinKeep = [["Dwarf", "It stays where it is. That's somebody's luck."]];
  const found = [() => !!f.hwCoin1, () => !!f.hwCoin2, () => !!f.foundSpring];
  const FIND = [
    { name: "Something shiny in the road", lines: () => [
      ["", "A copper coin, pressed into the dirt between the ruts. Face up."],
      ["Dwarf", "Not dropped. Nobody drops a coin face up and treads it in. Somebody put this here."],
      () => { f.hwCoin1 = true; save(); }] },
    { name: "Another glint, off the road", lines: () => [
      ["", "Another coin, a few steps off the road. Older. Green as a frog."],
      ["Dwarf", "Two. And they're not following the road."],
      () => { f.hwCoin2 = true; save(); }] },
    { name: "A glint under the brambles", lines: () => [
      ["", "A third coin, at the foot of the brambles. Behind it the stems are bent back, the way a gate hangs, by a great many hands."],
      ["", "The dwarf pushes. The brambles swing aside."],
      () => { f.foundSpring = true; save(); renderExits(); },
      ["Dwarf", "Luck coins. One from every merchant who ever went down to the spring. And here's the way they went."],
      ["Sir Wendeline", "A hidden path! I'd have walked straight past it. I did. Twice."],
      ["Orrin", "Ah. Yes. That's the one. I remember it being wider."]] },
  ];
  const coins = COINS.map(([x, z, col], i) => {
    const shown = () => i === 0 || found[i - 1]();
    const g = group(L, x, 0, z, 0, { name: FIND[i].name, show: () => shown() && !found[i](), say: FIND[i].lines, stand: [x + 0.5, z + 0.5] });
    g.add(new THREE.Mesh(boxG(0.5, 0.3, 0.5), mat({ alpha: 0 })));
    const kept = group(L, x, 0, z, 0, { name: "Luck coin", show: () => found[i](), say: () => i === 2 && f.back_highway ? button() : coinKeep, stand: [x + 0.5, z + 0.5] });
    kept.add(new THREE.Mesh(boxG(0.4, 0.25, 0.4), mat({ alpha: 0 })));
    const m = put(L, new THREE.CylinderGeometry(0.09, 0.09, 0.02, 8), mat({ color: col, em: 0.5 }), x, 0.03, z);
    const spark = put(L, boxG(0.05, 0.05, 0.05), mat({ color: 0xfff8d0, em: 1 }), x, 0.16, z);   // a wink of light, now and then
    return { m, spark, shown, i };
  });
  // Coming back: the dwarf can add to the row.
  const buttonM = put(L, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 6), mat({ color: 0x3a2a1a, em: 0.2 }), GAP[0] + 0.25, 0.03, -1.6);
  function button() {
    if (f.hwButton) return [["Dwarf", "Three coins and a button. Four lots of luck. Mine's the cheap one."]];
    return [["Dwarf", "Dwarves leave nothing. Dwarves are thrifty."],
      ["", "He looks at the row of coins for a while. Then he twists a button off his coat and presses it into the dirt, face up."],
      () => { f.hwButton = true; save(); },
      ["Dwarf", "A button isn't nothing. It isn't a coin, either. Everybody's happy."]];
  }

  // ---- the way down, once it's found ----
  const path = group(L, GAP[0], 0, -2.7, 0, { name: "Path down into the wood", go: "akalea", show: () => !!f.foundSpring, stand: [GAP[0], -1.7] });
  path.add(new THREE.Mesh(boxG(1.3, 1.8, 0.5), mat({ alpha: 0 })));
  L.entries.akalea = [GAP[0], -1.3];

  company(L, {
    w: [3.8, 2.5], o: [2.4, 2.1],   // both to the right of the road, clear of the coins (the knight used to stand in front of the first one)
    wSay: () => f.foundSpring ? [["Sir Wendeline", "After you, friend. You found it. I only found thorns."]]
      : [["Sir Wendeline", "I could cut a way through. It would take a week, and my sword would sulk."]],
    oSay: highwayHint,
  });

  // Yellow butterflies over the gap, on the way back.
  const flies = [0, 1, 2, 3, 4].map((i) => put(L, boxG(0.08, 0.06, 0.01), mat({ color: 0xf0d040, em: 0.6 }), GAP[0], 1, -2));
  let swing = f.foundSpring ? 1 : 0;
  L.update = (t, dt) => {
    if (!AIR.ac && !busy && onRoad()) airStart();   // every visit: the sound stops whenever the dwarf leaves
    swing += ((f.foundSpring ? 1 : 0) - swing) * Math.min(1, dt * 2.5);
    gate[0].position.x = GAP[0] - 0.55 - swing * 0.85; gate[0].position.z = -2.5 - swing * 0.5; gate[0].rotation.y = swing * 0.9;
    gate[1].position.x = GAP[0] + 0.55 + swing * 0.85; gate[1].position.z = -2.55 - swing * 0.5; gate[1].rotation.y = -swing * 0.9;
    coins.forEach(({ m, spark, shown, i }) => {
      const wink = Math.max(0, Math.sin(t * 1.9 + i * 1.3)) ** 10;
      m.visible = shown();
      m.material.uniforms.uEm.value = found[i]() ? 0.25 : 0.45 + 0.55 * wink;
      spark.visible = shown() && !found[i]() && wink > 0.35;
      spark.scale.setScalar(0.5 + wink); spark.rotation.y = t * 3;
    });
    buttonM.visible = !!f.hwButton;
    flies.forEach((m, i) => {
      m.visible = !!f.back_highway;
      m.position.set(GAP[0] + Math.sin(t * 0.9 + i * 1.7) * 0.9, 0.9 + Math.sin(t * 1.6 + i) * 0.35 + i * 0.12, -2.0 + Math.cos(t * 0.7 + i * 2.3) * 0.5);
      m.scale.x = 0.4 + Math.abs(Math.sin(t * 14 + i)) * 0.8;
    });
  };
});
sceneGoal("highway", () => S.flags.foundSpring ? "Take the path down to the Spring of Akalea." : "Find the way to the Spring of Akalea.");
solvedRoom("highway", () => !!S.flags.foundSpring,
  [["", "The highway again. The gate in the brambles still stands open, and yellow butterflies have found it."]],
  [["", "The merchants' highway. The gate in the brambles stands open."]]);
checkpoint("Ch XIII: found the way to the spring", "highway", { hwCoin1: 1, hwCoin2: 1, foundSpring: 1 }, ["mallet"]);
checkpoint("Ch XIII: back on the highway", "highway", { hwCoin1: 1, hwCoin2: 1, foundSpring: 1, back_highway: 1 }, ["mallet"]);
