// 170-green-king-wedding.js: Chapter XVI, The Green King's Wedding.

chapterRoom("greenHall", {
  ch: 16, name: "The Green King's Hall", w: 11, d: 7, h: 3.6,
  wall: "leaves", floor: "wood", ceil: 0x0a1408,
  back: ["village", "village"], next: ["hornedMountain", "horned mountain"],
  doorCols: ["#1a2a12", "#3a5a2a"],
  light: { amb: 0x506040, dir: [0.2, -1, -0.3], dirCol: 0x405030, pts: [[[0, 2.4, -1.5], 0xd0ff90, 7], [[-3, 1.4, 0], 0xffd080, 4]] },
  fog: [0x081006, 8, 20],
  goal: "Attend the Green King's wedding.",
  onEnter: [["", "A hall grown, not built: living branches for rafters, moss for carpet. A wedding feast is laid."],
    ["Green King", "A dwarf! At my wedding! Sit, eat. Today, every traveller on the highway is my guest."]],
}, (L) => {
  // Garlands strung across the hall.
  for (let k = 0; k < 4; k++) scatter(L, 12, [-5, 5, -2.8 + k * 1.2, -2.8 + k * 1.2], (x, z) => put(L, new THREE.SphereGeometry(0.09, 5, 4), mat({ color: [0xe0e070, 0xf0a0c0, 0xffffff][(rnd() * 3) | 0], em: 0.5 }), x, 3.0 - Math.abs(x) * 0.05, z));
  // The feast table.
  const table = group(L, 0, 0, 0.2, 0, { name: "Wedding feast", say: [["Dwarf", "Roast boar, honey cakes, and a cheese the size of a cartwheel. I could weep."]], stand: [0, 1.3] });
  put(L, boxG(3.6, 0.08, 0.9), mat({ map: T.wood }), 0, 0.72, 0, 0, null, table);
  put(L, boxG(3.6, 0.01, 0.9), mat({ color: 0x4a7a32 }), 0, 0.8, 0, 0, null, table);
  [[-1.5, -0.35], [1.5, -0.35], [-1.5, 0.35], [1.5, 0.35]].forEach(([x, z]) => put(L, boxG(0.1, 0.72, 0.1), mat({ color: 0x3a2a1a }), x, 0, z, 0, null, table));
  put(L, new THREE.CylinderGeometry(0.35, 0.35, 0.2, 9), mat({ color: 0xe8c860 }), 0.6, 0.8, 0, 0, null, table);

  if (!SPR.greenKing) pixelSprite("greenKing", [
    "...y.y.y.y....",
    "...yyyyyyy....",
    "...ggggggg....",
    "..gsssssssg...",
    "..gskssskdg...",
    "..gggsssggg...",
    "..ggggggggg...",
    ".ggggggggggg..",
    ".lgggggggggl..",
    "..ggggggggg...",
    "..ggggggggg...",
    "..ggggggggg...",
    "...kk...kk....",
  ], { y: "#e8c840", g: "#3a7a2a", s: "#a8c890", k: "#1a2a12", d: "#1a2a12", l: "#a8c890" });
  if (!SPR.bride) pixelSprite("bride", [
    "...fwfwfw.....",
    "...hhhhhh.....",
    "..hhsssssh....",
    "..hhskssks....",
    "..hhssssss....",
    "..hh.sss......",
    "..wwwwwwww....",
    ".wwwwwwwwww...",
    ".swwwwwwwws...",
    "..wwwwwwww....",
    ".wwwwwwwwww...",
    "wwwwwwwwwwww..",
  ], { f: "#f0a0c0", w: "#f0f0e8", h: "#c89048", s: "#f0d8c0", k: "#2a2018" });
  addChar(L, "greenKing", -0.9, -1.8, 1.45, {
    name: "Green King",
    say: [["Green King", "Merchants come and go on my highway. I take my toll in songs, not coin."], ["Green King", "You go to Horned Mountain? Then may the Eye not see you."]],
  }, "Green King");
  const bride = addChar(L, "bride", 0.5, -1.8, 1.2, { name: "The bride", say: [["The bride", "He's lovely, really. A bit mossy. You get used to it."]] }, "The bride");
  bride.face = -1;
});
