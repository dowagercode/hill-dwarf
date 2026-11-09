// 80-beetle-road.js: Chapter VII, Procession of the Beetle-shelled Army.

chapterRoom("beetleRoad", {
  ch: 7, name: "The Old Road", outdoor: true, w: 12, d: 8,
  floor: "grass",
  back: ["turnipField", "turnip field"], next: ["princessRoom", "castle"],
  light: { amb: 0x706070, dir: [0.6, -0.6, -0.2], dirCol: 0x8a5a40, pts: [] },
  fog: [0x3a2a30, 6, 22],
  goal: "Wait for the beetle-shelled army to pass.",
  onEnter: [["", "At dusk the dwarf reaches the old road. Something is coming down it."],
    ["", "Click. Click. Click. Hundreds of feet in step."], ["Dwarf", "Get down. Get down!"]],
}, (L) => {
  put(L, boxG(30, 0.04, 1.6), mat({ map: T.stone, color: 0x7a7060, rep: [20, 1] }), 0, 0, -2.2);

  if (!SPR.beetle) pixelSprite("beetle", [
    "..a......a....",
    "...a....a.....",
    "....bbbbb.....",
    "...bbbbbbb....",
    "..bbhbbbhbb...",
    "..bbbbbbbbb.s.",
    ".lbbbbbbbbbls.",
    "..bbbbbbbbb.s.",
    ".lbbbbbbbbbls.",
    "..bbbbbbbbb.s.",
    "...bbbbbbb..s.",
    "...l.l.l.l....",
  ], { a: "#101418", b: "#1a1e26", h: "#c84a2a", l: "#0a0a0a", s: "#6a6a62" });
  // The procession: soldiers march left to right along the road, forever.
  const army = [];
  for (let i = 0; i < 9; i++) {
    const c = addChar(L, "beetle", -9 + i * 2, -2.2 + (i % 2) * 0.35, 1.5, {
      name: "Beetle-shelled soldier",
      say: [["", "Taller than a man, shelled in black like a great beetle, with a claw where a hand should be. It doesn't even look at the dwarf."]],
    }, "Beetle");
    army.push(c);
  }
  L.update = (t, dt) => army.forEach((c) => {
    c.pos.x += dt * 0.7; if (c.pos.x > 9) c.pos.x -= 18;
  });
});
