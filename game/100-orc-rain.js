// 100-orc-rain.js: Chapter IX, Will the Orcs Attack in the Rain?
// The castle walls at night, in the rain. A stealth section, a bit like Metal Gear Solid.
// The orcs here are our own: broad, mean bog orcs who carry torches and hate rain because it puts them out.
// The tower stair (and the balefire, Chapter X) is at the far end of the wall-walk.
//
// How it plays:
//   1. Three orcs. Two patrol back and forth. The big one stands by the tower door and turns his head
//      every four beats of the song. Each torch throws a wedge of light on the stone. Anyone in a
//      wedge (the dwarf, or Nevira) is seen and marched back to the start. No game over.
//   2. The rain follows the song. At each swell (the song map's rises) a gust sweeps the walls and the
//      torches sputter: the wedges shrink, and that is the time to dash. In the quiet middle of the
//      song the rain eases and the torches burn big and bright.
//   3. Hiding: the dark patches on the floor (behind the crates, under the tarp, in the arrow-slit
//      alcove, in the tower doorway). Standing in one makes the dwarf (and Nevira) unseen. He darkens and crouches.
//   4. The wicker basket (item "basket"): put it on the dwarf and he is a basket. Orcs ignore a basket
//      that stands still. A moving basket gets a "?"; if it moves again while the orc stares, "!".
//   5. At the far door Nevira unlocks the tower stair with her key. Sir Wendeline and Orrin are still
//      back at the storeroom door, and clank. Nevira's hairpin is a dagger: she cuts the rope on the
//      tarp full of rain that hangs over the big brazier, the whole wall goes dark, and the others
//      cross in the dark. Then everyone goes up (Chapter X).
//   6. Coming back: the rain has stopped and the orcs are asleep under the tarp. Put the basket on the
//      big one's head.
// The patrols and the head-turning read the song's clock (the song itself while it plays, a stand-in
// clock when it doesn't), so the room works with the music off too.

Object.assign(ITEMS, { basket: ["🧺", "Wicker basket"] });

// ---------- sprites ----------
function orcSprites() {
  if (SPR.orc) return;
  const body = [
    "....kkkkkk....",
    "...khhhhhhk...",
    "..kkhhhhhhkk..",
    "..kggggggggk..",
    "..gyggggggyg..",
    "..ggwggggwgg..",
    "...gggkkggg...",
    ".aaaaaaaaaaaa.",
    "aaaaaaaaaaaaaa",
    "gaaaaaaaaaaaag",
    "g.aaaaaaaaaa.g",
    "..bbbbbbbbbb..",
    "..bbbb..bbbb..",
    "..kkkk..kkkk..",
  ];
  pixelSprite("orc", body, { k: "#161618", h: "#5a5a64", g: "#5a8a3a", y: "#ffd040", w: "#f0e8c8", a: "#5a4630", b: "#3a2e20" });
  const big = ["k..........k..", ".kk.kkkkkk.kk.", ...body.slice(2)];
  pixelSprite("bigOrc", big, { k: "#161618", h: "#8a2a22", g: "#6e7e3a", y: "#ff9030", w: "#f0e8c8", a: "#3c3c46", b: "#2a2a30" });
  const sleep = [
    "...kkkk.........",
    "..khhhhk.aaaaa..",
    ".kkhhhhkaaaaaaa.",
    ".gggggggaaaaaaag",
    ".gygggwgaaaaaaag",
    ".ggkkgggbbbbbbbb",
    "..gggg..bbkk.bkk",
  ];
  pixelSprite("orcSleep", sleep, { k: "#161618", h: "#5a5a64", g: "#5a8a3a", y: "#ffd040", w: "#f0e8c8", a: "#5a4630", b: "#3a2e20" });
  pixelSprite("bigOrcSleep", sleep, { k: "#161618", h: "#8a2a22", g: "#6e7e3a", y: "#ff9030", w: "#f0e8c8", a: "#3c3c46", b: "#2a2a30" });
  // The dwarf under the wicker basket: just two boots.
  const rows = [];
  for (let r = 0; r < 13; r++) {
    const wd = Math.min(14, 2 * Math.round(2 + 5.5 * Math.sqrt(r / 12)));
    const pad = (14 - wd) / 2;
    let s = ".".repeat(pad);
    for (let c = 0; c < wd; c++) s += (c === 0 || c === wd - 1) ? "e" : (r + c) % 2 ? "w" : "W";
    rows.push(s + ".".repeat(pad));
  }
  rows.push("...kkk..kkk...", "...kkk..kkk...");
  pixelSprite("dwarfBasket", rows, { w: "#c89a52", W: "#a47a3a", e: "#6a4a22", k: "#1a1410" });
}
// The "!" and "?" that pop up over an orc's head.
function glyphTex(kind) {
  const rows = kind === "!"
    ? ["..c..", "..c..", "..c..", "..c..", "..c..", ".....", "..c.."]
    : [".ccc.", "c...c", "....c", "...c.", "..c..", ".....", "..c.."];
  const col = kind === "!" ? "#ff2a1a" : "#ffd23a";
  return C(9, 11, (x) => {
    x.fillStyle = "#101010";
    rows.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === "c") x.fillRect(i + 1, j + 2, 2, 2); }));   // a dark shadow
    bits(x, rows, 2, 1, { c: col });
  }, false);
}

// ---------- sound: a few little stingers (Web Audio, like the glass columns) ----------
let orcAC = null;
function orcBlips(notes, type, dur, gap, vol) {
  try {
    orcAC = orcAC || new AudioContext();
    const v = vol * (typeof voiceLevel === "function" ? voiceLevel() : 0.8);
    notes.forEach((f, i) => {
      const t = orcAC.currentTime + i * gap, o = orcAC.createOscillator(), g = orcAC.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(orcAC.destination); o.start(t); o.stop(t + dur + 0.05);
    });
  } catch {}
}
const alarmSting = () => orcBlips([988, 740, 988, 740], "square", 0.1, 0.11, 0.09);
const puzzledBlip = () => orcBlips([330, 440, 392], "triangle", 0.14, 0.13, 0.12);
const armourClank = () => orcBlips([1400, 900, 2100], "square", 0.05, 0.035, 0.05);

// ---------- Orrin ----------
function wallHint() {
  const f = S.flags;
  if (f.back_rainCamp) return [["Orrin", "Peaceful, isn't it? Everything quiet. Everything asleep."]];
  if (f.crossed) return [["Orrin", "Up we go, then. Mind the steps, Wendeline."]];
  if (f.unlocked) return [["Orrin", "Dark would be best for us. Quite dark. I don't suppose a brazier could just go out."]];
  return [["Orrin", "Take all the time you like, dwarf. Nobody's in a hurry. Nobody at all."],
    ["Orrin", "The orcs hate the rain, you know. I do wonder what they'd do if it stopped."]];
}

// ---------- the walls ----------
chapterRoom("rainCamp", {
  ch: 9, name: "The Castle Walls", outdoor: true, w: 16, d: 6,
  floor: "grass", floorColor: 0x0c1410,
  light: { amb: 0x4a5468, dir: [0.3, -1, -0.5], dirCol: 0x384260, pts: [[[2.2, 1.5, -1.4], 0xff8a30, 6], [[-1, 1, 0], 0xff9040, 3.6], [[3, 1, 0], 0xff9040, 3.6]] },
  fog: [0x0c1018, 6, 20],
  goal: "Sneak along the castle walls to the tower stair at the far end.",
  onEnter: [
    ["", "The castle walls, at night. Rain drums on the stones, and torchlight crawls along the wall-walk."],
    ["Dwarf", "Orcs. Bog orcs, broad as a door and twice as mean. And every one of them carrying a torch."],
    ["Nevira", "The tower stair is at the far end of the walls. I have the key. Getting there is the trouble."],
    ["Sir Wendeline", "Then we fight our way along. Together."],
    ["Nevira", "There are dozens of them, Sir Wendeline. And one of you."],
    ["Orrin", "Too much armour for sneaking, I think. I'll happily wait here. Take as long as you like."],
    ["Sir Wendeline", "Too much armour. It's true. I do clank a bit."],
    ["Dwarf", "Then Nevira and I will go quietly."],
    ["Nevira", "Watch where the torchlight falls. It lies on the stone in a wedge. Keep out of it."],
    ["Nevira", "And stand in the dark places, behind the crates, or under the tarp. Then they can't see you."],
  ],
}, (L, R, w, d) => {
  const f = S.flags;
  orcSprites();
  const V2 = (x, z) => new THREE.Vector2(x, z);
  const START = [-5.9, 1.5], DOOR_STAND = [7.1, 0.5], BACK_STAND = [-7.1, 0.4];
  const BIG = [2.2, -1.5];   // the big brazier
  const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const orcAsleep = () => !!f.back_rainCamp;
  let basketOn = false;

  // The big floor chapterRoom laid is the forest far below; the wall-walk is a slab standing in it.
  L.scene.children[0].position.y = -4;
  L.walk = [-7.3, 7.3, -2.1, 2.3];
  // A new game (or a debug jump) lands at the start of the walls; once the door is unlocked, at the tower end.
  Object.defineProperty(L, "start", { configurable: true, get: () => (f.unlocked ? [7.0, 0.7] : START.slice()) });
  L.cams.length = 0;

  // ---- the stonework ----
  const stoneM = mat({ map: T.stone, color: 0x6a6c78, rep: [8, 3] }), darkM = mat({ color: 0x050608 });
  put(L, boxG(17, 4, 5.6), stoneM, 0, -4, 0.2);                                                   // the slab
  put(L, boxG(17, 0.4, 0.3), mat({ map: T.stone, color: 0x585a66, rep: [8, 1] }), 0, 0, 3.0);   // a low curb at the front edge
  for (let x = -8; x <= 8; x += 2) put(L, boxG(0.16, 0.8, 0.16), mat({ map: T.wood, color: 0x6a5a48 }), x, 0, 3.0);
  // The parapet along the back, with merlons on top and a niche (the alcove) at x 4.2..5.0.
  const parM = mat({ map: T.stone, color: 0x70727e, rep: [3, 1] });
  put(L, boxG(11.8, 1.5, 0.5), parM, -8.1 + 11.8 / 2, 0, -2.35);
  put(L, boxG(0.5, 1.5, 0.5), parM, 3.95, 0, -2.35);
  put(L, boxG(0.5, 1.5, 0.5), parM, 5.25, 0, -2.35);
  put(L, boxG(2.6, 1.5, 0.5), parM, 5.5 + 1.3, 0, -2.35);
  put(L, boxG(0.8, 0.5, 0.5), parM, 4.6, 1.0, -2.35);
  put(L, planeG(0.8, 1.0), darkM, 4.6, 0, -2.58);
  for (let x = -7.6; x <= 8; x += 1.4) if (x < 3.6 || x > 5.6) put(L, boxG(0.8, 0.55, 0.5), parM, x, 1.5, -2.35);
  [-6.4, -3.0, 0.9, 7.1, 4.6].forEach((x) => put(L, boxG(0.14, 0.55, 0.02), darkM, x, x === 4.6 ? 1.1 : 0.7, -2.09));   // arrow slits
  // The two tower ends, with their doors.
  const towerM = mat({ map: T.stone, color: 0x5a5c68, rep: [2, 3] });
  put(L, boxG(2.4, 7.6, 5.6), towerM, -9.2, -4, 0.2);
  put(L, boxG(2.4, 7.6, 5.6), towerM, 9.2, -4, 0.2);
  const doorMat = doorTex("#16120e", "#3e3226");
  onWall(L, "left", R, doorMat, 1.1, 2.0, 0.4, 0, { name: "Door to the storeroom", go: "princessRoom", stand: BACK_STAND.slice() });
  onWall(L, "right", R, doorMat, 1.1, 2.0, 0.4, 0, {
    name: "Tower stair door", show: () => !f.crossed, stand: DOOR_STAND.slice(),
    run: () => { say(doorLines()); },
  });
  onWall(L, "right", R, doorMat, 1.1, 2.0, 0.4, 0, { name: "Door to the tower stair", go: "belltower", show: () => !!f.crossed, stand: DOOR_STAND.slice() });
  L.entries.princessRoom = START.slice();
  L.entries.belltower = [7.0, 1.3];

  // ---- the forest far below: dark trees and the orcs' torches creeping through them ----
  const treeM = mat({ color: 0x0a140e, fog: 0.9 });
  for (let i = 0; i < 46; i++) {
    const x = -16 + rnd() * 32, z = -7 - rnd() * 13, h = 5 + rnd() * 4;
    put(L, new THREE.ConeGeometry(1.1 + rnd() * 0.6, h, 5).translate(0, h / 2, 0), treeM, x, -4, z);
  }
  const far = [];
  for (let i = 0; i < 16; i++) far.push(put(L, boxG(0.12, 0.14, 0.12), mat({ color: 0xff8a30, em: 1, fog: 0.4 }), (rnd() - 0.5) * 24, -3.2 + rnd() * 0.5, -7 - rnd() * 9));

  // ---- the things on the wall: crates, barrels, a cart, braziers ----
  const crateM = mat({ map: T.crate, color: 0x8a7a66 });
  const crate = (x, z, s = 0.9, ry = 0, y = 0) => { put(L, boxG(s, s * 0.9, s), crateM, x, y, z, ry); if (!y) solid(L, x, z, s * 1.05, s * 1.05); };
  const barrelM = mat({ map: T.wood, color: 0x7a6650, rep: [2, 1] }), hoopM = mat({ color: 0x1c1a18 });
  const barrel = (x, z, h = 0.9, r = 0.34) => {
    put(L, new THREE.CylinderGeometry(r, r * 0.85, h, 8).translate(0, h / 2, 0), barrelM, x, 0, z);
    [0.22, 0.68].forEach((k) => put(L, new THREE.CylinderGeometry(r * 1.03, r * 0.98, 0.05, 8).translate(0, h * k, 0), hoopM, x, 0, z));
    solidCircle(L, x, z, r * 1.05);
  };
  // Crates at the back with a pocket between them (hiding place 1).
  crate(-5.15, -1.65); crate(-3.65, -1.65); crate(-5.15, -1.65, 0.7, 0.3, 0.8);
  // Barrels by the start, a lone crate and barrels further on, a cart.
  barrel(-6.55, 2.0); barrel(-6.1, 2.25, 0.8, 0.3);
  barrel(1.0, -1.7); crate(5.95, -1.7, 0.8); barrel(-1.95, -1.75, 1.1, 0.4);
  const cart = group(L, -2.3, 0, 2.0, 0.08);
  put(L, boxG(1.5, 0.45, 0.8), mat({ map: T.wood, color: 0x6a5a48, rep: [2, 1] }), 0, 0.35, 0, 0, null, cart);
  [-0.55, 0.55].forEach((x) => { const wh = put(L, new THREE.CylinderGeometry(0.33, 0.33, 0.07, 8), mat({ color: 0x2a2018 }), x, 0.33, 0.45, 0, null, cart); wh.rotation.x = Math.PI / 2; });
  put(L, boxG(0.9, 0.25, 0.5), mat({ map: T.crate, color: 0x6a5a48 }), 0.1, 0.8, 0, 0.4, null, cart);
  solid(L, -2.3, 2.0, 1.6, 0.9);

  // Flames: each one flickers, and sputters in a gust.
  const flames = [];
  const flameM = () => mat({ color: 0xffa040, em: 1, fog: 0.5 });
  const brazier = (x, z, big) => {
    const g = group(L, x, 0, z);
    const r = big ? 0.48 : 0.28, h = big ? 0.8 : 0.6;
    [-1, 1].forEach((sx) => [-1, 1].forEach((sz) => { const leg = put(L, boxG(0.06, h, 0.06), mat({ color: 0x1c1a1e }), sx * r * 0.7, 0, sz * r * 0.7, 0, null, g); leg.rotation.z = -sx * 0.15; }));
    put(L, new THREE.CylinderGeometry(r, r * 0.6, 0.3, 8).translate(0, 0.15, 0), mat({ color: 0x26242a }), 0, h, 0, 0, null, g);
    const fl = put(L, new THREE.ConeGeometry(r * 0.75, big ? 1.0 : 0.42, 6).translate(0, big ? 0.5 : 0.21, 0), flameM(), 0, h + 0.28, 0, 0, null, g);
    const glow = put(L, new THREE.CircleGeometry(big ? 3.0 : 1.1, 16).rotateX(-Math.PI / 2), mat({ color: 0xff8a30, em: 1, alpha: big ? 0.14 : 0.07 }), x, 0.025, z);
    flames.push({ m: fl, glow, big, base: big ? 0.14 : 0.07 });
    solidCircle(L, x, z, r * 1.1);
  };
  brazier(-6.2, -1.7, false); brazier(7.0, -1.75, false); brazier(-0.4, 2.6, false);
  brazier(BIG[0], BIG[1], true);

  // ---- the tarp that hides you (hiding place 2) ----
  const TARP = [0.1, -1.2];
  const canvasM = mat({ map: T.plaster, color: 0x4c5438, side: THREE.DoubleSide });
  const hideCanvasM = mat({ map: T.plaster, color: 0x4c5438, side: THREE.DoubleSide, alpha: 0.6 });   // see-through, so you can see him under it
  put(L, boxG(2.3, 0.05, 1.7), hideCanvasM, TARP[0], 1.28, -1.3).rotation.x = 0.5;
  const poleM = mat({ map: T.wood, color: 0x5a4a38 });
  [-1.15, 1.15].forEach((dx) => put(L, boxG(0.07, 1.05, 0.07), poleM, TARP[0] + dx, 0, -0.55));
  [-1.15, 1.15].forEach((dx) => put(L, boxG(0.07, 1.4, 0.07), poleM, TARP[0] + dx, 0, -2.0));

  // ---- the rain-catcher tarp over the big brazier, roped down at the post ----
  const catcher = group(L, BIG[0], 2.65, BIG[1] + 0.1, 0);
  put(L, boxG(2.4, 0.05, 1.8), canvasM, 0, 0, 0, 0, null, catcher);
  const pool = put(L, new THREE.SphereGeometry(0.8, 8, 4).scale(1, 0.25, 0.75), mat({ color: 0x4a6a9a, em: 0.2 }), 0, 0.03, 0, 0, null, catcher);
  const POST = [3.55, -1.95];
  put(L, boxG(0.12, 0.7, 0.12), poleM, POST[0], 0, POST[1]);
  put(L, boxG(0.12, 2.6, 0.12), poleM, BIG[0] + 1.2, 0, BIG[1] - 0.8);
  const rope = line(L, lineG([new THREE.Vector3(BIG[0] + 1.2, 2.55, BIG[1] - 0.8), new THREE.Vector3(POST[0], 0.65, POST[1])]), 0xb09a68);
  const ropeHot = put(L, boxG(0.5, 2.0, 0.5), mat({ color: 0, alpha: 0.001 }), 3.5, 0.2, -1.9, 0, {
    name: "Rope", stand: [3.35, -1.3], show: () => !doused, say: () => ropeLines(),
  });
  // The flood, and the steam, after the cut.
  const flood = put(L, floorG(1, 3.6), mat({ color: 0x4a6a9a, em: 0.3, alpha: 0.3 }), BIG[0], 0.03, 0.2);
  flood.scale.x = 0.001;
  const steam = Array.from({ length: 8 }, () => put(L, boxG(0.3, 0.3, 0.3), mat({ color: 0xc8ccd4, em: 0.5, alpha: 0.4 }), BIG[0], 0, BIG[1]));
  steam.forEach((s) => (s.visible = false));

  // ---- puddles, with rain rings ----
  const rings = [];
  [[-5.0, 0.5], [-1.1, 1.3], [1.4, 1.0], [4.0, 0.2], [6.2, 1.8], [-3.3, -0.4]].forEach(([x, z], i) => {
    put(L, new THREE.CircleGeometry(0.5 + (i % 3) * 0.12, 12).rotateX(-Math.PI / 2), mat({ color: 0x405a80, em: 0.35, alpha: 0.5 }), x, 0.02, z);
    const ring = put(L, new THREE.RingGeometry(0.85, 1, 12).rotateX(-Math.PI / 2), mat({ color: 0xa0c0e0, em: 1, alpha: 0.5 }), x, 0.03, z);
    rings.push({ ring, p: i * 0.37, sz: 0.3 + (i % 3) * 0.08 });
  });

  // ---- hiding places: a dark patch on the floor ----
  const HIDE = [
    { x: -4.4, z: -1.3, r: 1.05, name: "behind the crates" },
    { x: TARP[0], z: -1.25, r: 1.2, name: "under the tarp" },
    { x: 4.6, z: -1.7, r: 0.95, name: "in the arrow-slit alcove" },
    { x: 7.05, z: 0.55, r: 0.65, name: "in the tower doorway" },   // so the last dash has somewhere safe to end, and the door talk doesn't leave him in the big orc's light
  ];
  HIDE.forEach((hz) => put(L, new THREE.CircleGeometry(hz.r, 14).rotateX(-Math.PI / 2), mat({ color: 0x000000, alpha: 0.45 }), hz.x, 0.035, hz.z));
  const inHide = (x, z) => HIDE.some((hz) => Math.hypot(x - hz.x, z - hz.z) < hz.r);

  // ---- the player, the basket, Nevira, the others ----
  let doused = !!f.crossed;
  const player = L.player = addChar(L, PLAYER, START[0], START[1], 1.3, {
    name: "Dwarf", get stand() { return [L.player.pos.x, L.player.pos.y]; },
    say: () => basketOn ? [{ choices: [["Take the basket off", () => { basketOn_(false); return [["", "The dwarf lifts the basket off and sets it by his feet. Nevira scrambles out, flushed."]]; }], ["Stay a basket", () => [["Dwarf", "Basket is staying."]]]] }]
      : [["Dwarf", "Quiet feet. Quiet beard."]],
    use: { basket: () => basketOn ? [["Dwarf", "One basket is plenty."]] : basketLines() },
  });
  const hadAngles = !!player.angles;
  const nev = neviraFollows(L, -6.6, 0.4, () => nevHint());
  nev.body.userData.hot.stand = [-6.3, 1.1];
  nev.show = () => !basketOn;
  nev.body.userData.hot.show = () => !basketOn;
  T.wicker = T.wicker || C(16, 16, (x) => {
    x.fillStyle = "#b88a4a"; x.fillRect(0, 0, 16, 16);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) if ((i + j) % 4 < 2) { x.fillStyle = (i + (j >> 1)) % 2 ? "#9a6e34" : "#cfa05c"; x.fillRect(i, j, 1, 1); }
  });
  const basket = group(L, -4.85, 0, 1.95, 0.4, {
    name: "Wicker basket", stand: [-4.85, 1.45], show: () => !f.got_basket,
    say: () => [["", "A huge wicker basket, upside down on the stones. Big enough to hide a dwarf. Someone was going to carry turnips in it."],
      ["Dwarf", "Hm. It's got a certain something."], ...take("basket"),
      ["Nevira", "Are you going to wear it?"], ["Dwarf", "I'm thinking about it."]],
  });
  put(L, new THREE.SphereGeometry(0.62, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.95, 1), mat({ map: T.wicker, rep: [3, 1.5] }), 0, 0, 0, 0, null, basket);
  const { knight, wizard } = company(L, {
    w: [-6.9, -0.8], o: [-6.9, 1.5],
    wSay: () => f.crossed ? [["Sir Wendeline", "Not one of them saw us. I was magnificent."]]
      : [["Sir Wendeline", "Too much armour. I'll stay. Don't think I'm not itching to join you."]],
    oSay: wallHint,
  });
  knight.body.userData.hot.stand = [-6.3, -0.4]; wizard.body.userData.hot.stand = [-6.2, 0.95];
  // Where the others are: at the storeroom door, or (once they have crossed) at the tower door.
  let crew = "start";
  const place = (where) => {
    crew = where;
    if (where === "start") { knight.pos.set(-6.9, -0.8); wizard.pos.set(-6.9, 1.5); }
    else { knight.pos.set(7.0, -0.8); wizard.pos.set(6.7, 1.9); knight.body.userData.hot.stand = [6.3, -0.3]; wizard.body.userData.hot.stand = [6.2, 1.4]; }
    knight.target = wizard.target = null;
  };
  if (f.crossed) place("door");

  // ---- the orcs ----
  const orcs = [];
  const torchOf = (o) => {
    const g = group(L, 0, 0, 0);
    put(L, boxG(0.05, 0.55, 0.05), mat({ color: 0x2a1c10 }), 0, 0, 0, 0, null, g);
    const fl = put(L, new THREE.ConeGeometry(0.12, 0.34, 5).translate(0, 0.17, 0), flameM(), 0, 0.52, 0, 0, null, g);
    flames.push({ m: fl, torch: o });
    return g;
  };
  const coneG = (() => {
    // A fan of a circle, 1 long, opening to +/- H radians, lying on the floor with its tip at the origin.
    const n = 12, H = 0.8, pos = [0, 0.04, 0], idx = [];
    for (let i = 0; i <= n; i++) { const a = -H + (2 * H * i) / n; pos.push(Math.cos(a), 0.04, Math.sin(a)); if (i) idx.push(0, i, i + 1); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0.5), 2));
    g.setIndex(idx);
    return { g, H };
  })();
  const exM = glyphTex("!"), qM = glyphTex("?");
  const makeOrc = (o) => {
    const big = o.kind === "big";
    o.c = addChar(L, big ? "bigOrc" : "orc", o.x, o.z, big ? 1.8 : 1.5, {
      name: big ? "Big orc" : "Orc", get stand() { return [L.player.pos.x, L.player.pos.y]; },
      say: () => [["Dwarf", big ? "Not that one. That one could fold me up and use me as a shelf." : "Not going near that one."]],
      show: () => !orcAsleep(),
    }, big ? "Big orc" : "Orc");
    o.c.show = () => !orcAsleep();
    o.torch = torchOf(o);
    o.coneM = mat({ color: 0xffeeb0, em: 1, alpha: 0.4 });
    o.cone = new THREE.Mesh(coneG.g, o.coneM); L.scene.add(o.cone);
    o.mark = put(L, planeG(0.62, 0.76), mat({ map: exM, em: 1 }), 0, 0, 0);
    o.mark.visible = false; o.markT = 9; o.markKind = "!";
    o.ang = big ? Math.PI : (o.dir > 0 ? 0 : Math.PI); o.angT = o.ang; o.sus = 0; o.mv = 0; o.pz = 0; o.grace = 0; o.wait = 0; o.end = 0; o.Rnow = o.R;
    orcs.push(o);
    return o;
  };
  const orcA = makeOrc({ kind: "patrol", x: -1.4, z: -0.1, z0: -0.1, dir: 1, x0: -3.2, x1: 0.8, speed: 0.95, R: 2.6, ph: 0 });
  const orcB = makeOrc({ kind: "patrol", x: 2.2, z: 0.7, z0: 0.7, dir: -1, x0: 0.6, x1: 4.2, speed: 1.0, R: 2.6, ph: 2 });
  const orcC = makeOrc({ kind: "big", x: 5.6, z: 0.6, z0: 0.6, dir: -1, R: 2.5, ph: 4 });   // stands clear of the back wall, so there is room to slip by behind him; his light stops short of the rope post
  orcC.c.face = -1;
  const POSES = [Math.PI, Math.PI / 2, 0, -Math.PI / 2];   // left, toward us, right, away: one per bar of four beats

  // The sleepers, for the return visit.
  const sleepers = [[-1.55, -0.35, "orcSleep", "Sleeping orc"], [0.25, -0.45, "bigOrcSleep", "Sleeping big orc"], [1.65, -0.3, "orcSleep", "Sleeping orc"]].map(([x, z, key, name], i) => {
    const big = key === "bigOrcSleep";
    const c = addChar(L, key, x, z, big ? 1.1 : 0.9, {
      name, get stand() { return [x + (i === 1 ? 0.2 : 0), z + 1.2]; },
      say: () => sleepLines(big),
      use: big ? { basket: () => basketOnOrc() } : { basket: () => [["Dwarf", "No. The big one. It has to be the big one."]] },
      show: () => orcAsleep(),
    }, big ? "Big orc" : "Orc");
    c.show = () => orcAsleep();
    solidCircle(L, x, z, big ? 0.55 : 0.45, orcAsleep);
    const zz = put(L, planeG(0.45, 0.14), mat({ map: snoreTex(), em: 1 }), x, 0, z);
    return { c, zz, big, x, z };
  });
  const hat = put(L, new THREE.SphereGeometry(0.5, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2).scale(0.9, 0.7, 0.9), mat({ map: T.wicker, rep: [2, 1] }), 0.05, 0.75, -0.45);
  hat.visible = false;

  // ---- the song's clock, and the weather that goes with it ----
  const MAP = SONG_MAPS[9], DUR = MAP.dur;
  let fbT = 0;
  const live = () => MUSIC.ch === 9 && !MUSIC.next && !MUSIC.el.paused && MUSIC.el.currentTime > 0;
  const songNow = () => (L.forceT != null ? L.forceT : live() ? MUSIC.el.currentTime : fbT);
  const beatIdx = (t) => { let lo = 0, hi = MAP.beats.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (MAP.beats[m] <= t) lo = m; else hi = m - 1; } return lo; };
  const gustAt = (t) => MAP.rises.reduce((k, r) => {
    if (t < r - 0.3 || t > r + 5) return k;
    const up = clamp((t - (r - 0.3)) / 0.5, 0, 1), down = t > r + 3.5 ? clamp(1 - (t - r - 3.5) / 1.5, 0, 1) : 1;
    return Math.max(k, up * down);
  }, 0);
  const calmAt = (t) => { const s = MAP.sections.find((s) => t >= s.t && t < s.end); return s && s.mood !== "loud" ? 1 : 0; };
  let gustK = 0, calmK = 0, darkK = 0, dark = false, cutAt = -1;

  // ---- the rain: streaks that fall, lean in a gust, thin out when it eases ----
  const NR = 760, rp = new Float32Array(NR * 6), rs = [];
  for (let i = 0; i < NR; i++) rs.push({ x: (rnd() - 0.5) * 20, y: rnd() * 6, z: -3.5 + rnd() * 11, v: 0.8 + rnd() * 0.5 });
  const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3));
  const rainM = new THREE.LineBasicMaterial({ color: 0x9ab0c8, transparent: true, opacity: 0.5 });
  const rainLines = new THREE.LineSegments(rg, rainM); rainLines.frustumCulled = false; L.scene.add(rainLines);

  // ---- the camera follows the dwarf along the walk (and the others, while they cross) ----
  let camX = START[0] + 0.8, camFocus = null;
  cam(L, [0, 4.4, 7.0], [0, 0.0, 0.1], 52, null, 60, (c, p) => {
    const want = clamp(camFocus != null ? camFocus() : p.x, -5.1, 5.1);
    camX += (want - camX) * (L.camSnap ? 1 : 0.1); L.camSnap = false;
    c.position.set(camX, 4.4, 7.0); c.lookAt(camX, 0.0, 0.1);
  });

  // ---- what happens when someone is seen ----
  // How forgiving it is. SEE: seconds in the light before an orc notices. Each time they're caught the
  // torches burn a good deal smaller (down to half after five catches), so nobody is stuck on the walls for long.
  // Eased again for phones, where the only way to move is to tap where to go.
  const SEE = 1.3, BASKET_Q = 0.9, BASKET_SEE = 0.5;
  const easeK = () => 1 - 0.1 * Math.min(5, f.catches || 0);
  let lockedUp = false;   // a catch is in progress
  const stealthOn = () => !dark && !f.crossed && !orcAsleep() && !lockedUp && !L.noStealth;
  const isMoving = () => !!player.target;
  const resetOrcs = () => orcs.forEach((o) => { o.sus = o.mv = o.pz = 0; o.markT = 9; o.mark.visible = false; });
  const marchBack = () => {
    player.pos.set(...START); player.target = null; player.onArrive = null; player.route = null;
    nev.pos.set(-6.7, 0.9); nev.target = null; nev.route = null;
    resetOrcs();
    // the patrols start again from the far side of their route, walking away
    orcA.x = orcA.x0 + 2.8; orcA.dir = 1; orcB.x = orcB.x1 - 0.3; orcB.dir = 1; orcB.wait = 0;
    orcA.grace = orcB.grace = orcC.grace = 5;
    L.camSnap = true; lockedUp = false;
  };
  const pop = (o, kind) => { o.markKind = kind; o.mark.material.uniforms.map.value = kind === "!" ? exM : qM; o.markT = 0; o.mark.visible = true; };
  const caughtLines = (byBasket) => {
    const n = f.catches;
    const first = byBasket ? [["Orc", "BASKETS DON'T WALK!"], ["Big orc", "It's a dwarf! It's a dwarf in a basket!"]]
      : n === 1 ? [["Orc", "Oi! Who's that in the light?"], ["Big orc", "A dwarf! And a girl! On our wall!"]]
      : n === 2 ? [["Orc", "You two again!"], ["Big orc", "Back to the start with you!"]]
      : [["Orc", "Not you two again."], ["Big orc", "How do they keep getting up here?"]];
    const after = n === 1 ? [["", "Two enormous hands pick up the dwarf, and two smaller ones pick up the princess. They are carried all the way back along the wall and put down at the start, with a stern wag of a finger."]]
      : n === 2 ? [["", "Back to the start of the walls, with a lot more shouting this time."]]
      : [["", "Back to the start again. The orcs are getting tired of it. So are the dwarf's boots."]];
    return [...first, ...after, marchBack, ...(n === 1 ? [["Nevira", "Slower. Think. Watch where the light goes."]] : [])];
  };
  const caught = (o, byBasket) => {
    if (lockedUp) return;
    lockedUp = true; player.target = null; player.onArrive = null; nev.target = null;
    f.catches = (f.catches || 0) + 1; save();
    orcs.forEach((x) => { x.sus = 0; });
    pop(o, "!"); alarmSting();
    say(caughtLines(byBasket));
    if (!talking()) marchBack();
  };
  const puzzle = (o) => {
    o.pz = 3.4; o.mv = 0; o.sus2 = 0; pop(o, "?"); puzzledBlip();
    f.puzzled = (f.puzzled || 0) + 1; save();
    say(f.puzzled === 1 ? [["Orc", "Hm. That basket just moved."], ["", "The orc stops, and stares at the basket. The basket stares back, in a basket sort of way."]] : [["Orc", "That basket moved again."]]);
  };
  const puzzleEnd = (o) => {
    o.markT = 9; o.mark.visible = false; o.grace = 2;
    f.basketFooled = (f.basketFooled || 0) + 1; save();
    say([["Orc", "Must have been the wind."]]);
  };

  // ---- the basket ----
  function basketLines() {
    return [["", "The dwarf lifts the basket and lowers it over his head. Two boots stick out of the bottom."],
      () => basketOn_(true),
      ["Nevira", "Room for two?"], ["", "She ducks in beside him. It's a tight fit."],
      ["Dwarf", "I can see through the weave. Barely."],
      ["Nevira", "Stand still when they look, and they'll think you're furniture. If it moves, they'll wonder."]];
  }
  function basketOn_(on) {
    basketOn = on;
    player.angles = on ? false : hadAngles;
    player.view = on ? "basket" : "";
    player.body.material.uniforms.map.value = (on ? SPR.dwarfBasket : SPR[PLAYER]).tex;
    nev.follow = on ? null : undefined;
    if (!on) { nev.pos.set(player.pos.x - 0.6, player.pos.y - 0.2); player.speed = 2.4; }
  }
  function basketOnOrc() {
    if (f.basketOrc) return [["Dwarf", "It's on. It suits him."]];
    return [["", "The dwarf climbs up on a barrel, and tiptoes, and lowers the basket onto the big orc's head. Snore. Snore."],
      () => { f.basketOrc = true; remove("basket"); save(); },
      ["Big orc", "...mmm. Turnips."], ["", "He doesn't wake. He sighs happily, and hugs his axe."],
      ["Nevira", "That is the single worst thing I have ever seen. Do it again."]];
  }

  // ---- Nevira's hints ----
  function nevHint() {
    const f = S.flags;
    if (f.crossed) return [["Nevira", "Up the stair. Quickly, before they find the flint."]];
    if (f.unlocked) return [["Nevira", "The big brazier lights half the wall. And look at the tarp above it, heavy with rain. Something sharp would cut that rope."]];
    const k = f.nevHints = (f.nevHints || 0) + 1;
    const hints = [
      [["Nevira", "The big one at the far corner always turns his head at the bell. Count four, and he looks another way."]],
      [["Nevira", "When the wind gusts, the torches sputter and the light shrinks. That's the time to run."]],
      [["Nevira", "Stand in the dark patches and they can't see you. The crates, the tarp, the alcove by the tower."]],
      [["Nevira", "The two on patrol can't see behind them. Walk where they've been, not where they're going."]],
      [["Nevira", "In the quiet part of the storm, the rain eases and the torches burn big and bright. Be careful then."]],
    ];
    if (f.catches >= 2 && k % 3 === 0) return [["Nevira", "Patience, dwarf. The wedge of light shows exactly where they can see."]];
    if (!f.got_basket && k === 2) return [["Nevira", "That basket by the barrels. It would hide a dwarf, if he held very still."]];
    return hints[(k - 1) % hints.length];
  }

  // ---- the door, the rope, the dark ----
  function doorLines() {
    if (!f.unlocked) return [["", "The tower stair door: iron-bound, black with rain, and locked."],
      ["Dwarf", "Locked. Of course it's locked."],
      ["Nevira", "Not to me."],
      ["", "She takes a heavy key from a ribbon round her neck. It turns with a clunk that sounds terribly loud."],
      ["Dwarf", "Ssh!"],
      ["", "The door opens an inch. Beyond it, a stair winds up into the dark."],
      ["Nevira", "There. Now, the others. They'll never get this far, clanking like a cutlery drawer."],
      ["Dwarf", "They don't have to fight the orcs. They only have to get by them."],
      ["Nevira", "If the walk were dark, they might. The big brazier by the post lights half the wall."],
      ["Nevira", "And did you see the tarp roped over it? It's full of rainwater."],
      ["Dwarf", "If that rope were cut..."],
      () => { f.unlocked = true; save(); }];
    return [["Dwarf", "It's unlocked. But the others are still back by the storeroom, in all that armour."],
      ["Nevira", "The rope, dwarf. By the post, over the big brazier."]];
  }
  function ropeLines() {
    if (basketOn) basketOn_(false);
    if (!f.unlocked) return [["Dwarf", "A tarp full of rainwater, roped down over the big brazier. Odd place to put it."],
      ["Nevira", "I'd leave it, for now."]];
    return [["Dwarf", "That tarp is heavy with rain. It's roped down right over the big brazier."],
      ["", "The knot is swollen tight. His fingers slip off it."],
      ["Nevira", "Allow me."],
      ["", "She pulls a pin from her hair. It's a dagger."],
      ["Dwarf", "That's a hairpin?"],
      ["Nevira", "Mostly."],
      ["", "One flick, and the rope parts. The tarp tips, and a whole night's rain comes down on the big brazier."],
      () => douse(),
      ["", "HSSSSS. The brazier goes out in a cloud of steam. The water runs down the walk, and one by one, every torch along the wall goes out."],
      ["Big orc", "Who put the lights out?"],
      ["Orc", "It's the rain! The rain did it!"],
      ["Big orc", "Nobody move! Nobody move!"],
      ["Nevira", "Now! Sir Wendeline! Orrin! Come along the wall, while it's dark!"],
      () => startCrossing(),
      ["Sir Wendeline", "Coming, Your Highness!"],
      ["Orrin", "Quietly, Wendeline. Very quietly."],
      ["", "CLANK. CLANK. CLANK."],
      ["Sir Wendeline", "That was my knee."],
      ["Orrin", "Your knee is very loud."],
      ["Orc", "Did you hear something?"],
      ["Big orc", "Just the rain. Very clanky rain."],
      () => { busy = true; waitCross = true; }];
  }
  let waitCross = false, clankT = 0;
  function douse() {
    dark = true; doused = true; cutAt = performance.now() / 1000;
    orcs.forEach((o) => { o.sus = 0; o.pz = 0; o.mark.visible = false; });
    // The dwarf and Nevira slip along to the door in the dark.
    player.target = V2(DOOR_STAND[0] - 0.3, DOOR_STAND[1] + 0.3);
  }
  function startCrossing() {
    crew = "walking";
    camFocus = () => knight.pos.x;
    knight.target = V2(6.2, -0.3); wizard.target = V2(5.5, 1.4);
    knight.speed = wizard.speed = 2.0;
    clankT = 0;
  }
  function finishCrossing() {
    waitCross = false; busy = false; crew = "door";
    f.crossed = true; save(); renderExits();
    camFocus = null; dark = false;
    say([["Sir Wendeline", "Made it. Not a soul saw us. I was magnificent."],
      ["Orrin", "Splendid. A very stealthy company. Well done, everyone."],
      ["", "Behind them, someone strikes a flint, and the torches flare back up along the wall, one by one."],
      ["Big orc", "Who's got the flint? Somebody's got the flint."],
      ["Orc", "Why is everything wet?"],
      ["Nevira", "Up the stair. Quickly. All of you."]]);
  }

  // ---- the return visit ----
  function sleepLines(big) {
    const n = f.catches || 0;
    if (!big) return [["", "Fast asleep, one hand still round a dead torch. He mumbles something about the rain."]];
    const tally = n === 0 ? [] : n < 3 ? [["", "Scratched on his shield is a tally of catches. A short one."]]
      : [["", "Scratched on his shield is a long tally: little ones caught, and marched back to the start."]];
    return [["", "The big orc sleeps on his back with his mouth open, hugging his axe. His helmet has slid over one eye."], ...tally,
      ...(f.basketOrc ? [["Dwarf", "He looks distinguished."]] : has("basket") ? [["Dwarf", "He has a very big head. That basket would just about fit."]] : [["Dwarf", "He'd look better in a basket. I know where there's one."]])];
  }
  let slept = false;
  const settleSleep = () => {
    slept = true;
    L.light.amb = 0x5a6684; L.light.dirCol = 0x4a5878; L.fog = [0x141c28, 6, 22]; L.bg = L.fog[0];
    applyLight(L);
    rainLines.visible = false;
    resetOrcs();
  };

  // ---- the frame ----
  const night = new THREE.Color(0x0c0e18), col = new THREE.Color();
  L.ch9 = { orcs, HIDE, START, DOOR_STAND, player, nev, knight, wizard, sleepers, hat, inHide, basketOnOrc, ropeLines, doorLines,
    get lockedUp() { return lockedUp; }, get basketOn() { return basketOn; }, get dark() { return dark; }, get gust() { return gustK; }, get calm() { return calmK; }, get camX() { return camX; } };
  L.ch9.cones = (x, z) => orcs.filter((o) => inCone(o, x, z));
  L.ch9.poseTime = (i) => MAP.beats[4 * (8 + i)] + 0.1;   // a time in the song when the big orc faces pose i (0 left, 1 toward us, 2 right, 3 away)
  const inCone = (o, px, pz) => {
    const dx = px - o.x, dz = pz - o.z, dd = Math.hypot(dx, dz);
    if (dd < 0.55) return true;
    return dd < o.Rnow && Math.abs(wrapA(Math.atan2(dz, dx) - o.ang)) < coneG.H;
  };
  L.update = (t, dt) => {
    const idle = talking() || busy;
    if (!live() && !idle) fbT = (fbT + dt) % DUR;
    const sn = songNow();
    gustK += (gustAt(sn) - gustK) * Math.min(1, dt * 6);
    calmK += (calmAt(sn) - calmK) * Math.min(1, dt * 1.5);
    darkK += ((dark ? 1 : 0) - darkK) * Math.min(1, dt * (dark ? 3 : 1.2));
    const asleep = orcAsleep();
    if (asleep && !slept) settleSleep();

    // rain: thinner when it eases, denser and slanting in a gust
    const dens = asleep ? 0 : 0.62 + 0.38 * gustK - 0.38 * calmK, slant = 0.05 + gustK * 0.5, fall = 9 + gustK * 6;
    for (let i = 0; i < NR; i++) {
      const s = rs[i]; s.y -= dt * fall * s.v; s.x += dt * gustK * 5 * s.v;
      if (s.y < 0) { s.y += 6; s.x = (rnd() - 0.5) * 20; }
      if (s.x > 10) s.x -= 20;
      const o = i * 6, len = 0.3 + gustK * 0.25;
      rp[o] = s.x; rp[o + 1] = s.y; rp[o + 2] = s.z; rp[o + 3] = s.x - slant * len * 2; rp[o + 4] = s.y + len; rp[o + 5] = s.z;
    }
    rg.attributes.position.needsUpdate = true;
    rg.setDrawRange(0, Math.floor(NR * clamp(dens, 0, 1)) * 2);
    rainLines.position.x = camX; rainM.opacity = 0.4 + 0.2 * gustK;
    rings.forEach((r) => { r.p = (r.p + dt * (0.5 + dens)) % 1; const k = 0.2 + r.p * r.sz * 2; r.ring.scale.set(k, 1, k); r.ring.material.uniforms.uAlpha.value = (1 - r.p) * 0.5 * clamp(dens, 0, 1); });
    far.forEach((m) => { m.position.z += dt * 0.25; if (m.position.z > -5) m.position.z = -16; m.visible = Math.sin(t * 3 + m.position.x) > -0.8; });

    // flames flicker, and sputter in a gust
    flames.forEach((fl, i) => {
      const out = fl.torch ? dark || asleep : fl.big ? doused : dark;
      fl.m.visible = !out;
      if (fl.glow) fl.glow.visible = !out;
      if (out) return;
      const sputter = 1 - gustK * (fl.torch ? 0.4 + 0.4 * Math.abs(Math.sin(t * 25 + i * 5)) : 0.25 + 0.25 * Math.abs(Math.sin(t * 19 + i * 3)));
      const grow = 1 + calmK * (fl.torch ? 0.35 : 0.15);
      fl.m.scale.set(1, (0.8 + 0.3 * Math.abs(Math.sin(t * 9 + i * 2))) * sputter * grow, 1);
      if (fl.glow) fl.glow.material.uniforms.uAlpha.value = fl.base * sputter;
    });

    // the orcs: patrols, head-turns, wedges of light, and the "!" / "?"
    const run = !idle && !asleep && !dark && !lockedUp;
    const bar = Math.floor(beatIdx(sn) / 4);
    orcs.forEach((o, ci) => {
      if (run && o.pz <= 0) {
        if (o.kind === "patrol") {
          if (L.freezePatrol) { /* a test holds the patrols still */ }
          else if (o.wait > 0) o.wait -= dt;
          else {
            o.x += o.dir * o.speed * dt;
            if (o.x > o.x1) { o.x = o.x1; o.dir = -1; o.wait = 2.2; o.end = 1; }
            else if (o.x < o.x0) { o.x = o.x0; o.dir = 1; o.wait = 2.2; o.end = 0; }
          }
          o.z = o.z0 + Math.sin(t * 0.7 + o.ph) * 0.45;
          o.c.face = o.dir;
          o.angT = o.wait > 0 ? (o.end ? Math.PI / 2 : -Math.PI / 2) + Math.sin(t * 2.4) * 0.3 : (o.dir > 0 ? 0 : Math.PI) + Math.sin(t * 1.1 + o.ph) * 0.22;
        } else {
          o.angT = POSES[((bar % 4) + 4) % 4];
          const cx = Math.cos(o.angT); o.c.face = cx > 0.2 ? 1 : cx < -0.2 ? -1 : o.c.face;
        }
      }
      if (o.pz > 0) o.angT = Math.atan2(player.pos.y - o.z, player.pos.x - o.x);
      o.ang = wrapA(o.ang + wrapA(o.angT - o.ang) * Math.min(1, dt * (o.kind === "big" ? 7 : 4)));
      if (o.grace > 0 && run) o.grace -= dt;
      o.c.pos.set(o.x, o.z); o.c.target = null;
      o.c.yOff = o.kind === "patrol" && o.wait <= 0 && run ? Math.abs(Math.sin(t * 7 + o.ph)) * 0.05 : 0;
      const sizeK = (1 - 0.55 * gustK) * (1 + 0.15 * calmK) * (0.97 + 0.03 * Math.sin(t * 13 + ci) + gustK * 0.06 * Math.sin(t * 31 + ci * 2));
      o.Rnow = o.R * sizeK * easeK();
      o.cone.visible = !dark && !asleep && !f.crossed;
      o.cone.position.set(o.x, 0, o.z); o.cone.rotation.y = -o.ang; o.cone.scale.set(o.Rnow, 1, o.Rnow);
      const s = Math.min(1, o.sus / SEE);
      o.coneM.uniforms.uColor.value.setRGB(1, 0.9 - 0.7 * s, 0.55 - 0.5 * s);
      o.coneM.uniforms.uAlpha.value = (0.38 + 0.16 * s + (o.pz > 0 ? 0.1 : 0)) * (o.grace > 0 ? 0.6 : 1);
      o.torch.position.set(o.x + o.c.face * 0.42, (o.c.yOff || 0) + (o.kind === "big" ? 0.82 : 0.7), o.z + 0.12);
      if (o.markT < 9) {
        o.markT += dt;
        const k = o.markT < 0.18 ? 0.3 + (o.markT / 0.18) : o.markT < 0.3 ? 1.3 - ((o.markT - 0.18) / 0.12) * 0.3 : 1;
        o.mark.visible = o.markT < (o.markKind === "!" ? 4.5 : 9) && (o.markKind === "!" || o.pz > 0 || o.markT < 0.5);
        o.mark.scale.setScalar(k);
        o.mark.position.set(o.x, (o.kind === "big" ? 2.05 : 1.75) + Math.sin(o.markT * 8) * 0.04, o.z);
        o.mark.rotation.y = Math.atan2(curCam.position.x - o.x, curCam.position.z - o.z);
      } else o.mark.visible = false;
    });

    // light: the big brazier and the two patrol torches shine on the stone
    const lk = 1 - darkK;
    G.uPt.value[0].set(BIG[0], 1.6, BIG[1] + 0.4);
    G.uPtCol.value[0].set(doused ? 0x000000 : 0xff8a30).multiplyScalar((1 - 0.35 * gustK) * (1 + 0.2 * calmK) * lk * (asleep ? 0.2 : 1));
    G.uPtR.value[0] = 6;
    [orcA, orcB].forEach((o, i) => {
      G.uPt.value[i + 1].set(o.x + o.c.face * 0.4, 1.0, o.z + 0.3);
      G.uPtCol.value[i + 1].set(0xff9040).multiplyScalar((1 - 0.5 * gustK) * lk * (asleep ? 0 : 1));
      G.uPtR.value[i + 1] = o.Rnow;
    });
    // darkness: the whole wall goes dim while the lights are out
    if (darkK > 0.005) {
      G.uAmb.value.set(L.light.amb).lerp(night, darkK * 0.8);
      G.uDirCol.value.set(L.light.dirCol).lerp(night, darkK * 0.7);
      col.set(L.fog[0]).lerp(night, darkK * 0.7); G.uFogCol.value.copy(col); renderer.setClearColor(col);
      L.wasDark = true;
    } else if (L.wasDark) { applyLight(L); L.wasDark = false; }

    // the cut: the tarp tips and falls, the water floods the walk, steam rises
    const ft = !doused ? -1 : cutAt > 0 ? performance.now() / 1000 - cutAt : 99;
    const fall1 = clamp((ft - 0.3) / 1.0, 0, 1);
    catcher.rotation.z = 0.9 * fall1; catcher.position.y = 2.65 - 1.3 * fall1; pool.visible = !doused;
    rope.visible = !doused; ropeHot.visible = !doused;
    flood.scale.x = doused ? 0.5 + 15 * clamp((ft - 0.5) / 4, 0, 1) : 0.001;
    steam.forEach((s, i) => {
      s.visible = doused && ft > 0.3 && ft < 6;
      const u = ((ft * 0.7 + i / steam.length) % 1);
      s.position.set(BIG[0] + Math.sin(i * 2.3) * 0.4, 0.9 + u * 1.6, BIG[1] + Math.cos(i * 1.7) * 0.3);
      s.scale.setScalar(0.6 + u * 1.4); s.material.uniforms.uAlpha.value = (1 - u) * 0.35;
    });

    // the player and Nevira: hiding, the basket, being seen
    const p = player, hid = inHide(p.pos.x, p.pos.y) && !asleep;
    const dk = hid ? 0.38 : 1, ek = hid ? 0.04 : 0.45;
    [p, nev].forEach((c) => {
      const u = c.body.material.uniforms;
      u.uColor.value.setScalar(u.uColor.value.r + (dk - u.uColor.value.r) * Math.min(1, dt * 8));
      u.uEm.value += (ek - u.uEm.value) * Math.min(1, dt * 8);
      c.scaleMul = (c.scaleMul ?? 1) + ((hid ? 0.82 : 1) - (c.scaleMul ?? 1)) * Math.min(1, dt * 8);
    });
    L.hidden = hid;
    if (basketOn) { p.speed = 1.1; nev.pos.set(p.pos.x, p.pos.y); nev.target = null; }
    // the others
    if (crew === "start" && f.crossed) place("door");
    if (crew === "walking") {
      clankT -= dt;
      if (clankT <= 0 && (knight.target || wizard.target)) { armourClank(); clankT = 0.45; }
      if (waitCross && !knight.target && !wizard.target) finishCrossing();
    }
    // two hints, once each
    if (stealthOn() && !idle) {
      if (!f.hintGust && gustK > 0.7) { f.hintGust = true; save(); say([["Nevira", "The wind! Look, their torches are sputtering. The light's shrinking. Run!"]]); }
      else if (!f.hintCalm && calmK > 0.9) { f.hintCalm = true; save(); say([["Nevira", "The rain is easing. That's the worst time. Their torches burn big and bright."]]); }
    }
    // seeing
    if (stealthOn() && !idle) {
      const dwarfIn = (o) => !hid && inCone(o, p.pos.x, p.pos.y);
      const nevIn = (o) => !hid && !basketOn && inCone(o, nev.pos.x, nev.pos.y);
      orcs.forEach((o) => {
        if (o.grace > 0) { o.sus = 0; return; }
        if (o.pz > 0) {   // staring at the basket
          o.pz -= dt;
          if (dwarfIn(o) && isMoving()) { o.sus2 = (o.sus2 || 0) + dt; if (o.sus2 > BASKET_SEE) return caught(o, true); }
          else o.sus2 = Math.max(0, (o.sus2 || 0) - dt);
          if (o.pz <= 0 && stealthOn()) puzzleEnd(o);
          return;
        }
        if (dwarfIn(o) || nevIn(o)) {
          if (basketOn && !nevIn(o)) {
            if (isMoving()) { o.mv += dt; if (o.mv > BASKET_Q) puzzle(o); } else o.mv = Math.max(0, o.mv - dt);
            o.sus = 0;
          } else { o.sus += dt; if (o.sus > SEE) caught(o, false); }
        } else { o.sus = Math.max(0, o.sus - dt * 1.5); o.mv = Math.max(0, o.mv - dt); }
      });
    } else if (!stealthOn()) orcs.forEach((o) => { o.sus = 0; });
    // the sleepers
    sleepers.forEach((s, i) => {
      s.c.pos.set(s.x, s.z); s.c.target = null;
      s.zz.visible = asleep;
      s.zz.position.set(s.x - 0.1, 0.9 + Math.sin(t * 1.5 + i) * 0.06 + (s.big ? 0.35 : 0), s.z);
      s.zz.rotation.y = Math.atan2(curCam.position.x - s.x, curCam.position.z - s.z);
    });
    hat.visible = asleep && !!f.basketOrc;
  };
});

sceneGoal("rainCamp", () => {
  const f = S.flags;
  if (f.back_rainCamp) return "The orcs are asleep. Go on up to the tower, or have a little fun first.";
  if (f.crossed) return "Everyone's across. Go up the tower stair.";
  if (f.unlocked) return "Douse the big brazier, so Sir Wendeline and Orrin can cross in the dark. Nevira has something sharp.";
  if (f.catches >= 2) return "Wait for the song to swell: in a gust the torches sputter and the light shrinks.";
  if (!f.got_basket) return "Sneak along the walls to the tower stair at the far end. Stay out of the torchlight. Hide in the dark places.";
  return "Sneak along the walls to the tower stair at the far end. Stay out of the torchlight.";
});
solvedRoom("rainCamp", () => S.flags.crossed,
  [["", "The rain has stopped. The orcs are asleep in a heap under the tarp, snoring like kettles."],
    ["Nevira", "They do look rather sweet like that. Don't tell anyone I said so."]],
  [["Dwarf", "Snore, snore. Sweet dreams, you lot."]]);

checkpoint("Ch IX: basket found", "rainCamp", { got_basket: 1 }, ["mallet", "husk", "basket"]);
checkpoint("Ch IX: at the tower door, unlocked", "rainCamp", { got_basket: 1, unlocked: 1 }, ["mallet", "husk", "basket"]);
checkpoint("Ch IX: the dark crossing done", "rainCamp", { got_basket: 1, unlocked: 1, crossed: 1 }, ["mallet", "husk", "basket"]);
checkpoint("Ch IX: back on the walls (the orcs asleep)", "rainCamp", { got_basket: 1, unlocked: 1, crossed: 1, back_rainCamp: 1 }, ["mallet", "husk", "basket"]);
