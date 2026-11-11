// 160-plague-jealousy.js: Chapter XV, A Plague of Jealousy on Unsuspecting Villagers.
// A square with four little houses, a well gone green, and three villagers with glowing green eyes.
// The puzzle: catch the peddler who sold everyone the little green charms.
//   1. Which house? The houses differ: a weathercock, smoke from the chimney, a flower box.
//      Each villager grudgingly lets slip one envious clue about wherever the peddler is lodging:
//        weathercock (houses 1, 2, 4), smoke (1, 3, 4), and "not mine, I've the flower box" (so not 1).
//      The peddler is in house 4 (the yellow one). Knock at a wrong door and someone shouts through it.
//   2. Tell each villager that he has a whole SACK of charms, more than all of theirs together.
//      They stomp to his door. When all three are there they hammer on it, he bolts, the sack splits,
//      the charms are painted pebbles, the green goes out of the villagers' eyes and out of the well.
// Coming back: friendly square, clear well, and a table with three pies (an optional bonus).

function villageHint() {
  const f = S.flags, heard = [f.clueW, f.clueS, f.clueF].filter(Boolean).length;
  if (f.back_village) return [["Orrin", "Pie, dwarf. Take a slice and say something kind about the baker's neighbour. It's the local custom now."]];
  if (f.villageCured) return [["Orrin", "The road on, then. They say a wedding is on in the wood. Don't eat anything green."]];
  if (f.gone0 && f.gone1 && f.gone2) return [["Orrin", "They're all at his door, dwarf. Give it a knock and stand back."]];
  if (f.foundPeddler) return [["Orrin", "He won't come out for a dwarf. But he might for a crowd. Tell each villager what he's got in that house. Spite is a great motivator."]];
  if (heard === 0) return [["Orrin", "Envious folk notice everything their neighbours have. Ask the villagers where a peddler might lodge. They'll hate telling you."]];
  if (heard < 3) return [["Orrin", "That's only part of it. Keep asking the others, then look at the roofs and the windows. Count what each house has."]];
  return [["Orrin", "A weathercock. A fire lit. And not the house with the flower box. Look at the four houses, dwarf, and count."]];
}

chapterRoom("village", {
  ch: 15, name: "The Village", outdoor: true, w: 12, d: 8,
  floor: "dirt",
  back: ["grotto", "grotto"], next: ["weddingWood", "tangled wood"],
  nextOpen: () => !!S.flags.villageCured,
  nextLocked: [["Villager", "Why should YOU get to leave? I never get to leave."],
    ["Dwarf", "...Nobody's stopping you."], ["Villager", "That's not the point!"]],
  light: { amb: 0x707060, dir: [0.4, -1, -0.3], dirCol: 0x707050, pts: [] },
  fog: [0x8a9070, 8, 24],
  goal: "Find out what has turned the villagers against each other.",
  onEnter: [["", "A village on the merchants' road. Everyone is out in the square, and everyone is glaring at everyone else."],
    ["Villager", "She has a nicer bucket than me. Why does SHE get a nicer bucket?"]],
}, (L) => {
  const f = S.flags;
  const V2 = (x, z) => new THREE.Vector2(x, z);
  const cured = () => !!f.villageCured;
  const DOOR4 = [4.15, -2.1];

  // ---- the sprites ----
  const villagerRows = [
    "....hhhhh.....",
    "...hhhhhhh....",
    "...ssssssss...",
    "...sgsssgss...",
    "...ssssssss...",
    "....sskkss....",
    "...ccccccc....",
    "..ccccccccc...",
    ".s.ccccccc.s..",
    "...ccccccc....",
    "...bbb.bbb....",
    "...kk...kk....",
  ];
  const villagerPal = { h: "#5a3a22", s: "#d8b090", g: "#6aff4a", k: "#2a2018", c: "#7a6a4a", b: "#3a3a3a" };
  if (!SPR.villager) pixelSprite("villager", villagerRows, villagerPal);
  if (!SPR.villagerOk) pixelSprite("villagerOk", villagerRows, { ...villagerPal, g: "#2a2018" });
  // The peddler: thin, a tall hat, a big sack on his back.
  const peddlerRows = [
    ".......kk.........",
    ".......kk.........",
    "......kkkk........",
    "......kppk........",
    "......kkkk........",
    "....kkkkkkkk......",
    ".....ssssss.......",
    ".....sesses.......",
    ".....ssnnss.......",
    ".....smmmms.......",
    "......ssss.....zz.",
    ".....cccccc..zzzzz",
    "....ccccccc.zZZZZZ",
    "....sccccccZZZZZZZ",
    "....sccccccZZzzZZZ",
    ".....ccccccZZZZZZ.",
    ".....cc..cc.ZZZZ..",
    ".....cc..cc.......",
    ".....bb..bb.......",
    "....bbb..bbb......",
  ];
  const peddlerPal = { k: "#201a24", p: "#a83030", s: "#d8b898", e: "#201a18", n: "#c87060", m: "#4a3020", c: "#5a3a6a", z: "#c8a060", Z: "#9a7a44", b: "#2a2018" };
  if (!SPR.peddler) pixelSprite("peddler", peddlerRows, peddlerPal);
  if (!SPR.peddlerEmpty) pixelSprite("peddlerEmpty", peddlerRows.map((r) => r.replace(/[zZ]/g, ".")), peddlerPal);

  // ---- the four houses ----
  // weathercock / smoke / flower box:  1: yes yes yes   2: yes no no   3: no yes no   4: yes yes no
  const HOUSES = [
    { x: -4.5, roof: 0xb84a3a, name: "Red house", cock: true, smoke: true, box: true },
    { x: -1.5, roof: 0x4a6aa8, name: "Blue house", cock: true, smoke: false, box: false },
    { x: 1.8, roof: 0x4a9a4a, name: "Green house", cock: false, smoke: true, box: false },
    { x: 4.6, roof: 0xd8a830, name: "Yellow house", cock: true, smoke: true, box: false },
  ];
  const HZ = -3.3;
  const wallM = mat({ map: T.plaster, color: 0xd8c8a8 }), doorM = mat({ color: 0x4a2c18 }), glassM = mat({ color: 0xe8e0a0, em: 0.6 });
  const frameM = mat({ color: 0x3a2a1a }), brickM = mat({ color: 0x8a4a3a }), goldM = mat({ color: 0xf0c040, em: 0.5 }), combM = mat({ color: 0xd02828, em: 0.4 });
  const boxM = mat({ color: 0x6a4020 }), bloom = [0xf06090, 0xf0e050, 0xff8040, 0xe070f0].map((c) => mat({ color: c, em: 0.5 }));
  const smoke = riser(L, "smoke", 2.4, 0.13, [0x8a8a86, 0x6e6e6c, 0xa0a09a]);
  const vanes = [], chimneys = [];
  HOUSES.forEach((h, i) => {
    const x = h.x;
    put(L, boxG(1.8, 1.5, 1.4), wallM, x, 0, HZ);
    put(L, new THREE.ConeGeometry(1.45, 0.9, 4).rotateY(Math.PI / 4).translate(0, 0.45, 0), mat({ color: h.roof }), x, 1.5, HZ);
    solid(L, x, HZ, 1.9, 1.5);
    // door, window, and the little extras
    put(L, boxG(0.42, 0.85, 0.06), doorM, x - 0.45, 0, HZ + 0.7);
    put(L, boxG(0.5, 0.5, 0.05), frameM, x + 0.45, 0.62, HZ + 0.7);
    put(L, boxG(0.38, 0.38, 0.05), glassM, x + 0.45, 0.68, HZ + 0.73);
    if (h.box) {
      put(L, boxG(0.7, 0.16, 0.18), boxM, x + 0.45, 0.4, HZ + 0.78);
      for (let k = 0; k < 5; k++) put(L, boxG(0.11, 0.16, 0.11), bloom[(k + i) % 4], x + 0.21 + k * 0.12, 0.55, HZ + 0.78);
    }
    // chimney (every house has one; only some are lit)
    put(L, boxG(0.28, 0.7, 0.28), brickM, x + 0.5, 1.75, HZ - 0.1);
    chimneys.push({ x: x + 0.5, y: 2.5, z: HZ - 0.1, on: h.smoke, t: rnd() });
    if (h.cock) {
      const g = group(L, x, 2.4, HZ);
      put(L, boxG(0.05, 0.5, 0.05), frameM, 0, 0, 0, 0, null, g);
      const vane = subGroup(g, 0, 0.5, 0);
      const part = (geo, m, px, py) => { const q = new THREE.Mesh(geo, m); q.position.set(px, py, 0); vane.add(q); };
      part(boxG(0.34, 0.14, 0.06), goldM, 0, 0.0);          // body
      part(boxG(0.1, 0.14, 0.06), goldM, 0.2, 0.1);         // head
      part(boxG(0.1, 0.06, 0.05), combM, 0.2, 0.28);        // comb
      part(boxG(0.1, 0.3, 0.04), goldM, -0.2, 0.1);         // tail
      part(boxG(0.7, 0.04, 0.04), frameM, 0, -0.1);         // the arrow bar
      vanes.push({ vane, i });
    }
    // The door you knock on.
    clickSpot(L, x - 0.45, 0.45, HZ + 0.75, 0.55, 0.9, 0.3, {
      name: h.name, stand: [x - 0.45, -2.1], say: () => knock(i),
    });
  });

  // ---- the well ----
  const wellWater = mat({ color: 0x6aa040, em: 0.5 });
  const well = group(L, 0.4, 0, -1.6, 0, {
    name: "Village well", stand: [0.4, -0.4],
    say: () => cured() ? [["", "The water is clear again. It smells of water, and nothing else."], ["Dwarf", "Much better."]]
      : [["", "The water has a faint green sheen. It smells of envy, if envy had a smell. Sour, like old pennies."]],
    use: {
      springWater: () => cured() ? [["Dwarf", "It's clear already. I'll keep my flask."]]
        : [["Dwarf", "One flask against a whole well. No."]],
      mallet: () => [["", "Plunk. The mallet taps the stone rim. The well hums, sulkily."]],
    },
  });
  put(L, new THREE.CylinderGeometry(0.55, 0.6, 0.7, 9, 1, true), mat({ map: T.stone, side: THREE.DoubleSide }), 0, 0.35, 0, 0, null, well);
  put(L, new THREE.CircleGeometry(0.52, 9).rotateX(-Math.PI / 2), wellWater, 0, 0.45, 0, 0, null, well);
  put(L, boxG(0.08, 1.2, 0.08), mat({ color: 0x5a4028 }), -0.6, 0, 0, 0, null, well);
  put(L, boxG(0.08, 1.2, 0.08), mat({ color: 0x5a4028 }), 0.6, 0, 0, 0, null, well);
  put(L, boxG(1.3, 0.07, 0.07), mat({ color: 0x5a4028 }), 0, 1.2, 0, 0, null, well);
  put(L, new THREE.CylinderGeometry(0.12, 0.09, 0.18, 6).translate(0, 0.09, 0), mat({ color: 0x7a5a3a }), 0.32, 0.5, 0.2, 0, null, well);   // the bucket
  solidCircle(L, 0.4, -1.6, 0.7);

  // ---- the torn sack and the painted pebbles, after the scene ----
  const pebbleM = mat({ color: 0x6aff4a, em: 0.7 });
  const pebbles = [];
  scatter(L, 16, [2.5, 3.9, -1.6, -0.7], (x, z) => pebbles.push(put(L, new THREE.IcosahedronGeometry(0.06 + rnd() * 0.03, 0), pebbleM, x, 0.05, z, rnd() * 3)));
  const sack = put(L, boxG(0.55, 0.18, 0.4), mat({ color: 0x9a7a44 }), 3.2, 0, -1.2, 0.5);

  // ---- the pie table (the return visit) ----
  const TABLE = [-0.9, 0.7];
  const back = () => !!f.back_village;
  const table = group(L, TABLE[0], 0, TABLE[1], 0, {
    name: "Table of pies", show: back, stand: [TABLE[0], TABLE[1] + 0.95], say: () => pies(),
  });
  put(L, boxG(1.5, 0.08, 0.8), mat({ map: T.wood, color: 0xa88858 }), 0, 0.5, 0, 0, null, table);
  put(L, boxG(0.1, 0.5, 0.7), mat({ color: 0x5a4028 }), -0.6, 0, 0, 0, null, table);
  put(L, boxG(0.1, 0.5, 0.7), mat({ color: 0x5a4028 }), 0.6, 0, 0, 0, null, table);
  put(L, boxG(1.6, 0.04, 0.9), mat({ color: 0xf0f0e0 }), 0, 0.57, 0, 0, null, table);
  [[-0.45, 0xc8903a], [0, 0x6a3a6a], [0.45, 0xd8c070]].forEach(([px, c]) => {
    put(L, new THREE.CylinderGeometry(0.19, 0.17, 0.1, 8).translate(0, 0.05, 0), mat({ color: c }), px, 0.6, 0, 0, null, table);
    put(L, new THREE.CylinderGeometry(0.19, 0.19, 0.03, 8).translate(0, 0.01, 0), mat({ color: 0xe8c880 }), px, 0.7, 0, 0, null, table);
  });
  solid(L, TABLE[0], TABLE[1], 1.7, 0.9, back);
  function pies() {
    if (f.piePicked) return [["Dwarf", "I've had my pie. A dwarf knows when to stop. Mostly."]];
    return [["", "Three pies on a checked cloth. Three villagers stand beside them, each pointing at somebody else's."],
      ["Villager", "Go on, have a slice. Not mine. Mine's rubbish. Have hers."],
      { choices: [
        ["The apple pie", () => [["", "The dwarf eats a slice of apple pie. Warm, with cinnamon."],
          ["Villager", "That's Hob's. His is much better than mine."], ["Villager", "It has too much apple. Yours was just right."],
          ["Dwarf", "It's very good. I have no notes."], () => { f.piePicked = true; save(); }]],
        ["The plum pie", () => [["", "The dwarf eats a slice of plum pie. It is purple, and it fights back a bit."],
          ["Villager", "Hers is the plum. Mine hasn't got plums that good."], ["Villager", "It's the stones. I always leave a stone in."],
          ["Dwarf", "...I found one."], () => { f.piePicked = true; save(); }]],
        ["The pear pie", () => [["", "The dwarf eats a slice of pear pie. Light as a feather, sweet as a secret."],
          ["Villager", "That's mine. Don't say it's good. Everyone else's is better."], ["Villager", "No, yours is! Yours has a flower on it!"],
          ["Dwarf", "It's all good. This is a very polite village now."], () => { f.piePicked = true; save(); }]],
      ] }];
  }

  // ---- the villagers (and the peddler, who is only there for the scene) ----
  const START = [[-2.6, -0.8], [2.4, -1.0], [3.6, 0.6]];
  const AT_DOOR = [[3.3, -1.9], [4.1, -1.5], [5.0, -1.8]];
  const AROUND = [[2.5, -0.9], [3.9, -0.9], [3.2, -0.3]];
  const SHARING = [[-0.4, -0.3], [1.3, -0.3], [2.2, 0.4]];
  const OPEN = [
    [["Villager", "His turnips are bigger. I measured. Twice."]],
    [["Villager", "Who are YOU looking at? You think your beard is better than mine?"], ["Dwarf", "...Well. Yes."]],
    [["Villager", "It started when the peddler came through. Sold us all little green charms. For luck, he said."]],
  ];
  const ASK = ["Have you seen where that peddler went?", "Where's the peddler gone?", "And where did he go?"];
  const CLUE = [
    ["Villager", "Wherever he's lodging, they've got a weathercock. I've always wanted a weathercock."],
    ["Villager", "They've a fire lit, whoever's got him. Smoke out the chimney, in this weather. Some people have wood to burn."],
    ["Villager", "Not in MY house. Mine's the one with the flower box. Though hers are nicer. Everyone's are nicer."],
  ];
  const AGAIN = [
    [["Villager", "A weathercock. A brass rooster, on a pole. I never even got a hen."]],
    [["Villager", "A fire, in this weather. Some people!"]],
    [["Villager", "My flower box is fine. It's FINE. Don't look at it."]],
  ];
  const NEWS = [
    [["Villager", "A SACK? I've only got the one! One! He said it was the last of them!"], ["Villager", "Right. We'll see about that."]],
    [["Villager", "A SACK? Of CHARMS? I paid him in turnips! Good ones!"], ["Villager", "Out of my way."]],
    [["Villager", "More than ALL of ours? He's been keeping the good luck for himself!"], ["Villager", "Come on. I'll give him luck."]],
  ];
  const WAITING = [
    [["Villager", "Open up! I want my charm's brothers!"]],
    [["Villager", "I'm not leaving till he opens that door."]],
    [["Villager", "A whole sack. I could weep."]],
  ];
  const AFTER = [
    [["Villager", "Here, take the bucket. I don't need it. I mean, I do, but you have it first."]],
    [["Villager", "I said some awful things about your turnips. They're lovely. Truly. Enormous."]],
    [["Villager", "Come back whenever. I mean it. Mind the flower box, it's a bit nicer than yours. Sorry! Not nicer!"]],
  ];
  const villagers = START.map(([x, z], i) => {
    const c = addChar(L, "villager", x, z, 1.1, {
      name: "Villager", stand: [x + (x > 0 ? -0.8 : 0.8), z + 0.5],
      say: () => villagerSay(i, c),
      use: { springWater: () => [["Villager", cured() ? "No thanks. I'm all right now." : "Is that a nicer flask than mine? It is. I can tell."]] },
    }, "Villager");
    if (x > 0) c.face = -1;
    if (f.villageCured && f.back_village) c.pos.set(TABLE[0] + (i - 1) * 1.1, TABLE[1] + (i === 1 ? -0.9 : 0.9));
    else if (f.villageCured) c.pos.set(...SHARING[i]);
    else if (f["gone" + i]) c.pos.set(...AT_DOOR[i]);
    return c;
  });
  let peddlerOn = false, peddlerGoneAt = 0;
  const peddler = addChar(L, "peddler", DOOR4[0], DOOR4[1], 1.5, {
    name: "Peddler", show: () => peddlerOn, say: [["Peddler", "Nothing to see! Move along!"]],
  }, "Peddler");
  peddler.show = () => peddlerOn;
  peddler.root.visible = false;

  function villagerSay(i, c) {
    if (cured()) return AFTER[i];
    if (f.foundPeddler) {
      if (f["gone" + i]) return WAITING[i];
      return news(i, c);
    }
    const key = ["clueW", "clueS", "clueF"][i];
    if (f[key]) return AGAIN[i];
    return [...OPEN[i], ["Dwarf", ASK[i]], CLUE[i], () => { f[key] = true; save(); },
      ...([f.clueW, f.clueS, f.clueF].filter(Boolean).length === 2 ? [["Dwarf", "A weathercock. A fire. And not the flower box house. Let me count the houses."]] : [])];
  }

  function news(i, c) {
    const others = [0, 1, 2].filter((j) => j !== i && f["gone" + j]).length;
    const go = () => { f["gone" + i] = true; save(); c.target = V2(...AT_DOOR[i]); c.face = 1; };
    return [["Dwarf", "The peddler's in the yellow house. And he has a whole sack of charms. More than all of yours together."],
      ...NEWS[i], go, ...(others === 2 ? cureScene() : [])];
  }

  function cureScene() {
    const [a, b, d] = villagers;
    const fetch = (v, k) => () => { v.target = V2(...AROUND[k]); };
    return [
      ["", "Three villagers stand at the yellow door. Nobody has ever knocked so hard."],
      () => villagers.forEach((v) => (v.hopT = 0.3)),
      ["Villager", "OPEN UP! WE KNOW ABOUT THE SACK!"],
      ["Peddler", "Coming! Coming! No sack here! No peddler here! Oh dear."],
      () => { peddlerOn = true; peddler.speed = 4; peddler.pos.set(DOOR4[0], DOOR4[1] - 0.1); peddler.target = V2(3.2, -1.2); peddler.face = -1; },
      ["", "The door bursts open. The peddler bolts out with an enormous sack on his back. He gets four steps."],
      fetch(a, 0), fetch(b, 1), fetch(d, 2),
      ["Villager", "GOT HIM! Give it HERE!"],
      ["Villager", "It's MINE! He promised ME!"],
      ["Peddler", "Madam! Sir! It is a very delicate sack!"],
      ["", "They pull. He pulls. The sack, on balance, loses."],
      () => { f.sackSplit = true; save(); peddler.body.material.uniforms.map.value = SPR.peddlerEmpty.tex; },
      ["", "Rrrrip. Charms pour out into the mud. Hundreds of them."],
      ["", "The mud takes the green right off them. Underneath, plain grey pebbles. Painted, every one."],
      ["Villager", "...Pebbles?"],
      ["Villager", "I paid three turnips. For a PEBBLE."],
      () => { f.villageCured = true; peddlerGoneAt = -1; save(); },
      ["", "The green drains out of the villagers' eyes. Over by the well, the water goes slowly clear."],
      ["Villager", "Oh no. I said some things. About your bucket."],
      ["Villager", "And I said worse about your turnips."],
      ["Peddler", "Well! I can see I'm not wanted. Good day to you all!"],
      () => { peddler.target = V2(-5.2, 0.8); peddler.speed = 3; peddler.face = -1; },
      ["", "The peddler slinks off down the road. Minus a sack. Plus a great deal of embarrassment."],
      () => { a.target = V2(...SHARING[0]); b.target = V2(...SHARING[1]); d.target = V2(...SHARING[2]); },
      ["Villager", "Here. Take the bucket. I mean it."],
      ["Villager", "No, you have it. Yours is nicer. Wait. I mean, yours is just as good as mine."],
      ["Sir Wendeline", "I'm so sorry, friend. I said your beard was showing off."],
      ["Dwarf", "It is showing off. It's a very good beard."],
      ["Orrin", "Envy is a poor sauce, dwarf. It spoils everything it touches. Come along."],
      () => renderExits(),
    ];
  }

  function knock(i) {
    const h = HOUSES[i];
    // A save with all three villagers told but the scene unfinished: knocking starts it.
    if (i === 3 && !cured() && f.gone0 && f.gone1 && f.gone2) return [["", "The dwarf knocks on the yellow door. The villagers press in behind him."], ...cureScene()];
    if (cured()) {
      if (i === 3) return [["", "The yellow door hangs open. Nobody home. On the step lies a single grey pebble."], ["Dwarf", "Luck, I suppose."]];
      return [["", "The dwarf knocks. The door opens at once."], ["Villager", ["Come in, come in! Mind the cat!", "Tea? I've got two cups. Both the same!", "Lovely day. Have a look at my turnips!"][i]]];
    }
    if (i !== 3) {
      return [["", "The dwarf knocks on the " + h.name.toLowerCase().replace(" house", "") + " door. Someone shouts through it, without opening."],
        ["Villager", ["Go away! You'll only want my door knocker.", "Shan't! You'll only covet my doormat!", "Not today! You'll only admire my curtains, and then where will I be?"][i]],
        ["Dwarf", "Wrong house, I think."]];
    }
    return [["", "The dwarf knocks on the yellow door. It opens a crack. Something glints in the dark."],
      ["Peddler", "Nobody here. Certainly no peddlers."],
      ["", "Clink, clink, clink. Something small and many shifts in a sack."],
      ["Dwarf", "That is a lot of nobody."],
      ["Peddler", "Not buying! I mean, not selling! Good day!"],
      ["", "The door shuts. The bolt slides. Clink, clink, all the way back from the door."],
      ["Dwarf", "He won't come out for me."],
      ...(f.foundPeddler ? [] : [() => { f.foundPeddler = true; save(); },
        ["Orrin", "Then someone who envies him might do better. And the village is full of them."]])];
  }

  // ---- the company ----
  company(L, {
    w: [-4.2, 1.6], o: [-3.3, 2.2],
    wSay: () => f.back_village ? [["Sir Wendeline", "I take back what I said about your beard, friend. Some of it."]]
      : cured() ? [["Sir Wendeline", "I bought a charm. For luck. It was a copper. I'd like that written off as a lesson."]]
      : [["Sir Wendeline", "I bought a little charm, friend. For luck. Only a copper."],
        ["Sir Wendeline", "Do you know, I never noticed your beard before. It's very... thick. Some people get all the luck."],
        ["Dwarf", "Dwarves don't envy. We have beards."], ["Sir Wendeline", "That's EXACTLY what I mean!"]],
    oSay: villageHint,
    wUse: { springWater: () => [["Sir Wendeline", "Keep it safe. I've a feeling we'll still want it."]] },
    oUse: { springWater: () => [["Orrin", "Not for the well, dwarf. A flask won't do it. Something else will have to turn this tide."]] },
  });

  // ---- the song: villagers shuffle and glare, smoke puffs, the weathercocks swing on the hits ----
  let kick = 0, glare = 0;
  const shuffle = () => { if (!cured()) villagers.forEach((c) => { if (!c.target) c.hopT = 0.2; }); };
  L.onBeat = (i) => { if (i % 2 === 0) shuffle(); if (i % 8 === 0) glare++; };
  L.onHit = () => { kick = 1; chimneys.forEach((c) => c.on && smoke.spawn(c.x, c.y, c.z, 1.4)); };
  L.cues = [[20, () => { kick = 1.6; }]];

  L.update = (t, dt) => {
    const ok = cured();
    // Without the song (or with it muted by a test), keep the shuffle going on a steady count.
    if (SONG.ch !== 15 && Math.floor(t * 2) !== Math.floor((t - dt) * 2) && Math.floor(t * 2) % 2 === 0) shuffle();
    wellWater.uniforms.uColor.value.set(ok ? 0x4a90d8 : 0x6aa040);
    wellWater.uniforms.uEm.value = ok ? 0.55 + Math.sin(t * 2) * 0.08 : 0.5 + Math.sin(t * 3) * 0.15;
    villagers.forEach((c, i) => {
      c.body.material.uniforms.map.value = SPR[ok ? "villagerOk" : "villager"].tex;
      if (!ok && !c.target && !f["gone" + i] && SONG.ch === 15) c.face = (glare + i) % 2 ? 1 : -1;
    });
    kick = Math.max(0, kick - dt * 1.2);
    vanes.forEach(({ vane, i }) => { vane.rotation.y = Math.sin(t * 0.8 + i * 1.7) * 0.5 + kick * Math.sin(t * 9 + i) * 1.4; });
    chimneys.forEach((c) => {
      if (!c.on) return;
      c.t -= dt;
      if (c.t <= 0) { smoke.spawn(c.x, c.y, c.z); c.t = 0.55 - SONG.energy * 0.25 + rnd() * 0.2; }
    });
    smoke.tick(dt, t);
    pebbles.forEach((p) => { p.visible = !!f.sackSplit; });
    pebbleM.uniforms.uColor.value.set(ok ? 0x8a8880 : 0x6aff4a);
    pebbleM.uniforms.uEm.value = ok ? 0.1 : 0.7;
    sack.visible = !!f.sackSplit && !back();
    table.visible = back();
    // The peddler slinks off the left of the picture and is gone.
    if (peddlerOn && f.villageCured) {
      if (peddlerGoneAt <= 0) peddlerGoneAt = t + 14;
      if (peddler.pos.x < -4.7 || t > peddlerGoneAt) peddlerOn = false;
    }
  };
});

sceneGoal("village", () => {
  const f = S.flags;
  if (f.back_village) return "Take a slice of pie, then take the road on.";
  if (f.villageCured) return "Take the road on, toward the wedding wood.";
  if (f.gone0 && f.gone1 && f.gone2) return "The villagers are waiting at the yellow door. Knock on it.";
  if (f.foundPeddler) return "Tell the villagers what the peddler has in that house.";
  if (f.clueW || f.clueS || f.clueF) return "Find the house the peddler is hiding in.";
  return "Find out what has turned the villagers against each other.";
});
solvedRoom("village", () => !!S.flags.villageCured,
  [["", "The square is quiet. Someone has put a table out in the middle, with three pies on it. Nobody is glaring at anybody."],
    ["Villager", "Dwarf! Come and sit. Have a pie. Not mine. Have HERS. Hers is better."]],
  [["Dwarf", "Pie, and nobody fighting over it. Well. Politely fighting."]]);
const VILLAGE_FLAGS = { clueW: 1, clueS: 1, clueF: 1, got_springWater: 1 };
checkpoint("Ch XV: heard the clues", "village", { ...VILLAGE_FLAGS }, ["mallet", "husk", "springWater"]);
checkpoint("Ch XV: found the peddler", "village", { ...VILLAGE_FLAGS, foundPeddler: 1 }, ["mallet", "husk", "springWater"]);
checkpoint("Ch XV: village cured", "village", { ...VILLAGE_FLAGS, foundPeddler: 1, gone0: 1, gone1: 1, gone2: 1, sackSplit: 1, villageCured: 1 }, ["mallet", "husk", "springWater"]);
checkpoint("Ch XV: back in the village", "village", { ...VILLAGE_FLAGS, foundPeddler: 1, gone0: 1, gone1: 1, gone2: 1, sackSplit: 1, villageCured: 1, back_village: 1 }, ["mallet", "husk", "springWater"]);
