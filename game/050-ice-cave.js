// 50-ice-cave.js: Chapter IV, Deep in the Cave of the Ice Elves.

chapterRoom("iceCave", {
  ch: 4, name: "The Cave of the Ice Elves", w: 10, d: 7, h: 3.4,
  wall: "ice", floor: "ice", ceil: 0x8ab0c8,
  back: ["poppyHill", "poppy hill"], next: ["potionShop", "potion master's"],
  doorCols: ["#4a6a80", "#0a1420"],
  light: { amb: 0x6080a0, dir: [0, -1, -0.2], dirCol: 0x406080, pts: [[[0, 2.5, -1], 0xa0e0ff, 7], [[-3, 1, 1], 0x6090c0, 4]] },
  fog: [0x0a1a28, 6, 18],
  goal: "Find a way through the cave of the ice elves.",
  onEnter: [["", "Deep in the hill, the cave walls turn to blue ice. Something moves inside the ice."],
    ["Ice elf", "..."], ["Dwarf", "Er. Hello. Cold in here, isn't it?"]],
}, (L) => {
  const ice = mat({ color: 0xc0e8ff, em: 0.35 });
  scatter(L, 22, [-4.6, 4.6, -3.2, 3.2], (x, z) => {
    const h = 0.4 + rnd() * 0.9;
    put(L, new THREE.ConeGeometry(0.12 + rnd() * 0.1, h, 5).rotateX(Math.PI).translate(0, 3.4 - h / 2, 0), ice, x, 0, z);
  });
  scatter(L, 8, [-4.5, 4.5, -3.3, -2.6], (x, z) => put(L, new THREE.ConeGeometry(0.3, 0.6 + rnd(), 5).translate(0, 0.5, 0), ice, x, 0, z));

  if (!SPR.iceElf) pixelSprite("iceElf", [
    "....wwwww.....",
    "...wwwwwww....",
    ".a.wsssssw.a..",
    ".aasbsssbsaa..",
    "...sssssss....",
    "....sssss.....",
    "...ccccccc....",
    "..ccccccccc...",
    ".s.ccccccc.s..",
    "...ccccccc....",
    "...ccc.ccc....",
    "...cc...cc....",
    "...kk...kk....",
  ], { w: "#f0f8ff", s: "#c8e4f4", a: "#c8e4f4", b: "#4ab0ff", c: "#7aaad0", k: "#3a5a7a" });
  const elf = addChar(L, "iceElf", 1.8, -1.6, 1.25, {
    name: "Ice elf",
    say: [["Ice elf", "..."], ["", "The ice elf just looks at the dwarf, unblinking. Its breath doesn't fog."]],
    stand: [1.0, -0.9],
  }, "Ice elf");
  elf.face = -1;
});
