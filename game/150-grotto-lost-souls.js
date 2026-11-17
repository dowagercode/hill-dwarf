// 150-grotto-lost-souls.js: Chapter XIV, Inhabitants of the Grotto of Lost Souls.
// Three souls drift in the grotto. Each has forgotten its name, and remembers one scrap.
// The puzzle, "Give them back": the boot, the hat and the doll hidden in the grotto belong to the souls.
//   1. Talk to the souls. Each says what it remembers (a blue hat, a cold foot, a friend with no face).
//   2. Find the boot, hat and doll, each tucked behind stalagmites in a different part of the cave
//      (the hat at the back on the left, the doll at the back on the right, the boot at the front on
//      the left). Before the souls are met, the dwarf only notices them.
//   3. Give each thing to its soul. A wrong give is handed back, and the company forgets a little more
//      (Sir Wendeline's name, the goal line). A sip of Akalea's water on the dwarf sets that right.
//   4. Once a soul has its thing, a sip of Akalea's water gives it back its name. (The flask is never used up.)
//   5. Three names back: the souls glow gold, light the far side, and the way on to the village opens.
// Coming back: the grotto is quiet and softly lit. One tiny light stayed. Tap the stalagmites with
// the mallet and it dances to the notes.

Object.assign(ITEMS, {
  boot: ["🥾", "Old boot"],
  hat: ["🧢", "Pointed blue hat"],
  doll: ["🪆", "Faceless doll"],
});

const GROTTO_THINGS = ["boot", "hat", "doll"];

// The three souls. item: the thing that is theirs.
const GROTTO_SOULS = [
  { id: "pell", item: "hat", name: "Old Pell", home: [-4.2, -1.6], fin: [6.4, -1.4] },
  { id: "marrow", item: "boot", name: "Marrow", home: [0.6, -1.9], fin: [7.4, -0.5] },
  { id: "ansa", item: "doll", name: "Little Ansa", home: [4.4, -0.8], fin: [6.8, 0.5] },
];
const soulFlag = (s, k) => !!S.flags[k + "_" + s.id];

// Words that go missing from a line as the company forgets more (f.forgot).
function forgetful(text) {
  const n = Math.min(S.flags.soulsFreed ? 0 : (S.flags.forgot || 0), 6);
  if (!n) return text;
  return text.split(" ").map((w, i) => (i > 0 && ((i * 5 + 2) % 7) < n ? "..." : w)).join(" ")
    .replace(/(\.\.\. )+/g, "... ");
}

// Sir Wendeline loses his own name by stages as the dwarf gets things wrong.
function wendelineForgets(first) {
  const g = S.flags.soulsFreed ? 0 : (S.flags.forgot || 0);
  if (g >= 5) return [["Sir Wendeline", "I was Sir... Sir something. W? Is it W? Friend, do you know my name?"]];
  if (g >= 3) return [["Sir Wendeline", "Sir... Sir... it begins with a W."]];
  if (g >= 1) return [["Sir Wendeline", "Sir Wendeline. Sir... Wendeline. Yes. Just checking."]];
  if (S.flags.soulsFreed) return [["Sir Wendeline", "Sir Wendeline. I'd never forget a name like that. Not now."]];
  return first;
}

// Orrin's talk is the hint: it points at the next step.
function grottoHint() {
  const f = S.flags, held = GROTTO_THINGS.filter(has);
  if (f.back_grotto) return [["Orrin", "Tap the stalagmites with your mallet, dwarf. Something small is waiting to be played for."]];
  if (f.soulsFreed) return [["Orrin", "Well done. On through, then. The village is next, and I'm told it's in a mood."]];
  if (!f.in_grotto) return [["Orrin", "Lost souls want what you have, dwarf. Your name most of all. Don't give it to them."]];
  if (!f.metSouls) return [["Orrin", "I never forget anything, dwarf. Not a name, not a face. It's a gift."],
    ["Orrin", "Talk to the lights. Each one remembers a scrap. Start there."]];
  if (GROTTO_SOULS.some((s) => soulFlag(s, "thing") && !soulFlag(s, "named")))
    return [["Orrin", "It has something to hold on to now. Pour the water. The water only holds what is already held."]];
  if (held.length) return [["Orrin", "A hat for a head. A boot for a foot. A doll for a friend. Match them up, dwarf."],
    ["Orrin", "Guess wrong and you'll forget a little. Not me, of course. I don't."]];
  if (GROTTO_THINGS.some((k) => !f["got_" + k])) return [["Orrin", "Look behind the stalagmites. Things get dropped in the dark. Whose, do you suppose?"]];
  return [["Orrin", "I've forgotten nothing. Nothing at all. Naturally."]];
}

// The dwarf himself can't be clicked, so a click area rides on him while he holds the flask.
// Call the result from L.update.
function dwarfSelfHot(L) {
  let on = false;
  const f = S.flags;
  const selfHot = {
    name: "The dwarf", show: () => S.sel === "springWater",
    get stand() { return [L.player.pos.x, L.player.pos.y]; },
    say: () => [["Dwarf", "Hill dwarf. Here for the Eye."]],
    use: { springWater: () => f.forgot > 0 && !f.soulsFreed
      ? [["", "A sip."], () => { f.forgot = 0; save(); renderHud(); }, ["Dwarf", "Hill dwarf. Here for the Eye. Right."]]
      : [["", "A sip."], ["Dwarf", "Still me. Hill dwarf. Here for the Eye."]] },
  };
  return () => {
    if (on || !L.player || !L.player.root) return;
    on = true;
    put(L, boxG(0.7, 1.3, 0.5), mat({ color: 0x000000, alpha: 0.001 }), 0, 0.65, 0, 0, selfHot, L.player.root);
  };
}

// Both rooms here are big (18 by 12), too big for one fixed camera to show the dwarf at a decent size.
// This camera follows him instead: it slides left and right, and in and out, keeping the framing a
// small room's fixed camera has. y: its height. back: how far behind the spot it looks at.
// xMax: how far it slides either way. z: [front-most, back-most] for the spot, which sits just behind him.
function followCam(L, y, back, xMax, [z0, z1]) {
  L.cams.length = 0;
  let fx = 0, fz = 0, last = -1;
  cam(L, [0, y, back], [0, 1.0, -0.9], 52, null, 50, (c, p) => {
    const wx = Math.max(-xMax, Math.min(xMax, p.x)), wz = Math.max(z0, Math.min(z1, p.y - 0.7));
    const now = performance.now(), snap = now - last > 300;   // a new visit (or a jump): no slide
    last = now;
    fx = snap ? wx : fx + (wx - fx) * 0.05; fz = snap ? wz : fz + (wz - fz) * 0.05;
    c.position.set(fx, y, fz + back); c.lookAt(fx, 1.0, fz - 0.9);
  });
}

// ---- outside first: the Grotto Mouth (same song as the grotto, so it runs on inside) ----
// The way back goes up the bracket tree (145-bracket-tree.js), to the spring.
approachScene("grottoMouth", {
  ch: 14, name: "The Grotto Mouth", floor: "dirt", floorColor: 0x8a8a7a, w: 18, d: 12,
  back: ["bracketTree", "bracket tree"],
  inside: ["grotto", "Under the arch"], door: [0.4, -5.0],
  light: { amb: 0x707870, dir: [0.3, -1, -0.4], dirCol: 0x606858, pts: [[[0.4, 1.0, -4.6], 0x9ab0ff, 5], [[0.4, 1.6, -6.4], 0x6a80c0, 4]] },
  fog: [0x5a6458, 8, 30],
  goal: ["Go into the grotto.", "Go through the grotto."],
  onEnter: [["", "At the foot of the tree, the merchants' road comes back out of the trees and dips into a hollow, and runs straight into the hill, through a dark arch."],
    ["", "Pale lights drift out of the dark, look about, and drift back in."],
    ["Orrin", "The Grotto of Lost Souls. The road goes through it. There's no way round."],
    ["Sir Wendeline", "Then we go through. Holding hands, if anyone asks. Nobody ask."]],
  first: [["", "The dwarf steps under the arch. The air goes still and cold, and the sound of the road behind him fades away."],
    ["Dwarf", "Hold on to your names, everyone."]],
}, (L, R, w, d) => {
  const f = S.flags;
  L.walk = [-w / 2 + 0.7, w / 2 - 0.7, -d / 2 + 1.6, d / 2 - 0.6]; L.walkSide = null;
  L.start = [-w / 2 + 1.4, 1.4]; L.entries.bracketTree = L.start.slice();
  followCam(L, 3.4, 9.4, 4.4, [-2.2, 2.0]);

  // The hill, and the arch into it.
  const turf = mat({ map: T.grass, color: 0x6a7a5a, rep: [8, 3] }), stone = mat({ map: T.stone, color: 0x7a7a72 });
  put(L, new THREE.SphereGeometry(10, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), turf, 0.4, -0.5, -15.3);
  put(L, new THREE.SphereGeometry(5, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), turf, -7.5, -0.8, -9.5);   // lower shoulders either side
  put(L, new THREE.SphereGeometry(5.5, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), turf, 8.5, -1.0, -9.8);
  put(L, new THREE.CircleGeometry(1.2, 10, 0, Math.PI), mat({ color: 0x04050a }), 0.4, 0, -5.1);
  put(L, boxG(6.4, 2.3, 0.6), turf, 0.4, 0, -5.5);   // the bank the arch is cut into
  for (let k = 0; k <= 7; k++) { const a = (k / 7) * Math.PI; put(L, boxG(0.42, 0.42, 0.5), stone, 0.4 + Math.cos(a) * 1.42, Math.sin(a) * 1.42 - 0.2, -5.05, 0).rotation.z = a - Math.PI / 2; }
  // The road running in, worn into the dirt, from the front edge to the arch.
  put(L, floorG(2.0, 11, 1, 1), mat({ map: T.stone, color: 0x8a8070, rep: [1, 6] }), 0.4, 0.01, 0.5);
  // Where the pile used to be, just boulders: a fallen stone by the road, and one more standing.
  fallenStone(L, -3.9, -3.2, 1.5, { ry: 0.4, color: 0xb0b0a4 });
  menhir(L, 4.6, -4.4, 1.1, { lean: -0.2, sink: 0.2, color: 0xb0b0a4 });

  // A milestone with names scratched into it.
  const mile = group(L, 3.4, 0, -3.3, -0.2, {
    name: "Milestone",
    say: () => f.soulsFreed
      ? [["", "Three names on the milestone have been freshly crossed off, the scratches still pale: Old Pell. Marrow. Little Ansa."],
        ["Orrin", "Crossed off from the inside. That's a first."]]
      : [["", "A milestone. Travellers have scratched their names into it, dozens of them. Some names have been scratched out again."],
        ["Orrin", "The ones who came out cross themselves off. I count... not many crossings-off."]],
    stand: [3.2, -2.5],
  });
  put(L, boxG(0.45, 0.9, 0.3), stone, 0, 0, 0, 0, null, mile);
  put(L, new THREE.CylinderGeometry(0.225, 0.225, 0.3, 8, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), stone, 0, 0.9, 0, 0, null, mile);
  // Dead little trees on the slope and round the edges, and tufts of grey grass.
  const deadM = mat({ color: 0x3a3430 });
  const deadTree = (x, z) => {
    const h = 1.2 + rnd() * 1.2, g = group(L, x, 0, z, rnd() * 6);
    put(L, boxG(0.09, h, 0.09), deadM, 0, 0, 0, 0, null, g);
    put(L, boxG(0.05, h * 0.4, 0.05), deadM, 0.1, h * 0.55, 0, 0, null, g).rotation.z = -0.7;
  };
  scatter(L, 12, [-9, 9, -6.5, -4.6], (x, z) => { if (Math.abs(x - 0.4) > 3.6) deadTree(x, z); });
  [[-8.2, -2.6], [-8.6, 3.4], [8.4, -1.2], [8.0, 4.0], [-6.6, 5.4], [6.4, -3.6]].forEach(([x, z]) => deadTree(x, z));
  const grassM = mat({ color: 0x8a8c78 });
  scatter(L, 70, [-8.6, 8.6, -5, 5.6], (x, z) => {
    if (Math.abs(x - 0.4) < 1.3) return;
    for (let i = 0; i < 3; i++) put(L, boxG(0.03, 0.14 + rnd() * 0.18, 0.03), grassM, x + (rnd() - 0.5) * 0.2, 0, z + (rnd() - 0.5) * 0.1, 0).rotation.z = (rnd() - 0.5) * 0.7;
  });

  company(L, {
    w: [-5.2, 2.7], o: [-2.4, 1.2],
    wSay: () => wendelineForgets([["Sir Wendeline", "Sir Wendeline. Sir Wendeline. There. Now I've said it, I'll remember it."]]),
    oSay: grottoHint,
    wUse: { springWater: () => [["Sir Wendeline", "Keep it for the lights, friend. I'll hold on to my own name. Somehow."]] },
    oUse: { springWater: () => [["Orrin", "No, thank you. I've never forgotten a thing in my life. And it's been a long life."]] },
  });
  const selfTick = dwarfSelfHot(L);

  const souls = riser(L, "bubble", 5, 0.09, [0xc8d8ff, 0xe0e8ff, 0xb0c8ff]);
  let soulT = 0;
  L.cues = [[46, () => { for (let i = 0; i < 20; i++) souls.spawn(0.4 + (rnd() - 0.5) * 2.6, 0.3 + rnd() * 0.9, -4.8 + rnd() * 1.2, 1.4); }]];
  L.update = (t, dt) => {
    selfTick();
    soulT -= dt;
    if (soulT <= 0) { souls.spawn(0.4 + (rnd() - 0.5) * 2.0, 0.2 + rnd() * 0.6, -4.8 + rnd() * 0.5); soulT = 0.6 + rnd() - (SONG.energy || 0) * 0.3; }
    souls.tick(dt, t * 0.4);
  };
});

// ---- cave rock for the inside: rough and damp, with no courses of brick ----
// Each texture is painted the first time a room asks for it (T isn't ready while this file loads),
// with its own random numbers, so it doesn't shift the layout of anything else.
function caveTex(key, size, base, lumps, cracks, glint, seed) {
  Object.defineProperty(T, key, { configurable: true, get() {
    let s = seed;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const tex = C(size, size, (x) => {
      const px = (i, j) => x.fillRect(((i | 0) % size + size) % size, ((j | 0) % size + size) % size, 1, 1);   // wraps, so it tiles
      x.fillStyle = base; x.fillRect(0, 0, size, size);
      // Lumps of lighter and darker rock, wider than they are tall, like bedding.
      for (let b = 0; b < size * 0.45; b++) {
        x.fillStyle = lumps[b % lumps.length];
        const cx = r() * size, cy = r() * size, rx = 2 + r() * size * 0.12, ry = 1.5 + r() * size * 0.06;
        for (let n = 0; n < rx * ry * 2.4; n++) { const a = r() * 6.283, q = Math.sqrt(r()); px(cx + Math.cos(a) * rx * q, cy + Math.sin(a) * ry * q); }
      }
      for (let n = 0; n < size * 5; n++) { x.fillStyle = lumps[n % lumps.length]; px(r() * size, r() * size); }
      // Cracks that wander, never straight.
      x.fillStyle = cracks;
      for (let k = 0; k < size / 10; k++) {
        let cx = r() * size, cy = r() * size; const dx = r() < 0.5 ? -1 : 1;
        for (let i = 0; i < size * 0.3; i++) { px(cx, cy); cx += dx * (r() < 0.7 ? 1 : 0); cy += r() < 0.45 ? 1 : r() < 0.2 ? -1 : 0; }
      }
      // A few wet glints.
      x.fillStyle = glint;
      for (let n = 0; n < size / 3; n++) px(r() * size, r() * size);
    });
    Object.defineProperty(T, key, { value: tex, writable: true, configurable: true });
    return tex;
  } });
}
caveTex("caveRock", 64, "#7c8090", ["#6a6e7e", "#8c90a0", "#5c6070", "#747a8c", "#9498a6"], "#3e4250", "#b8c4d8", 77);
caveTex("caveFloor", 32, "#70747e", ["#62666e", "#7e828c", "#565a64", "#6a7078"], "#40434c", "#a4b0c0", 131);

chapterRoom("grotto", {
  ch: 14, name: "The Grotto of Lost Souls", w: 18, d: 12, h: 14,   // the walls go up into the dark (see L.fogHeight)
  wall: "caveRock", floor: "caveFloor", wallRep: 2.8, ceil: 0x05060a,
  back: ["grottoMouth", "grotto mouth"], next: ["village", "village"],
  nextOpen: () => !!S.flags.soulsFreed,
  nextLocked: [["", "The way on is a black mouth in the black wall. You can't tell where the dark stops."],
    ["Dwarf", "Dark as a boot in there."],
    ["Orrin", "I'd walk in circles until I forgot what legs were for. Not me. Him."]],
  doorCols: ["#1a2030", "#05060a"],
  light: { amb: 0x303848, dir: [0, -1, -0.2], dirCol: 0x202838,
    pts: [[[-4.6, 1.5, -1.8], 0x9ab0ff, 6.5], [[3.4, 1.5, -2.4], 0x8aa4f0, 6.5], [[-1.0, 1.2, 3.2], 0x6a80c8, 5]] },
  fog: [0x04050a, 6, 17],
  goal: "Get through the grotto without losing yourself.",
  onEnter: [["", "Under the hill, the grotto opens out. Pale lights drift in the dark, sighing."],
    ["Lost soul", "Have you seen my name? I had it a moment ago..."]],
}, (L, R, w, d) => {
  const f = S.flags;
  const back = () => !!f.back_grotto;
  const cold = new THREE.Color(0xd0e0ff), warm = new THREE.Color(0xffd878);
  const coldCone = new THREE.Color(0xa0b8ff), warmCone = new THREE.Color(0xffb848);
  const GATHER = [[-0.7, -1.2], [0.7, -1.5], [0.0, -0.6]];
  // No roof to see: the walls rise into the dark (height fog from 3.2 up, black by 8.5), and the
  // stalactites hang out of it from a roof somewhere up around 11.
  const ROOF = 11, H_WALL = 14;
  L.fogHeight = [3.2, 8.5];

  // The walk and the camera: the whole floor, with the camera following the dwarf about.
  // He comes in by the doors on the side walls, so he starts beside them, not in the middle.
  L.walk = [-w / 2 + 0.7, w / 2 - 0.7, -d / 2 + 1.6, d / 2 - 0.6]; L.walkSide = null;
  L.start = [-w / 2 + 1.4, 1.4]; L.entries.grottoMouth = L.start.slice(); L.entries.village = [w / 2 - 1.4, 1.4];
  followCam(L, 2.9, 6.6, 5.8, [-2.5, 2.5]);

  // ---- the light: cold in the dark, gold once the souls are free, soft when he comes back ----
  // Three cold lamps keep the big cave from going black; once the souls are free the front one makes way
  // for the gold light on the far side, by the way on.
  const baseLight = L.light, baseFog = L.fog;
  const goldLight = { amb: 0x383c48, dir: [0, -1, -0.2], dirCol: 0x282c38,
    pts: [[[-4.6, 1.5, -1.8], 0x9ab0ff, 5.5], [[2.0, 1.5, -2.4], 0x8aa4f0, 5.5], [[7.2, 1.3, 0.0], 0xffd070, 8]] };
  const softLight = { amb: 0x4a4e58, dir: [0, -1, -0.2], dirCol: 0x383c44,
    pts: [[[-4.4, 1.6, -1.4], 0xffd890, 8], [[4.4, 1.6, -1.4], 0xffd890, 8], [[0.0, 1.0, -2.2], 0xffe8a8, 3.5]] };
  Object.defineProperty(L, "light", { get: () => back() ? softLight : f.soulsFreed ? goldLight : baseLight, configurable: true });
  Object.defineProperty(L, "fog", { get: () => back() ? [0x0a0c14, 7, 21] : baseFog, configurable: true });
  Object.defineProperty(L, "bg", { get: () => L.fog[0], configurable: true });

  // The floor and walls get a finer mesh than room() gives, so the souls' moving lights (lit per corner,
  // the PS1 way) fall on them as soft pools instead of big squares. A few thousand corners: cheap.
  L.scene.children.slice(0, 5).forEach((m) => {   // room() puts the floor, three walls and the ceiling first
    const g = m.geometry && m.geometry.parameters;
    if (!g || m.geometry.type !== "PlaneGeometry") return;
    if (m.position.y === 0 && m.rotation.y === 0 && m.position.z === 0 && g.width === w) m.geometry = floorG(w, d, 36, 24);
    else if (m.position.z === -d / 2) m.geometry = new THREE.PlaneGeometry(w, H_WALL, 36, 14).translate(0, H_WALL / 2, 0);
    else if (Math.abs(m.position.x) === w / 2) m.geometry = new THREE.PlaneGeometry(d, H_WALL, 24, 14).translate(0, H_WALL / 2, 0);
  });

  // ---- the cave itself: lumps of rock swell out of the walls, and stalactites hang from the roof ----
  const hsh = (i) => { const v = Math.sin(i * 91.7 + 3.1) * 43758.5; return v - Math.floor(v); };
  const rockM = (c) => mat({ map: T.caveRock, color: c, rep: [2, 2] });
  for (let i = 0; i < 15; i++) {   // along the back wall
    const h = 1.6 + hsh(i + 20) * 2.0;
    put(L, rockG(1.6 + hsh(i + 40) * 0.9, h, 1.1, i * 3.7, 0.5, (hsh(i + 80) - 0.5) * 0.1), rockM(i % 2 ? 0x5a6072 : 0x4c5264), -8.4 + i * 1.2 + (hsh(i) - 0.5) * 0.5, 0, -d / 2 + 0.5, hsh(i + 60) * 3);
  }
  for (const side of [-1, 1]) [-5.0, -3.8, -2.5, -1.2, -0.1, 2.6, 3.9, 5.2].forEach((z, i) => {   // up the sides, leaving the ways in and out clear
    const k = i + (side > 0 ? 100 : 200);
    put(L, rockG(0.9 + hsh(k) * 0.4, 1.7 + hsh(k + 20) * 1.6, 1.3 + hsh(k + 40) * 0.5, k * 1.3, 0.5), rockM(0x525868), side * w / 2, 0, z, hsh(k + 60) * 3);
  });
  // A higher band of crags on the walls, fading up into the dark. They hang wide end up and narrow
  // to a drip at the bottom, so nothing floats with a flat underside.
  const crag = (w0, h, d0, seed, m, x, yTip, z, ry) =>
    put(L, rockG(w0, h, d0, seed, 0.2).rotateX(Math.PI).translate(0, h, 0), m, x, yTip, z, ry);
  for (let i = 0; i < 12; i++) {
    crag(1.5 + hsh(i + 420) * 1.2, 1.8 + hsh(i + 400) * 2.4, 0.9, i * 5.3, rockM(i % 2 ? 0x4c5264 : 0x444a5a),
      -8.2 + i * 1.5 + (hsh(i + 440) - 0.5) * 0.6, 2.6 + hsh(i + 460) * 2.4, -d / 2 + 0.35, hsh(i + 480) * 3);
  }
  for (const side of [-1, 1]) [-5.2, -3.4, -1.4, 2.8, 4.8].forEach((z, i) => {   // and up the sides
    const k = i + (side > 0 ? 500 : 600);
    crag(0.8 + hsh(k) * 0.4, 1.6 + hsh(k + 20) * 2.0, 1.2, k * 1.7, rockM(0x484e5e), side * w / 2, 2.8 + hsh(k + 40) * 2.2, z, hsh(k + 60) * 3);
  });

  // Stalactites hang down out of the dark from the unseen roof, thick at the top and drawn out to a
  // sharp point, like a drip that froze. Tips at 3.4 to 6.5, kept off the front so they don't hang in
  // the camera's face. Their tops fade out with the walls.
  const dripG = (r, len) => {
    const pts = [];
    for (let j = 0; j <= 6; j++) { const u = j / 6; pts.push(new THREE.Vector2(r * Math.pow(u, 1.8), -len * (1 - u))); }   // tip (0 wide) up to the roof
    return new THREE.LatheGeometry(pts, 6);
  };
  for (let i = 0; i < 40; i++) {
    const tip = 3.4 + hsh(i + 300) * 3.1, len = ROOF - tip, r = 0.3 + hsh(i + 360) * 0.6;
    put(L, dripG(r, len), rockM(i % 3 ? 0x565c70 : 0x60667a), -8.4 + hsh(i + 320) * 16.8, ROOF, -5.6 + hsh(i + 340) * 7.8, hsh(i) * 3);
  }
  // Here and there a stalactite has met the stalagmite under it, and made a column from floor to roof:
  // wide at the foot, pinched at the waist where the two joined, flaring up into the dark.
  // The ones out on the floor are solid. [x, z, how wide at the foot, where the waist is]
  const colG = (rb, waist) => {
    const prof = [[1, 0], [0.8, 0.25], [0.55, 0.8], [0.38, waist - 0.5], [0.3, waist], [0.4, waist + 0.6], [0.6, waist + 2.0], [0.95, 7], [1.3, ROOF]];
    return new THREE.LatheGeometry(prof.map(([k, y]) => new THREE.Vector2(rb * k, y)), 7);
  };
  [[-5.8, -5.2, 0.55, 2.6], [0.8, -5.3, 0.65, 3.0], [4.2, -5.2, 0.5, 2.4], [8.0, -2.4, 0.5, 2.8], [-8.1, 3.4, 0.55, 2.2]].forEach(([x, z, rb, waist], i) => {
    put(L, colG(rb, waist), rockM(i % 2 ? 0x5a6074 : 0x525868), x, 0, z, hsh(i + 700) * 3);
    if (z > -d / 2 + 1.6) solidCircle(L, x, z, rb * 0.85);
  });


  // ---- the stalagmites: clusters of plain ones, three hiding places, and five that ring (the bonus) ----
  const miteM = mat({ map: T.caveRock, color: 0x50586a }), miteM2 = mat({ map: T.caveRock, color: 0x5e6680 }), hideM = mat({ map: T.caveRock, color: 0x6a7690 });
  const mite = (x, z, h, r = 0.25, m = miteM) => put(L, new THREE.ConeGeometry(r, h, 5).translate(0, h / 2, 0), m, x, 0, z, hsh(x * 7 + z) * 6);
  // [x, z, how many, how tall]: a big cluster is solid in the middle, so nobody walks through it.
  [[-7.4, -0.8, 4, 1.3], [-4.8, -4.6, 3, 1.0], [-1.6, -4.9, 4, 1.2], [2.6, -4.7, 3, 1.1], [7.4, -4.5, 3, 1.4],
    [-6.4, 4.6, 4, 1.1], [1.4, 3.4, 4, 1.0], [5.2, 2.2, 3, 0.9], [7.6, 4.4, 4, 1.3], [-3.6, 0.6, 2, 0.8],
    [3.4, -0.4, 2, 0.7], [-0.2, 1.2, 1, 0.6]].forEach(([cx, cz, n, tall], c) => {
    for (let i = 0; i < n; i++) {
      const a = hsh(c * 11 + i) * 6.28, rr = i ? 0.25 + hsh(c * 13 + i) * 0.3 : 0;
      mite(cx + Math.cos(a) * rr, cz + Math.sin(a) * rr * 0.7, tall * (i ? 0.45 + hsh(c * 17 + i) * 0.5 : 1), i ? 0.18 + hsh(c + i) * 0.1 : 0.3, i % 2 ? miteM2 : miteM);
    }
    if (n > 2) solidCircle(L, cx, cz, 0.45);
  });
  scatter(L, 18, [-8.4, 8.4, -5.6, -4.9], (x, z) => mite(x, z, 0.4 + rnd() * 0.8, 0.22));   // little ones along the back

  // The boot, the hat and the doll, each tucked behind stalagmites in its own part of the cave.
  // at: where the thing lies. mites: the stalagmites in front of it [x, z, height, radius]. stand: where he looks from.
  // Each peeks out a little at the side, or over the top, so a sharp eye can spot it from the floor.
  const HIDE = {
    hat: { at: [-6.35, -3.85], stand: [-5.5, -3.3], see: ["", "Wedged behind the stalagmites, a pointed blue hat, stiff with damp."],
      mites: [[-7.2, -3.45, 1.5, 0.34], [-6.6, -3.4, 1.15, 0.3], [-6.9, -3.1, 0.6, 0.22], [-7.6, -4.1, 1.9, 0.38]] },
    doll: { at: [5.78, -4.0], stand: [4.8, -2.6], see: ["", "Between two stalagmites, a little doll with no face, propped up as if it were keeping watch."],
      mites: [[5.3, -4.0, 1.4, 0.3], [6.25, -3.95, 1.6, 0.32], [5.78, -3.6, 0.2, 0.2], [6.8, -4.4, 1.9, 0.36]] },
    boot: { at: [-1.72, 2.95], stand: [-0.9, 4.2], see: ["", "Behind a stalagmite, lying on its side, an old boot. The leather is cracked white with salt."],
      mites: [[-2.5, 3.35, 1.0, 0.3], [-1.98, 3.45, 0.8, 0.26], [-2.9, 2.7, 1.3, 0.3]] },
  };
  const thingM = {
    hat: () => new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.32, 6).translate(0, 0.16, 0), mat({ color: 0x4050b8, em: 0.4 })),
    doll: () => new THREE.Mesh(boxG(0.14, 0.3, 0.08), mat({ color: 0xd8c8b0, em: 0.35 })),
    boot: () => { const m = new THREE.Mesh(boxG(0.2, 0.25, 0.34), mat({ color: 0x6a4630, em: 0.2 })); m.rotation.z = Math.PI / 2; m.position.y = 0.1; return m; },
  };
  GROTTO_THINGS.forEach((k) => {
    const o = HIDE[k];
    o.mites.forEach(([x, z, h, r], i) => mite(x, z, h, r, i % 2 ? miteM2 : hideM));
    solidCircle(L, o.at[0], (o.at[1] + o.mites[0][1]) / 2, 0.55);
    const g = group(L, o.at[0], 0, o.at[1], 0, {
      thing: k,   // (for the tests and auto play: the name changes once it's spotted)
      get name() { return f["saw_" + k] ? ITEMS[k][1] : "Something behind the stalagmites"; },
      show: () => !f["got_" + k],
      stand: o.stand,
      say: () => [() => { f["saw_" + k] = true; save(); }, o.see,
        ...(f.metSouls ? take(k) : [["Dwarf", "Somebody's. Not mine to take."]])],
    });
    const m = thingM[k](); m.rotation.y = hsh(o.at[0]) * 2 - 1; g.add(m);
    put(L, boxG(1.5, 1.4, 1.5), mat({ color: 0, alpha: 0.001 }), 0, 0, 0.5, 0, null, g);   // the stalagmites in front count too
  });

  const NOTES = [392, 440, 523, 587, 659];
  const tapped = new Set();
  let dance = 0, tinyHit = 0;
  const tapNote = (k) => {
    try { ringGlass(NOTES[k]); } catch {}
    if (!back()) return [["", "Tink. The stalagmite rings, thin and clear, and the dark swallows the note."]];
    dance = 3; tapped.add(k);
    const lines = [["", "Tink. The stalagmite rings like a small bell. The little light bobs, and sways."]];
    if (tapped.size >= 3 && !f.grottoPlayed) lines.push(["", "Three different notes, and the little light dances in a ring, round and round, in time."],
      ["Dwarf", "A tune. I made a tune."], flag("grottoPlayed"));
    return lines;
  };
  [-3.6, -1.8, 0, 1.8, 3.6].forEach((x, k) => {   // in a row across the middle at the back, under the little light
    const h = 0.8 + ((k * 3) % 5) * 0.12, z = -3.2 + Math.abs(x) * 0.08;
    const g = group(L, x, 0, z, 0, {
      name: "Stalagmite", stand: [x, z + 1.0],
      say: () => back() ? [["", "A pillar of stone, grown a hair at a time. It rings if you tap it."]] : [["", "A stalagmite. It has taken a thousand years to grow, and it isn't done."]],
      use: { mallet: () => tapNote(k) },
    });
    put(L, new THREE.ConeGeometry(0.28, h, 6).translate(0, h / 2, 0), mat({ map: T.caveRock, color: 0x6a7a9a }), 0, 0, 0, 0, null, g);
    solidCircle(L, x, z, 0.3);
  });

  // ---- the three souls: faint lights that bob and wander ----
  const openers = [
    [["Lost soul", "I came in to get out of the rain. That was... how long ago?"],
      ["Lost soul", "I had something on my head. It kept the rain off. Blue, like the evening."]],
    [["Lost soul", "Don't stay. The grotto keeps whoever forgets why they came."], ["Dwarf", "I'm here for... I'm here for... the Eye. Yes. The Eye."],
      ["Lost soul", "I walked. Miles and miles. One foot was always colder than the other."]],
    [["Lost soul", "Do you have a light? Mine went out."],
      ["Lost soul", "I'm small. I think I was young. I had a friend who never said anything. Never needed a face."]],
  ];
  const remembers = [
    [["Lost soul", "My hat! I kept sheep in it. Up on the hill all night, in the rain. Sheep, yes. So many sheep."], ["Lost soul", "But what did they call me? I can't say."]],
    [["Lost soul", "My boot! I drove a cart. Salt, I think. Up and down the highway, years of it."], ["Lost soul", "My name is still out of reach. Close, though."]],
    [["Lost soul", "Oh. It's you. You never said a word. I told you everything."], ["Lost soul", "I remember her. I don't remember me."]],
  ];
  const named = [
    [["Lost soul", "Pell. Old Pell, the shepherd. Thank you, friend. I'll keep the dark for you."]],
    [["Lost soul", "Marrow. Marrow the carter. And both my feet are warm. Both of them!"]],
    [["Lost soul", "Ansa. Little Ansa. Now I can tell her my name. She'll listen. She always did."]],
  ];
  const wrongGive = [
    [["Lost soul", "That isn't mine. I think. Is it?"]],
    [["Lost soul", "No. No, I'd have remembered. Wouldn't I?"]],
    [["Lost soul", "It's nice. But it isn't mine. Please take it back."]],
  ];
  const heldLines = [
    [["Lost soul", "I remember the hat. I kept sheep in it. Now I need my name."]],
    [["Lost soul", "Boot, cart, miles. The name is still out of reach."]],
    [["Lost soul", "She's here. I can feel her. Who am I, though?"]],
  ];
  const doneLines = [
    [["Lost soul", "Go on. Old Pell will hold the light for you."]],
    [["Lost soul", "Go on through. Marrow knows this road."]],
    [["Lost soul", "Go on. Little Ansa isn't afraid of the dark now."]],
  ];

  const souls = GROTTO_SOULS.map((s, i) => {
    const o = {
      s, px: f.soulsFreed ? s.fin[0] : s.home[0], pz: f.soulsFreed ? s.fin[1] : s.home[1], warmth: soulFlag(s, "named") ? 1 : 0,
    };
    const hot = {
      get name() { return soulFlag(s, "named") ? s.name : "Lost soul"; },
      show: () => !back(),
      get stand() { return [Math.max(-7.8, Math.min(7.8, o.px)), Math.max(-3.4, Math.min(o.pz + 1.2, 4.5))]; },
      say: () => {
        if (soulFlag(s, "named")) return f.soulsFreed ? doneLines[i] : named[i];
        if (soulFlag(s, "thing")) return heldLines[i];
        return [...openers[i], flag("metSouls")];
      },
      use: {
        mallet: () => [["Lost soul", "Please don't. I'm already hardly here."]],
        husk: () => [["Lost soul", "What is that? A beetle? I don't remember beetles."]],
        springWater: () => dribble(i),
        ...Object.fromEntries(GROTTO_THINGS.map((k) => [k, () => give(i, k)])),
      },
    };
    o.g = group(L, o.px, 1.3, o.pz, 0, hot);
    o.bodyM = put(L, new THREE.SphereGeometry(0.22, 6, 5), mat({ color: 0xd0e0ff, em: 1, alpha: 0.75 }), 0, 0, 0, 0, null, o.g);
    o.coneM = put(L, new THREE.ConeGeometry(0.2, 0.6, 6).rotateX(Math.PI), mat({ color: 0xa0b8ff, em: 0.8, alpha: 0.35 }), 0, -0.4, 0, 0, null, o.g);
    put(L, boxG(0.8, 1.0, 0.8), mat({ color: 0, alpha: 0.001 }), 0, -0.6, 0, 0, null, o.g);   // easier to click
    // The thing it holds once it has it: a hat on the light, a boot under it, a doll hugged to it.
    const prop = { hat: [new THREE.ConeGeometry(0.26, 0.5, 6).translate(0, 0.25, 0), mat({ color: 0x4a5ac0, em: 0.5 }), 0, 0.14, 0],
      boot: [boxG(0.26, 0.28, 0.4), mat({ color: 0x8a6a40, em: 0.4 }), 0, -0.8, 0.04],
      doll: [boxG(0.2, 0.4, 0.1), mat({ color: 0xe8dcc0, em: 0.5 }), 0, -0.3, 0.26] }[s.item];
    o.prop = put(L, prop[0], prop[1], prop[2], prop[3], prop[4], 0, null, o.g);
    if (s.item === "boot") o.prop.rotation.y = 0.5;
    return o;
  });
  L.souls = souls.map((o) => o.g);

  function give(i, item) {
    const s = GROTTO_SOULS[i];
    if (soulFlag(s, "named")) return [["Lost soul", "Thank you, but I've what I need. Give it to someone who hasn't."]];
    if (item === s.item) return [["", "The light takes it, gently, and a faint shape gathers round it."],
      () => { remove(item); f["thing_" + s.id] = true; save(); },
      ...remembers[i]];
    return [...wrongGive[i], ["", "The light sighs. The thing stays with the dwarf."],
      () => { f.forgot = (f.forgot || 0) + 1; save(); renderHud(); },
      ...(f.forgot === 2 ? [["Sir Wendeline", "Careful, friend. I had a name just now. It begins with a W."]] : [])];
  }

  function dribble(i) {
    const s = GROTTO_SOULS[i];
    if (soulFlag(s, "named")) return [["Lost soul", "A drop was plenty. I won't forget again."]];
    if (!soulFlag(s, "thing")) return [["", "The water runs straight through. There is nothing for it to hold on to."]];
    const last = GROTTO_SOULS.every((x) => soulFlag(x, "named") || x === s);
    return [["", "The dwarf tips a few drops of Akalea's water onto the light. It drinks them in, and holds."],
      () => { f["named_" + s.id] = true; save(); },
      ...named[i],
      ...(last ? freed() : [])];
  }

  let gatherT = 0;
  function freed() {
    return [
      () => { f.soulsFreed = true; f.forgot = 0; gatherT = 4; save(); applyLight(L); renderExits(); renderHud(); },
      ["", "All three lights glow warm and gold, and stop wandering. They drift together in the middle of the grotto."],
      ["", "Then they float to the far side, and the dark there is dark no longer. A way on, lit gold."],
      ["Lost soul", "Thank you, little traveller. We'd have gone round here forever."],
      ["Lost soul", "You never told us yours. Good. Keep it."],
      ["Sir Wendeline", "Sir Wendeline! I have it back, friend. All of it."],
      ["Orrin", "Hm. Well done. I didn't forget a thing, of course."]];
  }

  // ---- the company ----
  company(L, {
    w: [-6.4, 2.8], o: [-5.0, 1.0],
    wSay: () => wendelineForgets([["Sir Wendeline", "Hold on to your names, friend. I'm holding mine. Sir Wendeline. See?"]]),
    oSay: grottoHint,
    wUse: { springWater: () => [["Sir Wendeline", "Keep it for the lights, friend. I'll hold on to my own name. Somehow."]] },
    oUse: { springWater: () => [["Orrin", "No, thank you. I've never forgotten a thing in my life. And it's been a long life."]] },
  });
  const selfTick = dwarfSelfHot(L);

  // ---- the little light that stays, when he comes back ----
  const TINY = [0.0, 1.0, -2.3];
  const tiny = group(L, TINY[0], TINY[1], TINY[2], 0, {
    name: "Little light", show: back, stand: [0.4, -1.2],
    say: () => f.grottoPlayed ? [["", "The little light hums the last note back, very quietly."], ["Dwarf", "Good ear."]]
      : [["", "A tiny light, no bigger than a thumbnail, hangs over the stalagmites. It stayed behind."],
        ["Dwarf", "You like it here?"], ["", "It bobs. Yes."], ["Dwarf", "Dwarves like rock too. Tap, tap."]],
    use: { mallet: () => [["Dwarf", "Not you. The stalagmites. I wouldn't tap a friend."]] },
  });
  const tinyM = put(L, new THREE.SphereGeometry(0.07, 6, 5), mat({ color: 0xffe8a0, em: 1, alpha: 0.9 }), 0, 0, 0, 0, null, tiny);
  put(L, boxG(0.5, 0.6, 0.5), mat({ color: 0, alpha: 0.001 }), 0, -0.3, 0, 0, null, tiny);

  // ---- the song: souls bob and pulse, and glow brighter on the hits ----
  let pulse = 0;
  const SOUL_PT = 3;
  L.onBeat = (i) => { if (i % 2 === 0) pulse = Math.max(pulse, 0.45); };
  L.onHit = () => { pulse = 1; tinyHit = 1; };
  L.update = (t, dt) => {
    selfTick();
    const en = SONG.energy || 0;
    pulse = Math.max(0, pulse - dt * 2.2); tinyHit = Math.max(0, tinyHit - dt * 2);
    gatherT = Math.max(0, gatherT - dt);
    souls.forEach((o, i) => {
      const s = o.s, isNamed = soulFlag(s, "named"), free = !!f.soulsFreed;
      const [tx, tz] = free ? (gatherT > 0 ? GATHER[i] : s.fin) : s.home;
      const wander = isNamed ? 0 : 1, p = i * 2.1;
      const gx = tx + Math.sin(t * 0.25 + p) * 1.6 * wander, gz = tz + Math.cos(t * 0.19 + p) * 0.8 * wander;   // over a wide stretch of the cave
      const k = Math.min(1, dt * (free ? 1.1 : 2));
      o.px += (gx - o.px) * k; o.pz += (gz - o.pz) * k;
      o.g.position.set(o.px, 1.3 + Math.sin(t * 1.3 + p) * (0.12 + 0.06 * en), o.pz);
      o.warmth += ((isNamed ? 1 : 0) - o.warmth) * Math.min(1, dt * 1.5);
      o.bodyM.material.uniforms.uColor.value.copy(cold).lerp(warm, o.warmth);
      o.coneM.material.uniforms.uColor.value.copy(coldCone).lerp(warmCone, o.warmth);
      o.bodyM.material.uniforms.uAlpha.value = Math.min(1, 0.7 + pulse * 0.3 + o.warmth * 0.2);
      o.coneM.material.uniforms.uAlpha.value = 0.35 + pulse * 0.25 + o.warmth * 0.15;
      o.g.scale.setScalar(1 + pulse * 0.18);
      o.prop.visible = soulFlag(s, "thing");
      // Each soul carries its own light (lights 3 to 5; the room's lamps are 0 to 2), so it lights up
      // the floor, the rock and the company as it drifts past, cold at first and gold once named.
      const li = SOUL_PT + i, on = back() ? 0 : 1;
      G.uPt.value[li].set(o.px, o.g.position.y - 0.15, o.pz);
      G.uPtCol.value[li].copy(coldCone).lerp(warmCone, o.warmth).multiplyScalar((0.85 + pulse * 0.4 + o.warmth * 0.3) * on);
      G.uPtR.value[li] = 3.6 + o.warmth * 1.0 + pulse * 0.6;
    });
    // The little light bobs; tapped notes make it dance in a ring.
    dance = Math.max(0, dance - dt);
    const d = Math.min(1, dance);
    tiny.position.set(TINY[0] + Math.cos(t * 4) * 0.4 * d, TINY[1] + Math.sin(t * 1.5) * 0.08 + Math.abs(Math.sin(t * 6)) * 0.15 * d, TINY[2] + Math.sin(t * 4) * 0.25 * d);
    tinyM.material.uniforms.uAlpha.value = Math.min(1, 0.7 + tinyHit * 0.3 + d * 0.3);
    tiny.scale.setScalar(1 + d * 0.3 + tinyHit * 0.2);
    // The little light lights the stalagmites under it (light 6), brighter when it dances.
    G.uPt.value[SOUL_PT + 3].copy(tiny.position);
    G.uPtCol.value[SOUL_PT + 3].set(0xffd890).multiplyScalar(back() ? 0.5 + d * 0.5 + tinyHit * 0.3 : 0);
    G.uPtR.value[SOUL_PT + 3] = 2.2 + d * 0.8;
  };
});

sceneGoal("grottoMouth", () => {
  const f = S.flags;
  if (f.soulsFreed || !f.in_grotto) return f.soulsFreed ? "Go through the grotto." : "Go into the grotto.";
  if (f.metSouls && GROTTO_THINGS.some((k) => !f["got_" + k])) return "Find what was left behind in the grotto.";
  return "Go through the grotto.";
});
sceneGoal("grotto", () => {
  const f = S.flags;
  if (f.back_grotto) return "Play the stalagmites for the little light.";
  if (f.soulsFreed) return "Go on through the grotto.";
  if (f.metSouls && !GROTTO_THINGS.some(has) && GROTTO_THINGS.some((k) => !f["got_" + k])) return forgetful("Find what the lost souls lost. Look behind the stalagmites.");
  return forgetful(!f.metSouls ? "Get through the grotto without losing yourself." : "Give the lost souls back what they lost.");
});
solvedRoom("grotto", () => !!S.flags.soulsFreed,
  [["", "The grotto is quiet now. Soft light lies along the walls, and the sighing has stopped."],
    ["", "One tiny light hangs over the stalagmites, all on its own."],
    ["Dwarf", "One of them stayed."]],
  [["Dwarf", "Quiet. Nice. I could get used to a hill."]]);

const GROTTO_BASE = ["mallet", "husk", "springWater"];
const GROTTO_ALL = { in_grotto: 1, metSouls: 1, got_boot: 1, got_hat: 1, got_doll: 1 };
const GROTTO_FREE = { ...GROTTO_ALL, thing_pell: 1, named_pell: 1, thing_marrow: 1, named_marrow: 1, thing_ansa: 1, named_ansa: 1, soulsFreed: 1 };
checkpoint("Ch XIV: met the souls, nothing found yet", "grotto", { in_grotto: 1, metSouls: 1 }, GROTTO_BASE);
checkpoint("Ch XIV: holding the boot, hat and doll", "grotto", GROTTO_ALL, [...GROTTO_BASE, "boot", "hat", "doll"]);
checkpoint("Ch XIV: one soul named", "grotto", { ...GROTTO_ALL, thing_pell: 1, named_pell: 1 }, [...GROTTO_BASE, "boot", "doll"]);
checkpoint("Ch XIV: the souls are free", "grotto", GROTTO_FREE, GROTTO_BASE);
checkpoint("Ch XIV: back in the grotto", "grotto", { ...GROTTO_FREE, back_grotto: 1 }, GROTTO_BASE);
