// 140-spring-akalea.js: Chapter XIII, The Spring of Akalea.
// (Wayward Wanderings on the Merchants' Highway begins.) Off the merchants' road, a faerie spring
// in a deep, green, sun-shafted wood, with nymphs and a satyr about.
// The puzzle: the spring has gone still. Akalea only sings when someone plays for her, and the satyr
// can't play: he sat on his panpipes and snapped off the long, deep pipe.
//   1. Talk to the satyr. He needs a new reed from Akalea's reed bed, one that hums
//      "like a bumblebee asleep in a foxglove".
//   2. The reeds all look alike. Tap them with the tuning mallet: one clump rings high (a wren),
//      one sharp (a woodpecker), and the fat ones out in the water hum low. Take one.
//      A wrong reed gets blown, squeaks, and goes back in the water.
//   3. Give the right reed to the satyr. He plays, the spring wakes and sings, the statue's jar
//      pours, and the nymphs (and Sir Wendeline) dance on the beat of the song.
//   4. Drink. The nymph gives the dwarf a flask of the water: "where you go next, folk forget
//      themselves" (for the Grotto of Lost Souls). The path on opens, to the gorge (145-bracket-tree.js).
// Coming back: dusk, fireflies, the satyr asleep on his stump, and the faerie ring of mushrooms
// lit up. Step into it to dance with the nymphs (an optional bonus).

Object.assign(ITEMS, {
  reed: ["🎋", "Reed"],
  springWater: ["💧", "Flask of Akalea's water"],
});

function akaleaHint() {
  const f = S.flags;
  if (f.back_akalea) return [["Orrin", "Dusk in a faerie wood. Mind the mushrooms, dwarf. Rings are for dancing in, not for sitting on."]];
  if (f.drankAkalea) return [["Orrin", "On to the grotto, then. Under the hill. Keep your wits about you in there."]];
  if (f.springSings) return [["Orrin", "Go on, drink. Not me, thank you. I had a cup here once, long ago. Once was enough."]];
  if (has("reed")) return [["Orrin", "Take it to the goat-legged fellow. Gently. Satyrs are sensitive about their pipes."]];
  if (f.satyrAsked) return [["Orrin", "Reeds sing when you tap them. Your mason's mallet listens to stone. Why not to reeds?"]];
  return [["Orrin", "A faerie spring, fast asleep. Faerie things wake for music, dwarf. Not for coins."]];
}

chapterRoom("akalea", {
  ch: 13, name: "The Spring of Akalea", outdoor: true, w: 12, d: 8,
  floor: "grass", floorColor: 0x98c878,
  back: ["highway", "highway"], next: ["bracketTree", "gorge"],
  nextOpen: () => !!S.flags.drankAkalea,
  nextLocked: [["Sir Wendeline", "Leave without a drink? After all that road? Not likely."]],
  light: { amb: 0x98a890, dir: [0.4, -1, -0.5], dirCol: 0xc8b880, pts: [[[0, 0.8, -1.5], 0x80a8b0, 3]] },
  fog: [0xb8d0a8, 9, 28],
  goal: "Drink from the Spring of Akalea.",
  onEnter: [["", "Off the merchants' highway, a path leads down into a deep green wood. Sunlight falls in long gold shafts."],
    ["", "In a glade at the bottom, a spring, ringed with stones. Something is laughing in the trees. Something with hooves."],
    ["Dwarf", "Akalea. Merchants leave coins here for luck. Dwarves leave nothing. Dwarves are thrifty."],
    ["Sir Wendeline", "Nymphs! Real nymphs! Don't stare, friend. It's rude."]],
}, (L) => {
  const f = S.flags;
  const V2 = (x, z) => new THREE.Vector2(x, z);
  const SPRING = [0, -1.5], REEDS = [-2.5, -1.7], STUMP = [3.4, -1.0], RING = [2.0, 2.0];

  // A closer camera than the plain chapter rooms have, down in the glade.
  L.cams.length = 0;
  cam(L, [0, 2.8, 7.8], [0, 0.9, -1.2], 54);

  // ---- day, or dusk when he comes back ----
  const dusk = () => !!f.back_akalea;
  const sings = () => !!f.springSings;
  const dayLight = L.light, dayFog = L.fog;
  const singLight = { amb: 0xa0b098, dir: [0.4, -1, -0.5], dirCol: 0xd8c890, pts: [[[0, 0.8, -1.5], 0xa0f0ff, 6]] };
  const duskLight = { amb: 0x6a6080, dir: [-0.6, -0.6, -0.4], dirCol: 0xd08860, pts: [[[0, 0.8, -1.5], 0xa0f0ff, 6], [[RING[0], 0.4, RING[1]], 0xd0ffb0, 3]] };
  Object.defineProperty(L, "light", { get: () => dusk() ? duskLight : sings() ? singLight : dayLight, configurable: true });
  Object.defineProperty(L, "fog", { get: () => dusk() ? [0x4a3e5a, 8, 26] : dayFog, configurable: true });
  Object.defineProperty(L, "bg", { get: () => L.fog[0], configurable: true });

  // ---- the wood: tall trees all round, with sunlight falling between them ----
  const bark = mat({ color: 0x5a4632 }), leafCols = [0x3a6a2a, 0x4a7a32, 0x2e5a24, 0x5a8a3a];
  const tree = (x, z, s) => {
    const g = group(L, x, 0, z, rnd() * 3);
    put(L, new THREE.CylinderGeometry(0.16 * s, 0.28 * s, 3.4 * s, 6).translate(0, 1.7 * s, 0), bark, 0, 0, 0, 0, null, g);
    [[0, 3.3, 1.3], [0.5, 2.7, 0.9], [-0.5, 2.9, 1.0], [0.1, 4.0, 0.9]].forEach(([dx, y, r], i) =>
      put(L, new THREE.IcosahedronGeometry(r * s, 0), mat({ map: T.leaves, color: leafCols[i % 4] }), dx * s, y * s, (i % 2 ? 0.3 : -0.2) * s, i, null, g));
    return g;
  };
  [[-5.6, -3.4, 1.2], [-3.8, -4.6, 1.4], [-1.4, -5.4, 1.1], [1.6, -5.6, 1.3], [4.0, -4.4, 1.4], [6.0, -2.8, 1.2],
    [-6.8, -0.6, 1.1], [7.0, 0.4, 1.0], [-8.5, -4.5, 1.5], [8.6, -5.0, 1.5], [0, -8, 1.6], [-4.5, -8, 1.5], [4.6, -8.4, 1.6]]
    .forEach(([x, z, s]) => tree(x, z, s));
  // Shafts of light between the trees.
  const shaftM = mat({ color: 0xfff0b0, em: 1, alpha: 0.13, side: THREE.DoubleSide });
  const shafts = [[-3.2, -2.6], [1.8, -3.4], [4.2, -1.6], [-1.0, -4.0]].map(([x, z]) =>
    put(L, planeG(0.9, 7).translate(0, 3.5, 0).rotateZ(0.32), shaftM, x, -0.4, z, 0.3));
  // Flowers and ferns in the grass.
  const flowerCols = [0xf0a0c0, 0xffffff, 0xf0e070, 0xa0b0f0, 0xe08aa0];
  scatter(L, 140, [-7, 7, -3.4, 3.6], (x, z, i) => {
    if (Math.hypot(x - SPRING[0], z - SPRING[1]) < 1.6) return;
    if (i % 3) put(L, boxG(0.07, 0.07, 0.07), mat({ color: flowerCols[i % 5], em: 0.25 }), x, 0.1 + rnd() * 0.1, z);
    else put(L, new THREE.ConeGeometry(0.12, 0.35, 4).translate(0, 0.17, 0), mat({ color: 0x4a8a3a }), x, 0, z, rnd() * 3);
  });

  // ---- the spring ----
  const water = mat({ color: 0x4a7a88, em: 0.3, wave: 1 });
  const spring = group(L, SPRING[0], 0, SPRING[1], 0, {
    name: "The spring", stand: [SPRING[0], SPRING[1] + 1.3],
    say: () => f.drankAkalea ? [["Dwarf", "Still singing. I could listen to her all day."]]
      : sings() ? drink()
      : [["", "The water is clear, but perfectly still. Not one ripple."],
        ["", "The dwarf cups a hand and drinks. It tastes of nothing at all, like water that's forgotten what it's for."], flag("triedDrink")],
    use: {
      mallet: () => [["", "Plink. The mallet taps the still water. Not a sound comes back."]],
      reed: () => [["Dwarf", "It wants playing, not dunking."]],
      springWater: () => [["Dwarf", "Pour it back? She gave it to me. Rude."]],
    },
  });
  put(L, new THREE.CircleGeometry(1.2, 14).rotateX(-Math.PI / 2), water, 0, 0.03, 0, 0, null, spring);
  solidCircle(L, SPRING[0], SPRING[1], 1.0);   // the pool
  for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; put(L, boxG(0.32, 0.22, 0.26), mat({ map: T.stone, color: 0xb8b8a8 }), Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3, -a, null, spring); }
  // Ripples, once she sings.
  const ripples = [0, 1, 2].map(() => put(L, new THREE.RingGeometry(0.9, 1, 16).rotateX(-Math.PI / 2), mat({ color: 0xd8f8ff, em: 1, alpha: 0.5 }), SPRING[0], 0.05, SPRING[1]));
  // Coins glinting under the water.
  scatter(L, 14, [-0.8, 0.8, -2.2, -0.8], (x, z) => (put(L, new THREE.CylinderGeometry(0.04, 0.04, 0.01, 6), mat({ color: 0xe8c860, em: 0.6 }), x, 0.04, z)));
  put(L, boxG(1.4, 0.05, 1.0), mat({ color: 0, alpha: 0.001 }), 0.3, 0.06, -1.4, 0, {
    name: "Coins under the water", stand: [0.3, -0.2],
    say: [["", "Hundreds of coins, green with age. Merchants' luck, years and years of it."],
      ["Dwarf", "A dwarf could retire on that."], ["Dwarf", "...No. They're hers."]],
  });

  // The statue of Akalea, pouring from her jar into the spring.
  const stone = mat({ map: T.stone, color: 0xd0d0c0 });
  const statue = group(L, 0, 0, -3.1, 0, {
    name: "Statue", stand: [-0.9, -0.4],
    say: () => sings() ? [["", "Water spills from the stone lady's jar, and her worn face almost seems to smile."]]
      : [["", "A worn statue of a woman pouring water from a jar. The jar is dry. Her face has been rubbed smooth by a thousand hopeful hands."]],
  });
  put(L, boxG(0.8, 0.45, 0.8), stone, 0, 0, 0, 0, null, statue);
  solid(L, 0, -3.1, 0.8, 0.8);
  put(L, new THREE.CylinderGeometry(0.2, 0.36, 1.4, 6).translate(0, 0.7, 0), stone, 0, 0.45, 0, 0, null, statue);
  put(L, new THREE.SphereGeometry(0.17, 6, 5), stone, 0, 2.05, 0, 0, null, statue);
  put(L, new THREE.SphereGeometry(0.2, 6, 5).scale(1, 1.2, 1), stone, 0.32, 1.55, 0.2, 0, null, statue);   // the jar
  put(L, boxG(0.1, 0.5, 0.1), stone, 0.22, 1.5, 0.1, 0.4, null, statue);                                     // her arm
  const streamM = mat({ color: 0xc8f4ff, em: 0.9, alpha: 0.6, wave: 1 });
  const stream = put(L, boxG(0.12, 1.55, 0.12), streamM, 0.42, 0, -2.74, 0);

  // ---- the reed bed, at the spring's edge ----
  // Each clump: what tapping it sounds like, and what the satyr says if you bring him that one.
  const REED_NOTES = {
    edge: [[["", "The dwarf taps a reed at the edge."], ["", "Tink. High and thin, like a wren."]],
      ["Satyr", "Fweee! That's a wren, not a bumblebee! Back in the water with it."]],
    middle: [[["", "The dwarf taps a tall reed in the middle."], ["", "Tock. Short and sharp, like a woodpecker."]],
      ["Satyr", "Tok! Tok! That's a woodpecker! Do I look like a tree?"]],
    water: [[["", "The dwarf taps a fat reed out in the water."], ["", "Hmmmm. Low and drowsy. A bumblebee, fast asleep in a flower."]], null],
  };
  const reedGreen = [0x6a8a3a, 0x7a9a4a, 0x5a7a32, 0x8a8a4a];
  const reedBed = group(L, REEDS[0], 0, REEDS[1], 0, {
    name: "Reeds", stand: [REEDS[0] + 0.4, REEDS[1] + 1.0],
    say: () => !f.satyrAsked ? [["", "Reeds, taller than the dwarf. They whisper when the wind goes through."]]
      : f.springSings ? [["Dwarf", "Thank you, reeds. One of you is famous now."]]
      : [["Dwarf", "Hundreds of reeds, and they all look the same. Which one hums like a sleepy bumblebee?"],
        ["Dwarf", "Knocking with my knuckles just rustles them."]],
    use: { mallet: () => tapReeds(), reed: () => [["Dwarf", "Plenty more where that came from."]] },
  });
  scatter(L, 60, [-0.9, 0.9, -0.55, 0.55], (x, z, i) => {
    const h = 1.0 + rnd() * 0.9, g = group(L, REEDS[0] + x, 0, REEDS[1] + z, rnd() * 3);
    g.rotation.z = (rnd() - 0.5) * 0.25;
    put(L, boxG(0.045, h, 0.045), mat({ color: reedGreen[i % 4] }), 0, 0, 0, 0, null, g);
    if (i % 3 === 0) put(L, boxG(0.08, 0.22, 0.08), mat({ color: 0x6a4a2a }), 0, h - 0.1, 0, 0, null, g);
    else put(L, boxG(0.02, 0.5, 0.12), mat({ color: reedGreen[(i + 1) % 4] }), 0, h * 0.4, 0.04, 0, null, g);
  });
  put(L, boxG(1.6, 1.6, 1.0), mat({ color: 0, alpha: 0.001 }), 0, 0, 0, 0, null, reedBed);   // easier to click
  function tapReeds() {
    if (f.springSings) return [["Dwarf", "The satyr has his reed. Leave the rest be."]];
    const tap = (which, label) => [label, () => {
      const lines = REED_NOTES[which][0];
      if (has("reed")) return [...lines, ["Dwarf", "I've got one already."]];
      if (!f.satyrAsked) return [...lines, ["Dwarf", "Pretty. But what would I want with a reed?"]];
      return [...lines, { choices: [
        ["Snap it off and take it", () => [() => { f.reedNote = which; save(); }, ...take("reed")]],
        ["Try another", () => [{ choices: reedChoices() }]],
      ] }];
    }];
    const reedChoices = () => [tap("edge", "The ones at the edge"), tap("middle", "The tall ones in the middle"), tap("water", "The fat ones out in the water"), ["Stop", () => []]];
    return [["", "The dwarf lifts the tuning mallet. Which reeds?"], { choices: reedChoices() }];
  }

  // ---- the faerie ring (the bonus, at dusk) ----
  const shroomM = mat({ color: 0xf0ece0, em: 0.3 });
  const ring = group(L, RING[0], 0, RING[1], 0, {
    name: "Ring of mushrooms", stand: [RING[0] - 1.0, RING[1] - 0.3],
    say: () => !dusk() ? [["", "A ring of little white mushrooms in the grass."], ["Nymph", "Not now, little bearded one. Rings dance at dusk."]]
      : [["", "The mushroom ring glows softly. The nymphs are dancing in it, round and round."],
        ["Nymph", "Dance with us! Only for a minute. Faerie minutes are very short."],
        { choices: [
          ["Step into the ring", () => [() => { dance = 6; }, ["", "The dwarf steps into the ring. The nymphs take his hands. Round and round, and round."],
            ["", "The fireflies spin. The trees spin. The dwarf's beard spins."],
            ["Dwarf", "Ha! Ha ha!"],
            () => { dance = 0; L.player.pos.set(RING[0] - 1.0, RING[1] - 0.3); L.player.target = null; },
            ["Sir Wendeline", "There you are! You've been gone an hour. We had supper without you."],
            ["Dwarf", "An hour? It felt like a minute."],
            ...(f.ringDanced ? [] : [["Orrin", "That's faeries for you. Count your toes, dwarf."], ["Dwarf", "...Ten. Good."]]), flag("ringDanced")]],
          ["Not today", () => [["Dwarf", "Dwarves don't dance. Not where anyone can see."]]],
        ] }],
  });
  const ringGlow = [];
  for (let k = 0; k < 11; k++) {
    const a = (k / 11) * Math.PI * 2, x = Math.cos(a) * 0.75, z = Math.sin(a) * 0.75;
    put(L, new THREE.CylinderGeometry(0.035, 0.045, 0.18, 4).translate(0, 0.09, 0), shroomM, x, 0, z, 0, null, ring);
    ringGlow.push(put(L, new THREE.SphereGeometry(0.12, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), mat({ color: 0xf0ece0, em: 0.3 }), x, 0.16, z, 0, null, ring));
  }
  put(L, boxG(1.7, 0.2, 1.7), mat({ color: 0, alpha: 0.001 }), 0, 0, 0, 0, null, ring);   // easier to click
  const ringFloor = put(L, new THREE.CircleGeometry(0.85, 14).rotateX(-Math.PI / 2), mat({ color: 0xc8ffa0, em: 1, alpha: 0.25 }), 0, 0.02, 0, 0, null, ring);

  // ---- pollen in the sunlight by day, fireflies at dusk ----
  const moteM = mat({ color: 0xfff0b0, em: 1, alpha: 0.8 });
  const motes = [];
  scatter(L, 40, [-5.5, 5.5, -3.2, 3], (x, z) => motes.push([put(L, boxG(0.07, 0.07, 0.07), moteM, x, 1, z), x, z, rnd() * 6]));

  // ---- the nymphs and the satyr ----
  if (!SPR.nymph) {
    const rows = [
      "....fhhhf.....",
      "...hhhhhhh....",
      "..hhsssssh....",
      "..hhskssksh...",
      "..hhsssssh....",
      "..hhhsnsshh...",
      ".hhh.sss.hh...",
      ".hh.ddddd.h...",
      "..sdddDdddds..",
      "..s.ddDdd.s...",
      "...ddddddd....",
      "...dDddDdd....",
      "..ddddddddd...",
      "..dDdddDddd...",
      "....ss..ss....",
    ];
    pixelSprite("nymph", rows, { f: "#f8f0a0", h: "#5ab8b0", s: "#e8d8c8", k: "#1a3a40", n: "#d88a98", d: "#a8e0d8", D: "#6ab0a8" });
    pixelSprite("dryad", rows, { f: "#f07090", h: "#c8783a", s: "#e8d0b0", k: "#2a2a1a", n: "#c87070", d: "#9ac870", D: "#6a9a48" });
    pixelSprite("satyr", [
      ".c.........c..",
      ".cc.rrrrr.cc..",
      "..crrrrrrrc...",
      "...rsssssr....",
      "...rskssks....",
      "...sssnsss....",
      "...sbbbbbs....",
      "....bbbbb.....",
      "..ssssssss.p..",
      ".ss.ssss.sppp.",
      ".s..ssss...pp.",
      "...gggggg.....",
      "...ggg.ggg....",
      "....gg..gg....",
      "...gg..gg.....",
      "...kk..kk.....",
    ], { c: "#e8dcb0", r: "#5a3218", s: "#d8a070", k: "#1a1008", n: "#8a4a3a", b: "#6a3a1a", g: "#7a5232", p: "#d8b860" });
  }

  const naiad = addChar(L, "nymph", 1.2, -0.6, 1.1, {
    name: "Nymph of the spring", stand: [1.8, 0.1],
    say: () => dusk() ? [["Nymph", "You came back! Come and dance. The ring is lit."]]
      : f.drankAkalea ? [["Nymph", "Go well, little bearded one. Come back at dusk. We dance at dusk."]]
      : sings() ? [["Nymph", "Listen to her! Go on. Drink, drink."]]
      : f.metNaiad ? [["Nymph", "A song, little bearded one. Bring Akalea a song, and she'll give you a drink."]]
      : [["Nymph", "Shh. Akalea is sleeping."],
        ["Dwarf", "The spring?"],
        ["Nymph", "She only sings when someone plays for her. Our satyr always played. But he hasn't, not for a week."],
        ["Nymph", "He sat on his pipes. Tee hee."],
        ["Nymph", "Bring her a song, and she'll give you a drink. A real one."], flag("metNaiad")],
    use: {
      mallet: () => [["Nymph", "Ooh, a little hammer. What a serious little man you are."]],
      reed: () => [["Nymph", "Not for me. For him. The one with the hooves."]],
      springWater: () => [["Nymph", "Keep it. You'll want it more than I do."]],
    },
  }, "Nymph");
  naiad.face = -1;
  const dryad = addChar(L, "dryad", -4.0, -1.0, 1.1, {
    name: "Dancing nymph", stand: [-3.3, -0.4],
    say: () => dusk() ? [["Nymph", "Round and round! Into the ring with you!"]]
      : sings() ? [["Nymph", "Dance with me, knight! Oh, she's terrible. I love her."]]
      : [["Nymph", "I can't dance without music. Well. I can. But it's sad dancing."], ["", "She does a sad little twirl to show him."]],
    use: { mallet: () => [["Nymph", "Tap tap tap. That's not music. That's carpentry."]] },
  }, "Nymph");

  const stump = group(L, STUMP[0], 0, STUMP[1], 0);
  put(L, new THREE.CylinderGeometry(0.34, 0.42, 0.45, 8).translate(0, 0.22, 0), mat({ map: T.wood, color: 0x7a5a3a }), 0, 0, 0, 0, null, stump);
  put(L, new THREE.CircleGeometry(0.34, 8).rotateX(-Math.PI / 2), mat({ color: 0xc8a878 }), 0, 0.46, 0, 0, null, stump);
  const satyr = addChar(L, "satyr", STUMP[0], STUMP[1], 1.2, {
    name: "Satyr", stand: [STUMP[0] - 0.8, STUMP[1] + 0.6],
    say: () => dusk() ? [["", "The satyr is fast asleep on his stump, his pipes rising and falling on his chest."], ["Satyr", "Mm. Bumblebee..."]]
      : sings() ? [["Satyr", "Ha! Hear her? Hear her sing! I'll never sit on anything again. Ever."]]
      : f.satyrAsked ? [["Satyr", "Like a bumblebee. Asleep. In a foxglove. Not a wren. Not a woodpecker. A bumblebee."]]
      : [["Satyr", "A dwarf! In Akalea! Have you come to dance? No? Good. I can't play."],
        ["Satyr", "Look at my pipes. The long one, the deep one, snapped clean off."],
        ["Satyr", "I sat on them. Don't laugh."],
        ["Sir Wendeline", "Nobody's laughing."],
        ["Satyr", "Without a bottom note my tunes just float away. And without a tune, Akalea won't sing."],
        ["Satyr", "Fetch me a new reed from her bed. The right one. It must hum like a bumblebee asleep in a foxglove."], flag("satyrAsked")],
    use: {
      reed: () => giveReed(),
      mallet: () => [["Satyr", "Don't you dare. My horns ring for a week."]],
      springWater: () => [["Satyr", "Water? I'm a satyr. Have you got any wine?"]],
    },
  }, "Satyr");
  satyr.yOff = 0.42; satyr.face = -1;
  const snore = put(L, planeG(0.5, 0.16), mat({ map: snoreTex(), alpha: 1, em: 1 }), STUMP[0] + 0.3, 2.0, STUMP[1]);

  function giveReed() {
    if (!f.satyrAsked) return [["Satyr", "A reed? For me? How did you know?"]];
    const note = f.reedNote, wrong = REED_NOTES[note] && REED_NOTES[note][1];
    if (wrong) return [["", "The satyr fits the reed into his pipes and blows."],
      wrong, () => { remove("reed"); f.reedNote = null; save(); },
      ["", "He tosses the reed back into the spring. Plop."]];
    return [["", "The satyr fits the reed into his pipes, and blows one long, low note."],
      ["", "Hmmmmmm. Like a bumblebee, asleep in a foxglove."],
      ["Satyr", "That's it. That's the one! Now, listen. Listen to this."],
      () => { remove("reed"); f.springSings = true; save(); applyLight(L); },
      ["", "He plays. The tune goes up, and down, and round. And the spring wakes."],
      ["", "Rings run out across the water. The stone lady's jar fills, and spills, and pours."],
      ["", "Akalea is singing."],
      () => { knight.target = V2(-3.2, -0.2); },
      ["Nymph", "Dance! Dance! Knight, dance with me!"],
      ["Sir Wendeline", "Oh. Oh, I don't really... oh, all right."],
      ["Orrin", "Now, dwarf. She's awake. Go and have your drink."]];
  }

  function drink() {
    return [["", "The dwarf kneels at the edge and drinks. The water is so cold it rings in the teeth."],
      ["Dwarf", "My feet don't ache. For the first time in a hundred miles, my feet don't ache."],
      ["Nymph", "Akalea shows you your own face, little bearded one. Honest faces like what they see."],
      ["Sir Wendeline", "Let me try. Oh! It tastes like the first morning of spring."],
      ["Orrin", "Not for me, thank you. I'm not thirsty."],
      ["Nymph", "Take some with you. Where you're going next, folk forget themselves. One sip, and you'll remember."],
      ...take("springWater"), flag("drankAkalea"), () => renderExits(),
      ["Dwarf", "Thank you, Akalea. I'd leave a coin. But you've got plenty."]];
  }

  // ---- the company ----
  const { knight } = company(L, {
    w: [-3.9, 0.8], o: [-2.2, 2.5],
    wSay: () => dusk() ? [["Sir Wendeline", "I danced. In front of nymphs. Never tell anyone, friend. Never."]]
      : sings() ? [["Sir Wendeline", "I can't stop. My feet won't let me. Is this a spell? It's a lovely spell."]]
      : [["Sir Wendeline", "Isn't it beautiful? I didn't know there were places like this left, so near the road."]],
    oSay: akaleaHint,
    wUse: { springWater: () => [["Sir Wendeline", "Keep it safe. I've a feeling we'll need it."]] },
    oUse: { springWater: () => [["Orrin", "Honest water, from an honest spring. Keep it safe, dwarf."]] },
  });
  if (sings() && !dusk()) { knight.pos.set(-3.2, -0.2); knight.body.userData.hot.stand = [-2.4, 0.3]; }

  // ---- the song: the nymphs (and Wendeline) dance on the beat, and the spring ripples on the hits ----
  const dancers = [naiad, dryad, knight];
  let ripple = 0, dance = 0;
  L.onBeat = (i) => { if (sings() && !dusk() && i % 2 === 0) dancers.forEach((c) => (c.hopT = 0.26)); };
  L.onHit = () => { if (sings()) ripple = 1; };

  L.update = (t, dt) => {
    const on = sings(), dk = dusk();
    // Without the song playing (or with it muted by a test), keep them dancing on a steady count.
    if (on && !dk && SONG.ch !== 13 && Math.floor(t * 2) !== Math.floor((t - dt) * 2)) dancers.forEach((c) => (c.hopT = 0.26));
    water.uniforms.uColor.value.set(on ? 0x8ae0f0 : 0x4a7a88);
    water.uniforms.uEm.value = on ? 0.85 + Math.sin(t * 3) * 0.1 + ripple * 0.15 : 0.3;
    stream.visible = on;
    ripple = Math.max(0, ripple - dt * 1.5);
    ripples.forEach((m, i) => {
      m.visible = on;
      const k = ((t * 0.5 + i / 3) % 1);
      m.scale.setScalar(0.15 + k * 1.05);
      m.material.uniforms.uAlpha.value = (1 - k) * 0.5;
    });
    shafts.forEach((m) => (m.visible = !dk));
    // Pollen drifts by day; at dusk the fireflies blink.
    moteM.uniforms.uColor.value.set(dk ? 0xd8ff70 : 0xfff0b0);
    motes.forEach(([m, x, z, p], i) => {
      m.position.set(x + Math.sin(t * 0.3 + p) * 0.6, 0.6 + Math.sin(t * 0.5 + p) * 0.4 + (dk ? 0 : 0.6), z + Math.cos(t * 0.25 + p) * 0.5);
      m.visible = dk ? Math.sin(t * 2 + p * 3) > -0.3 : i % 2 === 0;
    });
    ringGlow.forEach((m, i) => {
      m.material.uniforms.uEm.value = dk ? 0.75 + Math.sin(t * 2 + i) * 0.25 : 0.3;
      m.material.uniforms.uColor.value.set(dk ? 0xe8ffc0 : 0xf0ece0);
    });
    ringFloor.visible = dk;
    // At dusk the satyr sleeps and the nymphs dance in the ring.
    snore.visible = dk; snore.position.y = 2.0 + Math.sin(t * 1.5) * 0.05;
    satyr.yOff = dk ? 0.3 : 0.42;
    if (dk) {
      [naiad, dryad].forEach((c, i) => {
        const a = t * 0.8 + i * Math.PI;
        c.target = null; c.pos.set(RING[0] + Math.cos(a) * 0.75, RING[1] + Math.sin(a) * 0.45);
        c.face = Math.sin(a) > 0 ? -1 : 1;
      });
    }
    if (dance > 0) {
      dance = Math.max(0, dance - dt);
      const a = t * 3;
      L.player.target = null; L.player.pos.set(RING[0] + Math.cos(a) * 0.3, RING[1] + Math.sin(a) * 0.2);
      L.player.face = Math.sin(a * 2) > 0 ? 1 : -1;
    }
  };
});

sceneGoal("akalea", () => {
  const f = S.flags;
  if (f.drankAkalea || f.back_akalea) return "Take the path on, to the gorge and the bracket tree.";
  if (f.springSings) return "Drink from the Spring of Akalea.";
  if (has("reed")) return "Give the reed to the satyr.";
  if (f.satyrAsked) return "Find the reed that hums like a sleepy bumblebee.";
  if (f.metNaiad || f.triedDrink) return "Bring Akalea a song.";
  return "Drink from the Spring of Akalea.";
});
solvedRoom("akalea", () => !!S.flags.drankAkalea,
  [["", "Dusk in the wood. Fireflies are coming out between the trees."],
    ["", "The satyr is asleep on his stump. And the ring of mushrooms in the grass is glowing."],
    ["Nymph", "Little bearded one! You came back! Come and dance."]],
  [["Dwarf", "Fireflies, and singing water. I could get used to this."]]);
checkpoint("Ch XIII: met the satyr", "akalea", { metNaiad: 1, satyrAsked: 1 }, ["mallet"]);
checkpoint("Ch XIII: have the right reed", "akalea", { got_reed: 1, reedNote: "water" }, ["mallet", "reed"]);
checkpoint("Ch XIII: the spring sings", "akalea", { springSings: 1 }, ["mallet"]);
checkpoint("Ch XIII: drank from the spring", "akalea", { drankAkalea: 1, got_springWater: 1 }, ["mallet", "springWater"]);
checkpoint("Ch XIII: back at dusk", "akalea", { back_akalea: 1 }, ["mallet", "springWater"]);
