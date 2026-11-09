// 130-raccoon-keep.js: Chapter XII, Raccoon Bandits Have Occupied the Abandoned Keep.

chapterRoom("keep", {
  ch: 12, name: "The Abandoned Keep", w: 11, d: 7, h: 3.6,
  wall: "stone", floor: "stone", ceil: 0x0a0a0c,
  back: ["fogMoor", "moors"], next: ["akalea", "merchants' highway"],
  light: { amb: 0x585460, dir: [0.3, -1, -0.3], dirCol: 0x403c48, pts: [[[0, 1.2, -1.5], 0xffa050, 5]] },
  fog: [0x0a0a0c, 8, 20],
  goal: "Drive the raccoon bandits out of the keep.",
  onEnter: [["", "Out of the fog, an old keep. Shelter at last. But someone has already moved in."],
    ["Raccoon bandit", "Oi! This is OUR keep. Finders keepers."]],
}, (L) => {
  // Fallen stones and a pile of stolen things.
  scatter(L, 8, [-5, 5, -3.2, -2.4], (x, z) => put(L, boxG(0.5 + rnd() * 0.5, 0.3 + rnd() * 0.4, 0.5), mat({ map: T.stone, color: 0x707070 }), x, 0, z, rnd() * 3));
  const loot = group(L, 0, 0, -2.2, 0, { name: "Pile of loot", say: [["Dwarf", "Spoons. Buttons. A tiara. Somebody's false teeth. Raccoons will steal anything shiny."]], stand: [0, -1.2] });
  put(L, new THREE.ConeGeometry(0.8, 0.6, 7).translate(0, 0.3, 0), mat({ color: 0xc8a840, em: 0.3 }), 0, 0, 0, 0, null, loot);
  const fire = put(L, new THREE.ConeGeometry(0.2, 0.4, 5), mat({ color: 0xff8a2a, em: 1 }), 1.4, 0.2, -1.6);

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
  [[-2.4, -1.4], [2.6, -1.8], [3.8, 0.4]].forEach(([x, z], i) => {
    const c = addChar(L, "raccoon", x, z, 0.85, { name: "Raccoon bandit", say: lines[i] }, "Raccoon bandit");
    if (x > 0) c.face = -1;
  });
  L.update = (t) => fire.scale.set(1, 1 + Math.sin(t * 8) * 0.2, 1);
});
