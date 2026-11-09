// 70-turnip-field.js: Chapter VI, The Turnips Have Grown Appendages.

chapterRoom("turnipField", {
  ch: 6, name: "The Turnip Field", outdoor: true, w: 12, d: 8,
  floor: "dirt",
  back: ["potionShop", "potion master's"], next: ["beetleRoad", "old road"],
  light: { amb: 0x403e48, dir: [0.4, -1, -0.2], dirCol: 0x202030, pts: [[[-1.5, 0.6, -0.4], 0xff9a30, 2.5], [[1.2, 0.6, 0.6], 0xff9a30, 2.5], [[2.8, 0.6, -1.0], 0xff9a30, 2.5]] },
  fog: [0x0c0c12, 6, 18],
  goal: "Get past the turnips.",
  onEnter: [["", "Night, behind the potion master's house. Something green has leaked into the turnip field."],
    ["", "Someone carved faces into the turnips, the old way, and set candles in them. And now..."],
    ["Dwarf", "Those turnips are standing up."]],
}, (L) => {
  // Rows of dug soil.
  const soil = mat({ color: 0x4a3626 });
  [-2.2, -0.6, 1.0, 2.6].forEach((z) => put(L, boxG(14, 0.18, 0.6), soil, 0, 0, z - 0.6));
  scatter(L, 30, [-6, 6, -3, 2.2], (x, z) => put(L, boxG(0.18, 0.25, 0.04), mat({ color: 0x4a8a2a }), x, 0.15, z, rnd() * 3));

  if (!SPR.turnip) pixelSprite("turnip", [
    ".....g.g......",
    "....ggggg.....",
    ".....ggg......",
    "....wwwww.....",
    "...wwwwwww....",
    "a..wowwwow..a.",
    ".aawwwwwwwaa..",
    "...pooooopp...",
    "....ppppp.....",
    ".....ppp......",
    "....l...l.....",
    "...l.....l....",
  ], { g: "#4a8a2a", w: "#c8b8a0", o: "#ffb030", p: "#a04a8a", a: "#a89880", l: "#a89880" });
  const turnips = [[-1.5, -0.4], [1.2, 0.6], [2.8, -1.0]].map(([x, z]) => {
    const c = addChar(L, "turnip", x, z, 0.6, {
      name: "Turnip",
      say: [["", "The turnip lantern waves its little arms. Candlelight flickers out of its carved eyes."], ["Dwarf", "I am not going to eat you. Probably."]],
    }, "Turnip");
    c.speed = 0.8; return c;
  });
  // They wander about.
  L.update = (t) => turnips.forEach((c, i) => {
    if (!c.target && rnd() < 0.01) c.target = clampWalk(c.pos.x + (rnd() - 0.5) * 3, c.pos.y + (rnd() - 0.5) * 2);
  });
});
