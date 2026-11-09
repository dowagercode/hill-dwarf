// 160-plague-jealousy.js: Chapter XV, A Plague of Jealousy on Unsuspecting Villagers.

chapterRoom("village", {
  ch: 15, name: "The Village", outdoor: true, w: 12, d: 8,
  floor: "dirt",
  back: ["grotto", "grotto"], next: ["greenHall", "green king's hall"],
  light: { amb: 0x707060, dir: [0.4, -1, -0.3], dirCol: 0x707050, pts: [] },
  fog: [0x8a9070, 8, 24],
  goal: "Find out what has turned the villagers against each other.",
  onEnter: [["", "A village on the merchants' road. Everyone is out in the square, and everyone is glaring at everyone else."],
    ["Villager", "She has a nicer bucket than me. Why does SHE get a nicer bucket?"]],
}, (L) => {
  // Little houses around the square.
  [[-4.5, -3.2], [-1.5, -3.6], [1.8, -3.4], [4.6, -3.0]].forEach(([x, z], i) => {
    put(L, boxG(1.8, 1.5, 1.4), mat({ map: T.plaster, color: 0xc8b898 }), x, 0, z);
    put(L, new THREE.ConeGeometry(1.45, 0.9, 4).rotateY(Math.PI / 4).translate(0, 0.45, 0), mat({ color: [0x6a3a2a, 0x5a4a2a, 0x4a3a32, 0x6a4a2a][i] }), x, 1.5, z);
  });
  const well = group(L, 0.4, 0, -1.6, 0, { name: "Village well", say: [["", "The water has a faint green sheen. It smells of envy, if envy had a smell. Sour, like old pennies."]], stand: [0.4, -0.6] });
  put(L, new THREE.CylinderGeometry(0.55, 0.6, 0.7, 9, 1, true), mat({ map: T.stone, side: THREE.DoubleSide }), 0, 0.35, 0, 0, null, well);
  put(L, new THREE.CircleGeometry(0.52, 9).rotateX(-Math.PI / 2), mat({ color: 0x6aa040, em: 0.5 }), 0, 0.45, 0, 0, null, well);

  if (!SPR.villager) pixelSprite("villager", [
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
  ], { h: "#5a3a22", s: "#d8b090", g: "#6aff4a", k: "#2a2018", c: "#7a6a4a", b: "#3a3a3a" });
  const lines = [
    [["Villager", "His turnips are bigger. I measured. Twice."]],
    [["Villager", "Who are YOU looking at? You think your beard is better than mine?"], ["Dwarf", "...Well. Yes."]],
    [["Villager", "It started when the peddler came through. Sold us all little green charms. For luck, he said."]],
  ];
  [[-2.6, -0.8], [2.4, -1.0], [3.6, 0.6]].forEach(([x, z], i) => {
    const c = addChar(L, "villager", x, z, 1.1, { name: "Villager", say: lines[i] }, "Villager");
    if (x > 0) c.face = -1;
  });
});
