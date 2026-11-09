// 90-cursed-mirror.js: Chapter VIII, The Princess Found a Cursed Mirror.

chapterRoom("princessRoom", {
  ch: 8, name: "The Princess's Chamber", w: 9, d: 6.5, h: 3.2,
  wall: "darkWall", floor: "wood", ceil: 0x0a0a0a,
  back: ["beetleRoad", "old road"], next: ["rainCamp", "castle walls"],
  light: { amb: 0x707070, dir: [0.3, -1, -0.4], dirCol: 0x505050, pts: [[[1.8, 1.8, -2], 0xd8e0ff, 4]] },
  fog: [0x080808, 8, 18],
  goal: "Find out what the mirror has done to the princess.",
  onEnter: [["", "A chamber in the castle, black and white like an old woodcut. A princess sits at her mirror."],
    ["Princess", "Don't look into it. Whatever you do."]],
}, (L, R) => {
  onWall(L, "back", R, TEX.woodcut, 1.3, 2.0, -2.4, 0.6, { name: "Woodcut", say: [["Dwarf", "A picture of this very room. And her, at the mirror. Who made it? When?"]], stand: [-2.4, -1.6] }, 0x101010);

  const mirror = group(L, 1.8, 0, -2.7, 0, {
    name: "Cursed mirror",
    say: [["", "The dwarf glances in. The reflection is there... but it moves a moment too late."],
      () => { burn = 1; }, ["", "Then the glass catches fire from the inside, and a face looks out of the flames."], ["Dwarf", "I didn't look. I didn't look."]],
    stand: [1.2, -1.4],
  });
  put(L, boxG(1.4, 0.75, 0.6), mat({ color: 0x1a1a1a }), 0, 0, 0, 0, null, mirror);
  put(L, boxG(0.9, 1.3, 0.08), mat({ color: 0x2a2a2a }), 0, 0.75, -0.2, 0, null, mirror);
  const glassM = mat({ color: 0x9aa8c0, em: 0.6 });
  put(L, planeG(0.75, 1.15), glassM, 0, 0.82, -0.15, 0, null, mirror);
  // Crystal spikes all around the frame.
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2, x = Math.cos(a) * 0.62, y = 1.4 + Math.sin(a) * 0.82;
    if (y < 0.85) continue;
    put(L, new THREE.ConeGeometry(0.05, 0.28, 4).rotateZ(a - Math.PI / 2), mat({ color: 0xd8f0ff, em: 0.7 }), x, y, -0.18, 0, null, mirror);
  }
  let burn = 0;
  L.update = (t, dt) => {
    burn = Math.max(0, burn - dt * 0.25);
    glassM.uniforms.uColor.value.setRGB(0.6 + burn * 0.4, 0.66 + burn * 0.1 * Math.sin(t * 20), 0.75 - burn * 0.6);
    glassM.uniforms.uEm.value = 0.6 + burn * 0.4;
  };

  if (!SPR.princess) pixelSprite("princess", [
    "....y.y.y.....",
    "....yyyyy.....",
    "...hhhhhhh....",
    "..hhsssssh....",
    "..hhskssks....",
    "..hhssssss....",
    "..hh.sss......",
    "..hwwwwwww....",
    "..wwwwwwwww...",
    ".s.wwwwwww.s..",
    "...wwwwwww....",
    "..wwwwwwwww...",
    ".wwwwwwwwwww..",
    ".wwwwwwwwwww..",
  ], { y: "#d8d8c8", h: "#2a2a2a", s: "#f0e8e0", k: "#101010", w: "#e8e8e8" });
  addChar(L, "princess", 0.6, -1.7, 1.15, {
    name: "Princess",
    say: [["Princess", "I found it in the cellar. Since then, my reflection has been... doing things. Without me."]],
    stand: [0, -1.0],
  }, "Princess");
});
