// 060-potion-cabinet.js: Chapter V, The Potion Master's Cabinet. Two rooms, one song.
// 1. The Crooked Wood: out of the ice caves, through dark pines, to a crooked hut that puffs
//    green smoke and bubbles. Knock, and Master Thistlebone lets you in.
// 2. The lab: Thistlebone (very old, very thin, always smiling) invented the walking turnips.
//    He only opens his back door for apprentices. The puzzle: he recites a recipe as a rhyme,
//    unlocks his cabinet, and the dwarf picks four of eight ingredients, in order.
//    The answer: turnip seed, spider legs, bottled rooster's crow, glow-worms.
//    The finished brew splashes out of the window into the turnip garden (that's Chapter VI).
// Song moments (the song is 2:03): at 0:27 the chimney / cauldron coughs out a burst of bubbles;
// at 1:31 the hut's window flashes and the jars in the lab rattle.

// ---------- the potion master ----------
function potionMasterSprite() {
  if (SPR.potionMaster) return;
  // Very tall, very thin, stooped, with a grin wider than his face and eyes like green glass.
  pixelSprite("potionMaster", [
    "...ssss...",
    "..ssssss..",
    ".wssssssw.",
    ".wsgssgsw.",
    "..ssssss..",
    ".kttttttk.",
    "..kmmmmk..",
    "..ssssss..",
    "...sSSs...",
    "....ss....",
    "..rrrrrr..",
    ".rrrrrrrr.",
    "srrraarrrs",
    "s.rraarr.s",
    "s.rraarr.s",
    "s.rrrrrr.s",
    "ss.rrrr.ss",
    "...rrrr...",
    "...rRRr...",
    "...R..R...",
    "...R..R...",
    "..kk..kk..",
  ], { w: "#e8e8e0", s: "#d8d0a8", S: "#a89c7c", g: "#a8ff70", k: "#1a1410", t: "#f8f8f0", m: "#5a1a1a",
       r: "#4a3a5a", R: "#2e2438", a: "#5a8a3a" });
}

// An empty holder inside another one.
function subGroup(parent, x, y, z) { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; }

// Little rising things: bubbles and smoke puffs. spawn(x, y, z) adds one; tick(dt, t) moves them.
// "bubble": shiny balls that wobble up and pop. "smoke": puffs that grow and fade.
function riser(L, kind, life, size) {
  const list = [], parent = new THREE.Group(); L.scene.add(parent);
  const geo = kind === "bubble" ? new THREE.SphereGeometry(1, 6, 4) : new THREE.IcosahedronGeometry(1, 0);
  const mats = kind === "bubble"
    ? [0xc0ffe0, 0xe0c0ff, 0xc0e0ff, 0xfff0c0].map((c) => mat({ color: c, em: 0.8, alpha: 0.45 }))
    : [0x8ac878, 0x6a9a5a, 0x9ab890].map((c) => mat({ color: c, em: 0.35, alpha: 0.55 }));
  return {
    spawn(x, y, z, big = 1) {
      const m = new THREE.Mesh(geo, mats[(rnd() * mats.length) | 0]);
      m.position.set(x, y, z); parent.add(m);
      list.push({ m, age: 0, life: life * (0.7 + rnd() * 0.6), s: size * big * (0.6 + rnd() * 0.8), ph: rnd() * 6, dx: (rnd() - 0.3) * 0.25 });
    },
    tick(dt, t) {
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i]; p.age += dt;
        const k = p.age / p.life;
        if (k >= 1) { parent.remove(p.m); list.splice(i, 1); continue; }
        if (kind === "bubble") {
          p.m.position.y += dt * 0.45; p.m.position.x += Math.sin(t * 3 + p.ph) * dt * 0.15;
          p.m.scale.setScalar(p.s * (k > 0.92 ? 1.4 : 1));   // swells just before it pops
        } else {
          p.m.position.y += dt * 0.5; p.m.position.x += p.dx * dt;
          p.m.scale.setScalar(p.s * (0.5 + k * 1.6) * (k > 0.7 ? (1 - k) / 0.3 : 1));
          p.m.rotation.y += dt * 0.5;
        }
      }
    },
  };
}

// ---------- 1. The Crooked Wood ----------
// Has the dwarf knocked on Thistlebone's door? (Its own flag: Chapter II's "knocked" is for the glass columns.
// Saves from before the split that are already past the knock count too.)
const hutKnocked = () => !!(S.flags.hutKnocked || S.flags.cabinetOpen || S.flags.potionDone);
chapterRoom("hutWood", {
  ch: 5, name: "The Crooked Wood", outdoor: true, w: 12, d: 8,
  floor: "leaves", floorColor: 0x8a9a7a,
  back: ["iceCave", "ice caves"],
  light: { amb: 0x707a80, dir: [0.5, -1, -0.3], dirCol: 0x707060, pts: [[[1.6, 1.3, -1.6], 0x9aff7a, 4]] },
  fog: [0x2a3430, 7, 26],
  onEnter: [["", "Out of the ice and into the daylight. The snow gives way to dark pines, and the pines lean in close."],
    ["", "In a clearing stands a crooked hut. Green smoke puffs from its chimney. Bubbles drift out of its window, and pop."],
    ["Orrin", "The potion master's house. I'd know that smell anywhere. Burnt sugar and bad ideas."],
    ["Sir Wendeline", "The road east runs through his land. We'll have to ask him nicely."]],
}, (L, R) => {
  const f = S.flags;
  // Snow left over from the caves, melting into the leaves.
  const snowM = mat({ color: 0xaab8bc, em: 0.05 });
  scatter(L, 7, [-6.5, -3.5, -3, 3], (x, z) => put(L, floorG(0.4 + rnd() * 0.6, 0.3 + rnd() * 0.4, 1, 1), snowM, x, 0.01, z, rnd() * 3));
  // Pines: stacked cones on a trunk.
  const pine = (x, z, s) => {
    put(L, boxG(0.16 * s, 0.6 * s, 0.16 * s), mat({ color: 0x3a2a1e }), x, 0, z);
    [[1.1, 0.5, 1.1], [0.85, 1.2, 0.95], [0.55, 1.85, 0.8]].forEach(([r, y, h]) =>
      put(L, new THREE.ConeGeometry(r * s, h * s, 6).translate(0, (h * s) / 2, 0), mat({ color: 0x1e3a24, em: 0.05 }), x, y * s, z));
  };
  [[-5.4, -3.4, 1.5], [-3.6, -4.6, 1.8], [-1.6, -4.4, 1.4], [4.8, -4.0, 1.7], [6.2, -2.2, 1.5], [-6.6, -0.6, 1.3],
    [6.6, 1.0, 1.2], [-8, -6, 2.2], [0, -8, 2.4], [8, -6, 2.2], [-11, -2, 2], [11, -1, 2]].forEach(([x, z, s]) => pine(x, z, s));

  // ---- the hut: leaning walls, a crooked roof, a chimney that has given up standing straight ----
  // Old standing stones among the pines, green with moss.
  menhir(L, -4.2, -3.8, 2.0, { lean: 0.12, color: 0xc8dcb8 });
  fallenStone(L, -3.0, -4.6, 1.8, { ry: -0.4, color: 0xc0d0b0 });
  menhir(L, 4.6, -4.4, 1.7, { lean: -0.2, sink: 0.2, color: 0xc8dcb8 });
  const HX = 1.6, HZ = -3.3, HS = 1.2;   // HS: the hut's size
  const hut = new THREE.Group(); hut.position.set(HX, 0, HZ); hut.scale.setScalar(HS); hut.rotation.z = 0.04; L.scene.add(hut);
  const plank = mat({ map: T.wood, color: 0x6a5040, rep: [2, 1] });
  put(L, boxG(2.8, 2.0, 2.0), plank, 0, 0.25, 0, 0, null, hut);
  [-1.2, 1.2].forEach((x) => put(L, boxG(0.18, 0.3, 0.18), mat({ color: 0x3a2a1e }), x, 0, 0.8, 0, null, hut));   // stilts
  put(L, new THREE.ConeGeometry(2.3, 1.6, 4).rotateY(Math.PI / 4).translate(0, 0.8, 0), mat({ color: 0x3a3a2a }), 0.1, 2.2, 0, 0, null, hut).rotation.z = -0.12;
  const chim = subGroup(hut, 0.9, 2.5, -0.3); chim.rotation.z = 0.2;
  put(L, boxG(0.35, 1.0, 0.35), mat({ map: T.stone, color: 0x7a7068 }), 0, 0, 0, 0, null, chim);
  // A round window that glows green, and the door.
  const winM = mat({ color: 0x9aff7a, em: 1 });
  put(L, new THREE.CircleGeometry(0.28, 8), winM, -0.75, 1.45, 1.01, 0, null, hut);
  put(L, planeG(0.75, 1.3), mat({ map: doorTex("#2a1e14", "#5a3e28") }), 0.45, 0.25, 1.01, 0, null, hut);
  put(L, boxG(0.9, 0.08, 0.5), mat({ map: T.wood }), 0.45, 0.2, 1.25, 0, null, hut);   // doorstep
  // Glass jars on the windowsill.
  [[-1.0, 0x8aff6a], [-0.75, 0xff6aa0], [-0.5, 0x6aa0ff]].forEach(([x, c]) => put(L, boxG(0.1, 0.16, 0.1), mat({ color: c, em: 0.7 }), x, 1.1, 1.05, 0, null, hut));

  solid(L, HX, HZ, 2.8 * HS, 2.0 * HS);   // the hut
  const doorAt = [HX + 0.45 * HS, HZ + 1.05 * HS], stand = [HX + 0.45 * HS, -1.5];
  const doorBox = () => new THREE.Mesh(boxG(0.8 * HS, 1.4 * HS, 0.1).translate(0, 0.3 * HS, 0), mat({ alpha: 0 }));
  group(L, doorAt[0], 0, doorAt[1], 0, {
    name: "The potion master's door", show: () => !hutKnocked(),
    say: () => [["", "The dwarf knocks. Inside, glass clinks, something bubbles, and someone giggles."],
      ["", "The door creaks open. A face peers down from very high up: long, pale, and grinning. The grin is much too wide."],
      ["Master Thistlebone", "Visitors! Oh, how lovely. Do come in. Mind the jars. Some of them bite."],
      ["Master Thistlebone", "And Orrin! Still chasing that eye on the mountain? Three hundred years now, isn't it?"],
      ["Orrin", "Hush, Thistlebone. You're thinking of someone else."],
      () => { f.hutKnocked = true; save(); renderExits(); setTimeout(() => goLevel("potionShop", "hutWood"), 0); }],
    stand,
  }).add(doorBox());
  group(L, doorAt[0], 0, doorAt[1], 0, { name: "Door to the potion master's", go: "potionShop", show: () => !!hutKnocked(), stand }).add(doorBox());
  L.entries.potionShop = [stand[0], stand[1] + 0.3];

  const sign = group(L, -0.6, 0, -1.9, 0.15, {
    name: "Sign by the path",
    say: [["", "A sign, hand-painted in very thin, very neat letters:"],
      ["", "THISTLEBONE. Potions, tonics, and improvements. Knock. Then wait. Then wait some more."],
      ["Dwarf", "Improvements to what?"]],
    stand: [-0.6, -1.0],
  });
  put(L, boxG(0.08, 1.0, 0.08), mat({ map: T.wood }), 0, 0, 0, 0, null, sign);
  solidCircle(L, -0.6, -1.9, 0.12);
  put(L, planeG(0.9, 0.42), mat({ map: label(["THISTLEBONE", "POTIONS"], 64, 30, "#d8c8a0", "#2a1e14", "#4a3a2a") }), 0, 0.85, 0.05, 0, null, sign);

  // His turnip patch, by the hut. The turnips have... toes. A hint of what's coming.
  const patch = group(L, -2.6, 0, -1.6, 0, {
    name: "Turnip patch",
    say: () => f.saw_turnipToes ? [["", "One of the turnips wiggles its toes at the dwarf. He pretends not to see."]]
      : [() => { f.saw_turnipToes = true; save(); },
        ["", "A neat little patch of turnips, fat and purple."],
        ["", "Peeking out of the soil under each one: a row of tiny pale toes."],
        ["Dwarf", "Turnips don't have toes. Not on the hill, they don't."],
        ["Orrin", "Don't stare. It encourages them."]],
    stand: [-2.0, -0.7],
  });
  const soil = mat({ color: 0x3a2a1e }), purple = mat({ color: 0xa04a8a, em: 0.2 }), leaf = mat({ color: 0x4a8a2a }), toe = mat({ color: 0xd8c8b0 });
  put(L, boxG(1.8, 0.12, 0.9), soil, 0, 0, 0, 0, null, patch);
  solid(L, -2.6, -1.6, 1.8, 0.9);
  const toes = [];
  [[-0.6, -0.2], [0, 0.15], [0.6, -0.15], [-0.3, 0.3], [0.35, -0.35]].forEach(([x, z]) => {
    put(L, new THREE.SphereGeometry(0.13, 6, 4), purple, x, 0.17, z, 0, null, patch);
    put(L, boxG(0.04, 0.18, 0.04), leaf, x, 0.27, z, 0, null, patch);
    [-0.06, 0, 0.06].forEach((dx) => toes.push(put(L, boxG(0.035, 0.03, 0.06), toe, x + dx, 0.06, z + 0.13, 0, null, patch)));
  });

  // ---- the mushroom house: grown overnight where the finished brew splashed out of the window ----
  // Only there once the dwarf has come back from the lab with the potion done (back_potionShop).
  const MX = 5.1, MZ = -0.7, MS = 1.4;   // MS: its size
  const mushHere = () => !!(f.potionDone && f.back_potionShop);
  const mush = group(L, MX, 0, MZ, 0.1); mush.scale.setScalar(MS);
  let knocks = 0, dark = 0, out = false;
  const mushBody = group(L, 0, 0, 0, 0, {
    name: "Toadstool house",
    show: mushHere,
    say: [["Dwarf", "A toadstool as big as me. With a door."],
      ["Orrin", "That wasn't here before. Thistlebone's tonic splashed out of the window. Be polite to it."]],
    stand: [MX - 0.8, MZ + 1.9],
  });
  mush.add(mushBody);
  const stalkM = mat({ color: 0xd2c8ac, em: 0.1 }), capM = mat({ color: 0x9a3a34, em: 0.12 }), spotM = mat({ color: 0xd8cfb8, em: 0.15 });
  put(L, new THREE.CylinderGeometry(0.36, 0.46, 0.85, 8).translate(0, 0.425, 0), stalkM, 0, 0, 0, 0, null, mushBody);
  put(L, new THREE.SphereGeometry(0.9, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.62, 1), capM, 0, 0.82, 0, 0, null, mushBody);
  put(L, new THREE.CircleGeometry(0.9, 10).rotateX(Math.PI / 2), mat({ color: 0x6a5a48 }), 0, 0.82, 0, 0, null, mushBody);   // dark gills underneath
  [[0.1, -0.3, 0.25], [0.45, 0.3, 0.16], [-0.5, 0.25, 0.2], [-0.15, 0.6, 0.13], [0.6, -0.15, 0.12], [-0.45, -0.35, 0.14], [0.2, 0.72, 0.1]].forEach(([x, z, r]) => {
    const rr = Math.hypot(x, z) / 0.9, y = 0.82 + Math.sqrt(Math.max(0, 1 - rr * rr)) * 0.558;
    put(L, new THREE.SphereGeometry(r, 6, 4).scale(1, 0.35, 1), spotM, x, y - 0.015, z, 0, null, mushBody);
  });
  // A crooked little chimney on the cap.
  const mchim = subGroup(mush, -0.3, 1.28, -0.2); mchim.rotation.z = -0.25;
  put(L, boxG(0.14, 0.3, 0.14), mat({ map: T.stone, color: 0x7a7068 }), 0, 0, 0, 0, null, mchim);
  // The tiny round door, a round window with a warm light, and a doorstep.
  const mdoor = group(L, 0, 0, 0, 0, {
    name: "Tiny round door", show: mushHere, stand: [MX - 0.5, MZ + 1.7],
    say: () => {
      knocks++;
      if (knocks === 1) return [["", "The dwarf knocks on the tiny round door. Tock, tock."], () => { out = true; },
        ["", "The window light goes out. A voice no bigger than a button says: \"Mind the step.\""],
        ["", "There is no step. The dwarf checks anyway."],
        () => { out = false; },
        ["", "The light comes back on. \"We've only just moved in,\" says the voice."]];
      if (knocks === 2) return [["", "Tock, tock. The window blinks twice."], () => { dark = 1.0; },
        ["", "\"Still no chair!\" squeaks the voice. \"Come back when there is a chair!\""]];
      return [["", "The window glows a little warmer. Nobody answers. Someone inside is pretending to be out."]];
    },
  });
  mush.add(mdoor);
  put(L, new THREE.CircleGeometry(0.2, 12), mat({ color: 0x2e1e12 }), 0, 0.3, 0.435, 0, null, mdoor);
  put(L, new THREE.CircleGeometry(0.15, 12), mat({ map: doorTex("#2a1e14", "#7a5434") }), 0, 0.3, 0.44, 0, null, mdoor);
  put(L, boxG(0.34, 0.05, 0.22), mat({ map: T.stone, color: 0x8a8070 }), 0, 0, 0.55, 0, null, mdoor);
  const mwinM = mat({ color: 0xffd070, em: 1 });
  const mwin = put(L, new THREE.CircleGeometry(0.09, 8), mwinM, -0.26, 0.6, 0.27, -0.7, null, mushBody);
  solidCircle(L, MX, MZ, 0.6 * MS, mushHere);
  const msmoke = riser(L, "smoke", 2.4, 0.09);
  let msmokeT = 0;
  const mtop = new THREE.Vector3();
  mush.visible = false;

  // ---- the company ----
  company(L, {
    w: [-2.4, 2.5], o: [3.4, 1.2],
    wSay: () => hutKnocked() ? [["Sir Wendeline", "After you. I insist. No, really, I insist."]]
      : [["Sir Wendeline", "I've fought trolls. I've fought a bear. I don't like the look of that hut."]],
    oSay: () => hutKnocked() ? [["Orrin", "In we go. Don't drink anything. Don't touch anything. Don't let him improve you."]]
      : [["Orrin", "Thistlebone has been brewing in these woods since before I had a beard. Clever. Very clever."],
        ["Orrin", "Too clever. Knock on his door, dwarf. Politely."]],
  });

  // ---- smoke and bubbles ----
  const smoke = riser(L, "smoke", 3.2, 0.22), bubbles = riser(L, "bubble", 3.0, 0.07);
  let smokeT = 0, bubbleT = 0, flash = 0;
  const top = new THREE.Vector3();
  L.cues = [
    [27, () => { for (let i = 0; i < 14; i++) { top.set((rnd() - 0.5) * 0.4, 1.1 + rnd() * 0.5, 0); chim.localToWorld(top); bubbles.spawn(top.x, top.y, top.z, 1.6); } }],
    [91, () => { flash = 1.5; if (!talking() && !f.heardGiggle) { f.heardGiggle = true; save(); say([["", "The hut's window flashes bright green. From inside comes a long, high giggle."]]); } }],
  ];
  L.update = (t, dt) => {
    smokeT -= dt; bubbleT -= dt;
    if (smokeT <= 0) { top.set(0, 1.05, 0); chim.localToWorld(top); smoke.spawn(top.x, top.y, top.z); smokeT = 0.35 - SONG.energy * 0.15; }
    if (bubbleT <= 0) { top.set(-0.75 + (rnd() - 0.5) * 0.3, 1.5, 1.1); hut.localToWorld(top); bubbles.spawn(top.x, top.y, top.z); bubbleT = 0.5 + rnd() * 0.6 - SONG.energy * 0.2; }
    smoke.tick(dt, t); bubbles.tick(dt, t);
    mush.visible = mushHere();
    dark = Math.max(0, dark - dt);
    mwinM.uniforms.uEm.value = out || (dark > 0 && Math.floor(dark * 5) % 2) ? 0.05 : 0.9 + SONG.beat * 0.1;
    msmokeT -= dt;
    if (mush.visible && msmokeT <= 0) { mtop.set(0, 0.2, 0); mchim.localToWorld(mtop); msmoke.spawn(mtop.x, mtop.y, mtop.z); msmokeT = 0.8; }
    msmoke.tick(dt, t);
    flash = Math.max(0, flash - dt);
    winM.uniforms.uEm.value = 0.75 + SONG.beat * 0.15 + flash;
    winM.uniforms.uColor.value.setHex(flash > 0 && Math.floor(flash * 8) % 2 ? 0xffffff : 0x9aff7a);
    toes.forEach((m, i) => { m.position.y = 0.06 + Math.max(0, Math.sin(t * 5 + i * 1.7)) * 0.025; });
  };
});
sceneGoal("hutWood", () => hutKnocked() ? "Go into the potion master's hut." : "Knock on the potion master's door.");
RETURNS.hutWood = () => S.flags.back_potionShop
  ? [["", "Green smoke still puffs from the crooked chimney. Beside the hut, where the brew splashed, a fat toadstool has sprung up, with a door."]]
  : [["", "Green smoke still puffs from the crooked chimney. Somewhere inside, something giggles."]];

// ---------- 2. The lab ----------
// The cabinet's ingredients. The first four, in this order, are the answer.
// oops: what the cauldron does when this one goes in at the wrong place.
const INGREDIENTS = [
  { id: "seed", ico: "🌰", name: "Turnip seed", oops: ["", "The turnip seed goes in at the wrong moment. It sinks, sulking. The brew turns the colour of old socks."] },
  { id: "legs", ico: "🕷️", name: "Spider legs", oops: ["", "The spider legs go in at the wrong moment. They scrabble round the pot, and the brew turns the colour of old socks."] },
  { id: "crow", ico: "🐓", name: "Bottled rooster's crow", oops: ["", "The rooster's crow goes in at the wrong moment. Cock-a-doodle-blub. The brew turns the colour of old socks."] },
  { id: "glow", ico: "🐛", name: "Glow-worms", oops: ["", "The glow-worms go in at the wrong moment. They wink out, one by one. The brew turns the colour of old socks."] },
  { id: "poppy", ico: "🌺", name: "Poppy dust", oops: ["", "In goes the poppy dust. A pink cloud puffs up. Everybody yawns, and the brew goes grey and sleepy."] },
  { id: "frost", ico: "❄️", name: "Ice-elf frost", oops: ["", "In goes the ice-elf frost. Crack! The whole cauldron freezes solid, spoon and all."] },
  { id: "bat", ico: "🦇", name: "Bat wing", oops: ["", "In goes the bat wing. The brew sprouts two leathery wings, flaps once, and flops back into the pot."] },
  { id: "honey", ico: "🍯", name: "Honey", oops: ["", "In goes the honey. The brew goes thick and gluey. The spoon stands up on its own."] },
];
const RECIPE = ["seed", "legs", "crow", "glow"];
const RIDDLE = [["Master Thistlebone", "First a seed, asleep in the ground."],
  ["Master Thistlebone", "Then legs to walk it, eight around."],
  ["Master Thistlebone", "Then wake it with the morning's cry."],
  ["Master Thistlebone", "And last, a light to see it by."]];

// What happens when four ingredients go in. Right: the tonic. Wrong: the first wrong one spoils it,
// and the cauldron's reaction shows which one it was, so the player can work it out.
function brewLines(picks) {
  const f = S.flags;
  const bad = picks.findIndex((id, i) => id !== RECIPE[i]);
  if (bad < 0) return [
    ["", "Seed. Spider legs. The rooster's crow. Glow-worms. The cauldron goes very quiet."],
    ["", "Then it glows, bright green. Something inside it waves."],
    ["Master Thistlebone", "Perfect. Perfect! My Waking Root Tonic! The very brew that taught my turnips to walk!"],
    ["Dwarf", "You did what to the turnips?"],
    ["Master Thistlebone", "Gave them legs, little dwarf. And arms. And opinions. Hee hee hee."],
    ["", "He is so pleased that he dances. His elbow knocks the cauldron, and a great green splash flies out of the window, into the turnip garden."],
    () => { f.potionDone = true; save(); renderExits(); },
    ["", "Outside, in the dark, something rustles. Then something else. Then a great many somethings."],
    ["Master Thistlebone", "Oh dear. Oh, my darlings. That was a whole cauldron."],
    ["Master Thistlebone", "Well! A promise is a promise. The back door is open. Do give the turnips my love."],
    ["Orrin", "I have a very bad feeling about the turnips."],
  ];
  f.brewFails = (f.brewFails || 0) + 1; save();
  const ing = INGREDIENTS.find((x) => x.id === picks[bad]);
  const giggle = [
    ["Master Thistlebone", "Hee hee! Wrong, wrong, wrong. Again, little dwarf!"],
    ["Master Thistlebone", "Oh, that smell. Delicious. Also wrong."],
    ["Master Thistlebone", "Listen to the rhyme, little dwarf. The rhyme knows."],
  ][(f.brewFails - 1) % 3];
  return [
    ing.oops,
    giggle,
    ["", "Thistlebone tips the mess out of the window. The cabinet waits."],
  ];
}

// The open cabinet: eight drawers to pick from, four places in the cauldron.
const CABINET = { el: null, picks: [] };
function openCabinet() {
  if (!CABINET.el) {
    const st = document.createElement("style");
    st.textContent = `#cabinet { position: absolute; inset: 0; background: rgba(10, 6, 14, .9); display: grid; place-items: center; z-index: 5; }
      #cabinet[hidden] { display: none; }
      #cabinet .cabBox { width: 88%; background: linear-gradient(#3a2418, #1a100a); border: calc(var(--u) * 1.5) solid #8a6a3a;
        border-radius: calc(var(--u) * 3); padding: calc(var(--u) * 5); color: #f0e0c0; font-size: calc(var(--u) * 6); display: grid; gap: calc(var(--u) * 4); }
      #cabinet h2 { margin: 0; font-size: calc(var(--u) * 7.5); color: #ffd23f; text-align: center; font-weight: 700; }
      #cabinet .drawers { display: grid; grid-template-columns: repeat(4, 1fr); gap: calc(var(--u) * 2.5); }
      #cabinet .cabBtn { background: #2a1a10; border: calc(var(--u) * 0.8) solid #6a4a2a; border-radius: calc(var(--u) * 2); color: #f0e0c0;
        font-size: calc(var(--u) * 5); padding: calc(var(--u) * 2.5) calc(var(--u)); cursor: pointer; display: grid; gap: calc(var(--u)); justify-items: center; line-height: 1.2; }
      #cabinet .cabBtn .ico { font-size: calc(var(--u) * 10); }
      #cabinet .cabBtn:hover:not(:disabled), #cabinet .cabBtn:focus-visible { border-color: #ffd23f; outline: none; }
      #cabinet .cabBtn:disabled { opacity: .35; cursor: default; }
      #cabinet .bowl { display: flex; justify-content: center; gap: calc(var(--u) * 3); }
      #cabinet .slot { width: calc(var(--u) * 16); height: calc(var(--u) * 16); border: calc(var(--u) * 0.8) dashed #8a6a3a; border-radius: 50%;
        display: grid; place-items: center; font-size: calc(var(--u) * 9); color: #8a6a3a; }
      #cabinet .row { display: flex; justify-content: center; gap: calc(var(--u) * 3); }
      #cabinet .row button { background: #4a3020; border: calc(var(--u) * 0.6) solid #8a6a3a; color: #f0e0c0; border-radius: calc(var(--u) * 2);
        font-size: calc(var(--u) * 5.5); padding: calc(var(--u) * 2) calc(var(--u) * 4); cursor: pointer; }
      #cabinet .row button:disabled { opacity: .4; cursor: default; }
      #cabinet .hint { text-align: center; color: #c8b090; font-size: calc(var(--u) * 5); }`;
    document.head.appendChild(st);
    const el = document.createElement("div"); el.id = "cabinet"; el.hidden = true;
    el.innerHTML = `<div class="cabBox" role="dialog" aria-label="The potion master's cabinet">
      <h2>The Potion Master's Cabinet</h2>
      <div class="hint">Pick four ingredients, in order. Each one goes straight into the cauldron.</div>
      <div class="drawers"></div>
      <div class="bowl">${RECIPE.map(() => '<div class="slot"></div>').join("")}</div>
      <div class="row"><button class="cabUndo">Take the last one back</button><button class="cabClose">Close the cabinet</button></div></div>`;
    el.addEventListener("click", (e) => e.stopPropagation());
    el.addEventListener("pointerdown", (e) => e.stopPropagation());
    el.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCabinet(); });
    const dr = el.querySelector(".drawers");
    INGREDIENTS.forEach((ing) => {
      const b = document.createElement("button"); b.className = "cabBtn"; b.dataset.id = ing.id;
      b.innerHTML = `<span class="ico">${ing.ico}</span><span>${ing.name}</span>`;
      b.onclick = () => pickIngredient(ing.id);
      dr.appendChild(b);
    });
    el.querySelector(".cabUndo").onclick = () => { CABINET.picks.pop(); drawCabinet(); };
    el.querySelector(".cabClose").onclick = () => closeCabinet();
    $("peek").parentElement.appendChild(el);
    CABINET.el = el;
  }
  CABINET.picks = []; drawCabinet();
  CABINET.el.hidden = false; busy = true;
  CABINET.el.querySelector(".cabBtn").focus();
}
function drawCabinet() {
  const el = CABINET.el, p = CABINET.picks;
  el.querySelectorAll(".slot").forEach((s, i) => { s.textContent = p[i] ? INGREDIENTS.find((x) => x.id === p[i]).ico : String(i + 1); });
  el.querySelectorAll(".cabBtn").forEach((b) => { b.disabled = p.includes(b.dataset.id) || p.length >= RECIPE.length; });
  el.querySelector(".cabUndo").disabled = !p.length || p.length >= RECIPE.length;
}
function closeCabinet() { if (CABINET.el) CABINET.el.hidden = true; busy = false; }
function pickIngredient(id) {
  if (CABINET.picks.includes(id) || CABINET.picks.length >= RECIPE.length) return;
  CABINET.picks.push(id); drawCabinet();
  if (CABINET.picks.length < RECIPE.length) return;
  const picks = CABINET.picks.slice();
  setTimeout(() => { closeCabinet(); say(brewLines(picks)); }, 500);
}

// Orrin's hints get plainer each time the brew goes wrong.
function potionHint() {
  const f = S.flags, n = f.brewFails || 0;
  if (f.back_potionShop) return [["Orrin", "If he offers you anything to drink, say no. If he insists, say no louder."]];
  if (f.potionDone) return [["Orrin", "Out the back, and quickly. Before he thinks of something else to improve."]];
  if (!f.cabinetOpen) return [["Orrin", "Ask him what he wants, dwarf. He's dying to tell you. Look at that smile."]];
  if (n === 0) return [["Orrin", "Take the rhyme one line at a time. Each line is one drawer in that cabinet."]];
  if (n === 1) return [["Orrin", "A seed, asleep in the ground. It sounds sleepy, but it isn't poppy dust. It's a seed."],
    ["Orrin", "And what has eight legs? Not a bat."]];
  if (n === 2) return [["Orrin", "Seed. Then eight legs: the spider. Then the morning's cry: who cries out every morning? A rooster."],
    ["Orrin", "And a light to see by, last of all. A little light that wriggles."]];
  return [["Orrin", "Seed, spider legs, rooster's crow, glow-worms. In that order. Don't tell him I told you."]];
}

chapterRoom("potionShop", {
  ch: 5, name: "The Potion Master's Lab", w: 9, d: 6.5, h: 3.0,
  wall: "wood", floor: "wood", ceil: 0x1a120c,
  back: ["hutWood", "crooked wood"],
  light: { amb: 0x504038, dir: [0.3, -1, -0.4], dirCol: 0x403028, pts: [[[-0.6, 1.4, -0.4], 0x9aff7a, 5], [[2.4, 2.0, -1.5], 0xffb070, 4]] },
  fog: [0x0c0806, 8, 18],
  onEnter: [["", "Inside, everything bubbles. Jars, pots, glass tubes, and a cauldron as big as a bathtub."],
    ["Master Thistlebone", "Welcome, welcome. I am Thistlebone. Potions, tonics, and improvements."],
    ["Dwarf", "Improvements?"],
    ["Master Thistlebone", "Turnips, mostly. Turnips were so very... still. So I gave them a little something. Hee hee."],
    ["Sir Wendeline", "We're going east, sir. Your back door is the only way."],
    ["Master Thistlebone", "My back door opens for apprentices. Only apprentices."],
    ["Master Thistlebone", "Brew my favourite potion, little dwarf, and you may pass. Come and ask me for the recipe."]],
}, (L, R) => {
  const f = S.flags;
  potionMasterSprite();
  const brass = mat({ color: 0xc8a040, em: 0.2 });

  // ---- shelves of bottles on the back wall, and herbs hanging from the beams ----
  const jars = [];
  [0.9, 1.5, 2.1].forEach((y) => {
    put(L, boxG(3.0, 0.06, 0.35), mat({ map: T.wood, color: 0x7a5a3a }), -2.4, y, -3.0);
    scatter(L, 7, [-3.7, -1.1, -3.05, -2.95], (x, z) => jars.push(put(L, boxG(0.12, 0.24, 0.12), mat({ color: [0xc03030, 0x30a050, 0x4050c0, 0xc0a020, 0x8030a0][(rnd() * 5) | 0], em: 0.5 }), x, y + 0.06, z)));
  });
  const shelf = group(L, -2.4, 0, -2.6, 0, {
    name: "Bottle shelves",
    say: [["Dwarf", "Labels. 'Elixir of Mild Courage'. 'Tonic of Remembering Names'. 'DO NOT'."],
      ["Master Thistlebone", "Ah, the DO NOT. One of my best. Never found out what it does. Hee hee."]],
    stand: [-2.4, -1.4],
  });
  put(L, boxG(3.0, 0.1, 0.1), mat({ color: 0x3a2a1a }), 0, 0.4, 0, 0, null, shelf);
  solid(L, -2.4, -2.9, 3.0, 0.7);
  scatter(L, 9, [-4, 4, -2.8, 0.5], (x, z) => put(L, boxG(0.08, 0.35 + rnd() * 0.25, 0.08), mat({ color: [0x4a6a2a, 0x6a5a2a, 0x7a3a3a][(rnd() * 3) | 0] }), x, 2.5, z));

  // ---- the cauldron, bubbling green ----
  const CX = -0.6, CZ = -0.6;
  const cauldron = group(L, CX, 0, CZ, 0, {
    name: "Cauldron",
    say: () => f.potionDone ? [["", "The cauldron is empty now, but still warm. A green ring marks where the tonic was."]]
      : [["", "A great black cauldron on three iron legs. Something green bubbles in it, and every bubble pops with a tiny giggle."],
        ["Dwarf", "Even the soup laughs at you here."]],
    use: { mallet: () => [["", "Bonnng. The cauldron rings, and every bottle on the shelves rings back."], ["Master Thistlebone", "Hee! Do that again. No, don't."]] },
    stand: [CX + 1.0, CZ + 0.8],
  });
  put(L, new THREE.CylinderGeometry(0.55, 0.42, 0.6, 9), mat({ color: 0x1c1c1c }), 0, 0.5, 0, 0, null, cauldron);
  put(L, new THREE.TorusGeometry(0.55, 0.05, 4, 9).rotateX(Math.PI / 2), mat({ color: 0x2a2a2a }), 0, 0.8, 0, 0, null, cauldron);
  [0, 2.1, 4.2].forEach((a) => put(L, boxG(0.06, 0.25, 0.06), mat({ color: 0x1a1a1a }), Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35, 0, null, cauldron));
  solidCircle(L, CX, CZ, 0.55);
  const brewM = mat({ color: 0x80ff60, em: 1 });
  const brew = put(L, new THREE.CircleGeometry(0.5, 9).rotateX(-Math.PI / 2), brewM, 0, 0.76, 0, 0, null, cauldron);
  put(L, new THREE.ConeGeometry(0.3, 0.25, 6).translate(0, 0.12, 0), mat({ color: 0xff7a2a, em: 1 }), 0, 0, 0, 0, null, cauldron);   // the fire under it

  // ---- the workbench: glass tubes and brass scales ----
  const bench = group(L, 2.6, 0, 0.5, 0, {
    name: "Workbench",
    say: [["", "Glass tubes twist and loop across the bench. Something pink climbs one, slowly, then slides back down."],
      ["Dwarf", "And a set of brass scales, weighing a feather against a tooth."]],
    stand: [2.6, 1.4],
  });
  put(L, boxG(1.6, 0.8, 0.7), mat({ map: T.wood }), 0, 0, 0, 0, null, bench);
  solid(L, 2.6, 0.5, 1.6, 0.7);
  const glass = mat({ color: 0xd0f0ff, em: 0.4, alpha: 0.5 });
  [[-0.5, 0xff6aa0], [-0.15, 0x6aa0ff], [0.2, 0xffd23f]].forEach(([x, c]) => {
    put(L, new THREE.SphereGeometry(0.13, 7, 5), glass, x, 0.93, 0.05, 0, null, bench);
    put(L, new THREE.SphereGeometry(0.1, 7, 5), mat({ color: c, em: 0.8 }), x, 0.9, 0.05, 0, null, bench);
    put(L, new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4), glass, x + 0.1, 1.2, 0.05, 0, null, bench).rotation.z = -0.5;
  });
  put(L, boxG(0.04, 0.4, 0.04), brass, 0.55, 0.8, 0, 0, null, bench);
  put(L, boxG(0.5, 0.03, 0.03), brass, 0.55, 1.2, 0, 0, null, bench);
  [0.3, 0.8].forEach((x) => put(L, new THREE.CylinderGeometry(0.1, 0.08, 0.03, 7), brass, x, 1.0, 0, 0, null, bench));

  // ---- the recipe slate, so the rhyme can be read again ----
  onWall(L, "back", R, label(["FIRST A SEED", "THEN LEGS", "THEN THE CRY", "THEN A LIGHT"], 64, 48, "#1e2420", "#e8e8d8", "#5a4a32"), 0.9, 0.7, 0.3, 1.3, {
    name: "Recipe slate", show: () => !!f.cabinetOpen,
    say: [["", "The recipe, chalked on a slate in thin, neat letters."],
      ["", "First a seed, asleep in the ground."], ["", "Then legs to walk it, eight around."],
      ["", "Then wake it with the morning's cry."], ["", "And last, a light to see it by."]],
    stand: [0.3, -1.6],
  });

  // ---- the cabinet: two doors that swing open once he unlocks it ----
  const KX = 2.0, KZ = -2.85;
  const cab = group(L, KX, 0, KZ, 0, {
    name: "The Potion Master's Cabinet",
    say: () => {
      if (f.potionDone) return [["", "The cabinet stands open. A hundred tiny drawers, each one labelled in spidery writing."]];
      if (!f.cabinetOpen) return [["", "A tall black cabinet, locked. The keyhole is shaped like a smile."], ["Dwarf", "Of course it is."]];
      return [openCabinet];
    },
    stand: [KX, -1.5],
  });
  const cabM = mat({ color: 0x1a1410 }), drawerM = mat({ color: 0x3a2a1e }), knob = mat({ color: 0xc8a040, em: 0.3 });
  put(L, boxG(1.4, 2.3, 0.5), cabM, 0, 0, 0, 0, null, cab);
  solid(L, KX, KZ, 1.4, 0.5);
  // The drawers inside, seen when the doors open.
  for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
    put(L, boxG(0.36, 0.3, 0.02), drawerM, -0.4 + c * 0.4, 0.35 + r * 0.38, 0.26, 0, null, cab);
    put(L, boxG(0.05, 0.05, 0.03), knob, -0.4 + c * 0.4, 0.5 + r * 0.38, 0.28, 0, null, cab);
  }
  const doors = [-1, 1].map((s) => {
    const hinge = subGroup(cab, s * 0.7, 0, 0.27);
    put(L, boxG(0.7, 2.2, 0.04), cabM, -s * 0.35, 0.05, 0, 0, null, hinge);
    put(L, boxG(0.06, 0.06, 0.04), knob, -s * 0.62, 1.15, 0.03, 0, null, hinge);
    return { hinge, s };
  });
  // A window onto the dark turnip garden.
  onWall(L, "right", R, C(16, 16, (x) => { x.fillStyle = "#0c1020"; x.fillRect(0, 0, 16, 16); x.fillStyle = "#3a2a1e"; x.fillRect(7, 0, 2, 16); x.fillRect(0, 7, 16, 2); x.fillStyle = "#e8e8c0"; x.fillRect(3, 3, 1, 1); x.fillRect(12, 4, 1, 1); }), 0.8, 0.8, -1.2, 1.5, {
    name: "Window",
    say: () => f.potionDone ? [["", "Out in the dark garden, the turnips are standing up. One of them waves."]]
      : [["", "A window onto the back garden. Rows of turnips, and the night coming on."]],
    stand: [3.2, -0.4],
  });

  // ---- Master Thistlebone ----
  function tonicLines() {   // coming back: the bonus is a sip of the Tonic of Ever-Smiling
    if (f.tonicDrunk) return [["Master Thistlebone", "Back again! Another sip? No? Hee hee."]];
    return [["Master Thistlebone", "My apprentice! You came back! A present, then. A sip of my Tonic of Ever-Smiling."],
      { choices: [
        ["Take a sip.", () => [() => { f.tonicDrunk = true; save(); },
          ["", "The dwarf takes the tiniest sip. His mouth stretches into a grin. It keeps going, all the way to his ears."],
          ["Sir Wendeline", "Stop that. It's horrible."],
          ["Dwarf", "I can't! I'm trying! Mmmf."],
          ["", "After a while, the grin wears off. Mostly."],
          ["Master Thistlebone", "Hee hee. It suits you."]]],
        ["No thank you.", () => [["Master Thistlebone", "Your loss, apprentice. Hee hee."]]],
      ] }];
  }
  const master = addChar(L, "potionMaster", CX - 1.1, CZ + 0.2, 1.95, {
    name: "Master Thistlebone",
    say: () => {
      if (f.back_potionShop) return tonicLines();
      if (f.potionDone) return [["Master Thistlebone", "Off you go, apprentice. Out the back. Mind the turnips. They're very lively now. Hee hee."]];
      if (!f.cabinetOpen) return [
        ["Master Thistlebone", "The recipe! Yes, yes. Listen close. I only say it in rhyme."],
        ...RIDDLE,
        ["", "He takes a little key from behind his ear, and unlocks the tall black cabinet. The doors creak open on their own."],
        () => { f.cabinetOpen = true; save(); },
        ["Master Thistlebone", "Everything you need is in my cabinet. Four things, in the right order. Hee hee."]];
      return [["Master Thistlebone", "Stuck, little dwarf?"], { choices: [
        ["Say the recipe again.", () => [["Master Thistlebone", "Again? Oh, gladly."], ...RIDDLE]],
        ["Why are you always smiling?", () => [["Master Thistlebone", "Tonic of Ever-Smiling. I tested it on myself, fifty years ago."],
          ["Master Thistlebone", "It hasn't worn off. Hee. Hee hee."]]],
        ["Never mind.", () => [["Master Thistlebone", "Hee hee."]]],
      ] }];
    },
    use: { mallet: () => [["Master Thistlebone", "Tap me with that and I'll turn you into a turnip. A walking one. Hee hee."]] },
    stand: [CX - 0.2, CZ + 0.8],
  }, "Master Thistlebone");

  // ---- the company ----
  company(L, {
    w: [-2.5, 0.2], o: [0.9, 1.4],
    wSay: () => f.potionDone ? [["Sir Wendeline", "That giggling. I'll hear it in my sleep."]]
      : [["Sir Wendeline", "I'd rather fight a troll than drink anything in here."]],
    oSay: potionHint,
  });

  // The back door, out to the turnip garden, shut until the tonic is brewed.
  gatedExit(L, R, false, "turnipField", "turnip garden", () => !!f.potionDone,
    () => [["", "Locked. A brass plate on the door says: APPRENTICES ONLY."],
      f.cabinetOpen ? ["Master Thistlebone", "Brew my potion first, little dwarf. Hee hee."] : ["Master Thistlebone", "Ah ah ah. Ask me for the recipe first."]]);

  // ---- bubbles and steam ----
  const steam = riser(L, "smoke", 2.4, 0.14), bubbles = riser(L, "bubble", 2.6, 0.05);
  let steamT = 0, bubbleT = 0, rattle = 0, burst = 0;
  L.cues = [
    [27, () => { burst = 0.6; for (let i = 0; i < 12; i++) bubbles.spawn(CX + (rnd() - 0.5) * 0.7, 0.85, CZ + (rnd() - 0.5) * 0.7, 2); }],
    [91, () => { rattle = 2.5; }],
  ];
  const jarY = jars.map((j) => j.position.y);
  L.update = (t, dt) => {
    steamT -= dt; bubbleT -= dt;
    if (!f.potionDone && steamT <= 0) { steam.spawn(CX + (rnd() - 0.5) * 0.5, 0.9, CZ + (rnd() - 0.5) * 0.5); steamT = 0.3; }
    if (bubbleT <= 0) { bubbles.spawn(CX + (rnd() - 0.5) * 0.7, 0.85, CZ + (rnd() - 0.5) * 0.7); bubbleT = (f.potionDone ? 1.6 : 0.25) - SONG.energy * 0.1; }
    steam.tick(dt, t); bubbles.tick(dt, t);
    burst = Math.max(0, burst - dt); rattle = Math.max(0, rattle - dt);
    brew.visible = !f.potionDone;
    brew.position.y = 0.76 + Math.sin(t * 4) * 0.015 + burst * 0.08;
    brewM.uniforms.uEm.value = 0.8 + SONG.beat * 0.2;
    jars.forEach((j, i) => { j.position.y = jarY[i] + (rattle > 0 ? Math.abs(Math.sin(t * 30 + i)) * 0.03 : 0); });
    const open = f.cabinetOpen ? 1 : 0;
    doors.forEach(({ hinge, s }) => { hinge.rotation.y += (s * open * 1.9 - hinge.rotation.y) * Math.min(1, dt * 3); });
    if (L.player && !master.target) master.face = L.player.pos.x > master.pos.x ? 1 : -1;
  };
});
sceneGoal("potionShop", () => {
  const f = S.flags;
  if (f.potionDone) return "The back door is open. Go out to the turnip garden.";
  if (!f.cabinetOpen) return "Ask Master Thistlebone for his recipe.";
  return "Brew the potion: pick four ingredients from the cabinet, in the order the rhyme gives.";
});
RETURNS.potionShop = () => [["Master Thistlebone", "Back so soon? Hee hee."]];
solvedRoom("potionShop", () => !!S.flags.potionDone,
  [["", "The lab smells of burnt sugar again. Thistlebone is stirring something new, and humming."],
    ["Master Thistlebone", "My apprentice! Come here, come here. I have a little something for you."]],
  [["Master Thistlebone", "Hee hee. Hello again, apprentice."]]);
checkpoint("Ch V: knocked", "potionShop", { hutKnocked: 1 }, ["mallet"]);
checkpoint("Ch V: cabinet open", "potionShop", { hutKnocked: 1, cabinetOpen: 1 }, ["mallet"]);
checkpoint("Ch V: potion brewed", "potionShop", { hutKnocked: 1, cabinetOpen: 1, potionDone: 1 }, ["mallet"]);
checkpoint("Ch V: back for the tonic", "potionShop", { hutKnocked: 1, cabinetOpen: 1, potionDone: 1, back_potionShop: 1 }, ["mallet"]);
checkpoint("Ch V: wood, mushroom house", "hutWood", { hutKnocked: 1, cabinetOpen: 1, potionDone: 1, back_potionShop: 1 }, ["mallet"]);
