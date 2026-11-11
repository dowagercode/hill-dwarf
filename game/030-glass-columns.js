// 30-glass-columns.js: Chapter II, Walking Among the Glass Columns.
// Night on the moor. The old road runs between columns of glass to a stone arch, sealed with glass.
// The puzzle: find a tuning mallet in the waymark cairn, get the map back from Sir Wendeline,
// show the map to the arch (it lights three runes: mountain, anvil, star), then ring those
// columns in that order. The arch opens on the next beat of the song.
// Song moments: the columns pulse with the beat; at 1:48 old dwarf ghosts walk the road;
// at 2:37 Orrin gives a hint if the arch is still shut.

// The notes the columns ring (a soft bell made with Web Audio, so it needs no sound files).
let glassAC = null;
window.addEventListener("pointerdown", () => { try { glassAC = glassAC || new AudioContext(); glassAC.resume(); } catch {} });
function ringGlass(freq, sour) {
  try {
    glassAC = glassAC || new AudioContext();
    const t = glassAC.currentTime, out = glassAC.createGain();
    const vol = Math.max(0.0002, 0.16 * (typeof voiceLevel === "function" ? voiceLevel() : 0.8));
    out.gain.setValueAtTime(0.0001, t);
    out.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    out.gain.exponentialRampToValueAtTime(0.0001, t + (sour ? 1.4 : 3.2));
    out.connect(glassAC.destination);
    // A glass bell: the note plus quieter octaves and a fifth, so it stays in the song's key.
    // A sour ring adds clashing notes on purpose.
    const parts = [[1, 1], [2, 0.3], [3, 0.08], [4, 0.1]];
    if (sour) parts.push([1.06, 0.8], [1.5 * 1.04, 0.5]);
    parts.forEach(([m, g]) => {
      const o = glassAC.createOscillator(), og = glassAC.createGain();
      o.frequency.value = freq * m; og.gain.value = g;
      o.connect(og).connect(out); o.start(t); o.stop(t + 3.4);
    });
  } catch {}
}

// The four marked columns. The map's runes give the order: mountain, anvil, star.
// The song (game/music/02.mp3) is in A minor, tuned about 4 cents sharp, so the notes are too.
// The right three spell an A minor chord (A, C, E); the eye column is a D, in key but not in the chord.
const GLASS_TUNE = 2 ** (0.06 / 12);
const GLASS_RUNES = {
  eye: { x: -4.6, z: -2.5, note: 587.33 * GLASS_TUNE, sound: "a thin, high note, like a held breath" },        // D5
  mountain: { x: -2.8, z: -3.0, note: 220.0 * GLASS_TUNE, sound: "a deep note, like a hill clearing its throat" }, // A3
  star: { x: 2.8, z: -3.0, note: 659.26 * GLASS_TUNE, sound: "a bright, high note" },                           // E5
  anvil: { x: 4.6, z: -2.5, note: 261.63 * GLASS_TUNE, sound: "a strong middle note, like a hammer on iron" },  // C4
};
const GLASS_ORDER = ["mountain", "anvil", "star"];

// Little rune pictures cut into the glass.
function runeTex(kind) {
  return C(16, 16, (x) => {
    x.fillStyle = "#ffffff";
    if (kind === "mountain") { x.beginPath(); x.moveTo(1, 14); x.lineTo(8, 2); x.lineTo(15, 14); x.lineTo(12, 14); x.lineTo(8, 7); x.lineTo(4, 14); x.fill(); }
    if (kind === "anvil") { x.fillRect(2, 4, 12, 3); x.fillRect(5, 7, 6, 3); x.fillRect(3, 10, 10, 3); }
    if (kind === "star") { x.fillRect(7, 1, 2, 14); x.fillRect(1, 7, 14, 2); x.fillRect(4, 4, 2, 2); x.fillRect(10, 4, 2, 2); x.fillRect(4, 10, 2, 2); x.fillRect(10, 10, 2, 2); }
    if (kind === "eye") { x.beginPath(); x.moveTo(1, 8); x.lineTo(8, 3); x.lineTo(15, 8); x.lineTo(8, 13); x.fill(); x.clearRect(6, 6, 4, 4); x.fillRect(7, 7, 2, 2); }
  }, false);
}

// What Orrin says, depending on how far along the puzzle is.
function glassHint() {
  const f = S.flags;
  if (f.back_glassHall && !f.glassFarewell) return [["Orrin", "Those old dwarves by the arch. Go and look at them, dwarf. Properly."]];
  if (f.glassSolved) return [["Orrin", "Well? The road won't walk itself. Well, it might. It's that sort of road."]];
  if (!has("mallet")) return [["Orrin", "Knuckles won't wake old glass. Your people carried tools for this sort of thing."],
    ["Orrin", "And they left cairns along their roads, full of useful odds and ends. Have a look in one."]];
  if (!has("map")) return [["Orrin", "Something to ring them with. Good. Now, which ones? Wendeline has the map. Ask her."]];
  if (!f.runesRead) return [["Orrin", "Old doors like to be asked properly. Show the map to the arch."]];
  return [["Orrin", "Mountain, anvil, star. Ring them in that order, and don't hurry."]];
}

chapterRoom("glassHall", {
  ch: 2, name: "The Glass Road", outdoor: true, w: 12, d: 8,
  floor: "grass", floorColor: 0x4a4a62,
  back: ["tavern", "tavern"],
  light: { amb: 0x4a5270, dir: [-0.3, -1, -0.5], dirCol: 0x3a4466, pts: [[[0, 2.4, -3.0], 0x9ad8ff, 7], [[-6, 4, -8], 0x8090c0, 10]] },
  fog: [0x0a1020, 9, 30],
  onEnter: [["", "Night, and the rain has stopped. The old road leaves the tavern behind and runs out across the moor."],
    ["", "On either side, columns of glass stand up out of the heather, taller than any tree. They hum."],
    ["Sir Wendeline", "The old road starts here, at the arch. Every map agrees."],
    ["Orrin", "Every map agrees the arch is open. This one isn't."],
    ["Dwarf", "Who builds a road out of glass? Not dwarves. We'd have used good granite."],
    ["Orrin", "Ah. But dwarves did build it. Look closer."]],
}, (L, R, w, d) => {
  const f = S.flags;

  // ---- the moor: a dirt road, heather, stars and the moon ----
  const dirt = mat({ map: T.dirt, color: 0x8a8090, rep: [12, 1] });
  put(L, floorG(30, 1.4), dirt, 0, 0.01, 1.3);                          // the road across the front
  put(L, floorG(1.4, 20), mat({ map: T.dirt, color: 0x8a8090, rep: [1, 14] }), 0, 0.012, -9.5);   // and on, through the arch
  const heather = mat({ color: 0x5a3a6a }), heather2 = mat({ color: 0x3a4a3a });
  scatter(L, 220, [-14, 14, -14, 5], (x, z, i) => {
    if (Math.abs(z - 1.3) < 0.9 || (Math.abs(x) < 1 && z < -2)) return;
    put(L, boxG(0.18, 0.12, 0.18), i % 3 ? heather2 : heather, x, 0, z);
  });
  const star = mat({ color: 0xe8f0ff, em: 1, fog: 0 });
  scatter(L, 70, [-24, 24, -24, -20], (x, z) => put(L, boxG(0.12, 0.12, 0.12), star, x, 7 + rnd() * 9, z));
  put(L, new THREE.SphereGeometry(1.4, 10, 8), mat({ color: 0xf0f0dc, em: 1, fog: 0 }), -10, 11, -22);

  // ---- the glass columns ----
  // Plain ones fill the moor; four near the arch have runes and ring when struck.
  // The glass catches the light: bright vertical streaks drift slowly round each column, and each
  // one throws a faint glint across the wet heather in front of it, like a reflection.
  const streak = C(32, 8, (x) => {
    const g = x.createLinearGradient(0, 0, 32, 0);
    g.addColorStop(0, "#4a6a84"); g.addColorStop(0.5, "#8ab4cc"); g.addColorStop(1, "#4a6a84");
    x.fillStyle = g; x.fillRect(0, 0, 32, 8);
    x.fillStyle = "#ffffff"; x.fillRect(6, 0, 3, 8); x.fillRect(11, 0, 1, 8);
    x.fillStyle = "#d8f4ff"; x.fillRect(21, 0, 2, 8);
  });
  const glass = mat({ map: streak, color: 0xc8f0ff, alpha: 0.5, em: 0.5, scroll: [0.03, 0] });
  const glint = mat({ color: 0x9adfff, em: 0.9, alpha: 0.14 });
  const colG = (r, h) => new THREE.CylinderGeometry(r, r, h, 8).translate(0, h / 2, 0);
  const column = (x, z, r, h) => {
    put(L, colG(r, h), glass, x, 0, z);
    put(L, floorG(r * 1.4, h * 0.3), glint, x, 0.015, z + r + h * 0.15);
  };
  // Keep clear of the road, the arch, the four rune columns and the walking area.
  const keepClear = [[0, -3.3, 1.8], ...Object.values(GLASS_RUNES).map((c) => [c.x, c.z, 0.9]), [4.6, 2.6, 0.9], [1.9, 2.7, 0.9]];
  const spots = [];
  for (let i = 0; i < 600 && spots.length < 130; i++) {
    const x = -14 + rnd() * 28, z = -15 + rnd() * 12.4;
    if (Math.abs(x) < 1.5 || keepClear.some(([a, b, r]) => Math.hypot(a - x, b - z) < r)) continue;
    if (spots.some(([a, b]) => Math.hypot(a - x, b - z) < 0.95)) continue;
    spots.push([x, z]);
    column(x, z, 0.2 + rnd() * 0.14, 3.2 + rnd() * 3.4);
  }
  // A thicker stand at both sides of the walk, framing the road.
  for (let i = 0; i < 24; i++) {
    const side = i % 2 ? 1 : -1, x = side * (6.3 + rnd() * 6), z = -2.6 + rnd() * 5.6;
    if (spots.some(([a, b]) => Math.hypot(a - x, b - z) < 0.95)) continue;
    spots.push([x, z]);
    column(x, z, 0.24 + rnd() * 0.08, 4 + rnd() * 2);
  }

  const runeCols = {};
  let step = 0;   // how many of the three are ringing right now
  const lightUp = (k, v) => { runeCols[k].lit = v; };
  Object.entries(GLASS_RUNES).forEach(([k, c]) => {
    const m = mat({ color: 0xa8e0f0, alpha: 0.45, em: 0.5 });
    const g = group(L, c.x, 0, c.z, 0, {
      name: "Column with " + (k === "eye" ? "an eye" : k === "anvil" ? "an anvil" : "a " + k) + " rune",
      say: () => strike(k),
      use: { mallet: () => strike(k), map: () => [["Dwarf", "The map shows the road, not the columns. Maybe the arch knows."]] },
      stand: [c.x * 0.92, c.z + 0.9],
    });
    put(L, colG(0.32, 4.6), m, 0, 0, 0, 0, null, g);
    solidCircle(L, c.x, c.z, 0.32);
    const rm = mat({ map: runeTex(k), color: 0x9adfff, em: 0.6 });
    put(L, planeG(0.34, 0.34), rm, 0, 1.0, 0.33, 0, null, g);
    runeCols[k] = { m, rm, lit: 0, flash: 0 };
  });

  // Striking a marked column: knock with a knuckle, or ring it with the mallet.
  function strike(k) {
    const c = GLASS_RUNES[k];
    if (!has("mallet")) {
      const first = !f.knocked;
      f.knocked = true; save();
      return [["", "The dwarf knocks on the glass. A dull thud. The glass doesn't care for knuckles."],
        ...(first ? [["", "For a moment there are faces in it. Old dwarves, long dead, walking this same road."],
          ["Dwarf", "...Grandfather?"]] : [])];
    }
    if (f.glassSolved) { ringGlass(c.note); runeCols[k].flash = 1; return farewell(k) || [["", "The column rings out, " + c.sound + ". The arch is already open."]]; }
    runeCols[k].flash = 1;
    if (GLASS_ORDER[step] === k) {
      ringGlass(c.note);
      lightUp(k, 1); step++;
      if (step < GLASS_ORDER.length) {
        return [["", "The dwarf strikes the " + k + " column. It rings, " + c.sound + ", and fills with light."],
          ...(step === 1 && !f.runesRead ? [["Orrin", "Oh, that's a good one. Do another."]] : [])];
      }
      // The other two ring again with it: an A minor chord, in the song's key.
      GLASS_ORDER.slice(0, -1).forEach((n, i) => setTimeout(() => ringGlass(GLASS_RUNES[n].note), 140 * (i + 1)));
      return [["", "The star column rings, and the three notes join and hold, ringing together."],
        () => { f.glassSolved = true; openWait = 2.5; save(); },
        ["", "The faces in the glass turn, all of them, toward the arch."],
        ["Sir Wendeline", "Look! The arch!"],
        ["", "The glass in the arch softens like ice in spring, and runs away into the heather."],
        ["Orrin", "Told you they ring."],
        ["Dwarf", "Dwarves built this. And we used glass. I'll never hear the end of it."]];
    }
    if (step > 0) {
      ringGlass(c.note, true);
      step = 0; Object.keys(runeCols).forEach((n) => lightUp(n, 0));
      return [["", "The notes clash, sour as old milk. The lit columns go dark."],
        ...(f.runesRead ? [["Orrin", "Mountain, anvil, star. From the start."]] : [["Orrin", "Not that one, then."]])];
    }
    ringGlass(c.note);
    return [["", "The column rings, " + c.sound + ". Then the sound fades, and nothing happens."],
      ...(!f.rangOnce ? [() => { f.rangOnce = true; save(); }, ["Orrin", "Lovely. Now, which ones? And in what order?"]] : [])];
  }

  // ---- coming back: three old dwarves wait by the open arch ----
  // The bonus: ring the tune backwards (star, anvil, mountain), the old goodbye, and they walk on.
  // A pale glowing silhouette of the dwarf drawing (the pencil lines alone vanish in the dark).
  const glowDwarf = (() => {
    const src = SPR.dwarf.canvas, c = document.createElement("canvas"); c.width = src.width; c.height = src.height;
    const x = c.getContext("2d"); x.drawImage(src, 0, 0); x.globalCompositeOperation = "source-in";
    x.fillStyle = "#c8f0ff"; x.fillRect(0, 0, c.width, c.height);
    return texOf(c, false);
  })();
  const waitM = mat({ map: glowDwarf, color: 0xa8e4ff, em: 1, alpha: 0.5, side: THREE.DoubleSide });
  const WAIT = [[-1.7, -2.8], [1.7, -2.9], [-2.2, -3.5]], wh = 1.3, ww = wh * SPR.dwarf.w / SPR.dwarf.h;
  const waiting = WAIT.map(([x, z], i) => {
    const m = put(L, planeG(ww, wh), waitM, x, 0, z);
    m.userData.home = [x, z];
    if (i === 1) m.scale.x = -1;
    return m;
  });
  const waitHot = group(L, 0, 0, 0, 0, {
    name: "Old dwarves in the glass light",
    show: () => f.back_glassHall && !f.glassFarewell,
    say: () => f.ghostHint ? [["Orrin", "Star, anvil, mountain. The tune played backwards, down the hill. That's how dwarves say goodbye."]]
      : [["", "Three old dwarves stand by the arch, faint as breath on glass. They look at the columns, then at the dwarf."],
        ["Dwarf", "They're waiting for something."],
        ["Orrin", "In the old days, dwarves played the road tune again when they left. Backwards, high to low. A goodbye."],
        ["Orrin", "Star, anvil, mountain. These ones never got theirs."],
        ["Orrin", "Dwarves have climbed this road before, you know. None of them came back down."],
        ["Dwarf", "Cheerful."], flag("ghostHint")],
    stand: [-1.4, -2.2],
  });
  WAIT.forEach(([x, z]) => { const b = new THREE.Mesh(boxG(0.7, 1.1, 0.5), mat({ alpha: 0 })); b.position.set(x, 0, z); waitHot.add(b); });
  const FAREWELL = ["star", "anvil", "mountain"];
  let fare = 0, leaving = -1;
  function farewell(k) {
    if (!f.back_glassHall || f.glassFarewell) return null;
    if (FAREWELL[fare] !== k) { fare = k === FAREWELL[0] ? 1 : 0; return fare ? [["", "The star column rings, bright and high. By the arch, one of the old dwarves looks up."]] : null; }
    fare++;
    if (fare === 1) return [["", "The star column rings, bright and high. By the arch, one of the old dwarves looks up."]];
    if (fare === 2) return [["", "The anvil column rings. A second old dwarf lifts his head."]];
    GLASS_ORDER.slice(1).reverse().forEach((n, i) => setTimeout(() => ringGlass(GLASS_RUNES[n].note), 140 * (i + 1)));
    return [["", "The mountain column rings, deep and low, and the three notes hold together, falling down the hill."],
      () => { f.glassFarewell = true; save(); leaving = 0; },
      ["", "The old dwarves bow. Then they turn, and walk through the arch, and fade into the dark of the road."],
      ["Dwarf", "Safe roads, old ones."],
      ["Sir Wendeline", "That was the loveliest thing I've ever heard a mallet do."]];
  }

  // A cracked column with a light caught inside. It comes in handy much later, in the grotto.
  const cracked = group(L, 4.6, 0, 2.6, 0, {
    name: "Cracked column",
    say: () => f.got_glassLight ? [["Dwarf", "Just a cracked column now. Still humming, though."]]
      : has("mallet") ? chipLight()
      : [["", "A crack runs up this one. Something bright is caught inside, like a firefly in ice."],
        ["Dwarf", "It's trying to get out. I'd need something to tap it with. Gently."]],
    use: { mallet: () => f.got_glassLight ? [["Dwarf", "Nothing more in there."]] : chipLight() },
    stand: [3.8, 2.8],
  });
  put(L, colG(0.26, 2.2), glass, 0, 0, 0, 0, null, cracked);
  solidCircle(L, 4.6, 2.6, 0.26);
  put(L, boxG(0.04, 1.6, 0.04), mat({ color: 0xffffff, em: 1 }), 0.1, 0.3, 0.24, 0, null, cracked);
  const mote = put(L, new THREE.SphereGeometry(0.09, 6, 5), mat({ color: 0xfff0b0, em: 1 }), 0, 1.1, 0, 0, null, cracked);
  function chipLight() {
    return [["", "Tap. Tap. The crack opens a hair's width, and the light drifts out into the dwarf's cupped hands."],
      ["", "It's warm, and it hums the same note as the columns."],
      ...take("glassLight"), () => { mote.visible = false; }];
  }
  mote.visible = !f.got_glassLight;

  // ---- the waymark cairn, with the tuning mallet ----
  const cairn = group(L, 1.9, 0, 2.7, 0.3, {
    name: "Waymark cairn",
    say: () => f.got_mallet ? [["Dwarf", "A good cairn. I've put the stones back as I found them. Mostly."]]
      : [["", "A pile of grey stones, stacked the way dwarves mark their roads. One near the bottom is loose."],
        ["", "Behind it, wrapped in oilcloth: a little brass mallet, the kind dwarf masons use to listen to stone."],
        ...take("mallet"),
        ["Dwarf", "Tap the rock, hear the crack. Grandmother taught me that."]],
    stand: [1.9, 2.0],
  });
  const stone = mat({ map: T.stone, color: 0x8a8a90 });
  [[0, 0, 0.6], [0.1, 0.3, 0.45], [-0.05, 0.55, 0.32], [0.05, 0.75, 0.2]].forEach(([x, y, s]) => put(L, boxG(s, 0.3, s * 0.9), stone, x, y, 0, y * 2, null, cairn));
  solidCircle(L, 1.9, 2.7, 0.35);
  // A glint of brass between the stones while the mallet is still in there: a small twinkle, now and then.
  const cairnGlint = put(L, planeG(0.2, 0.2).translate(0, -0.1, 0), mat({ em: 1, alpha: 0.9, color: 0xffe9a8, side: THREE.DoubleSide,
    map: C(9, 9, (x) => { x.fillStyle = "#fff"; x.fillRect(4, 0, 1, 9); x.fillRect(0, 4, 9, 1); x.fillRect(3, 3, 3, 3); }, false) }), 0.2, 0.2, 0.33, 0, null, cairn);
  cairnGlint.visible = false;

  // ---- the arch, sealed with a pane of glass ----
  const arch = group(L, 0, 0, -3.3, 0, {
    name: "Glass archway",
    run: () => {
      if (f.glassSolved) { goLevel("poppyHill", L.id); return; }
      say([["", "Two stone pillars and a stone lintel. Between them, a sheet of glass, smooth and humming."],
        ["", "Through it, the road runs on toward the hills. The glass makes it wobble, like a road seen through tears."],
        ...(has("map") && !f.runesRead ? [["Orrin", "Show it the map, dwarf."]] : [])]);
    },
    use: {
      map: () => f.runesRead ? [["Dwarf", "Mountain, anvil, star. I remember."]]
        : [["", "The dwarf holds the old map up to the glass."],
          () => { mapGlow = 6; },
          ["", "In the glass, the map's border lights up: three little runes, glowing, in a row."],
          ["Dwarf", "A mountain. An anvil. A star."],
          ["Orrin", "And there they are again, on the columns. Ring them in that order, I should think."],
          flag("runesRead")],
      mallet: () => f.glassSolved ? [["Dwarf", "It's open. No need to hit it."]]
        : [["", "The dwarf taps the sealed glass. It rings, but it doesn't open. It wants the columns, not the door."]],
      glassLight: () => [["Dwarf", "The little light hums at the arch. The arch hums back. Friendly, but no help."]],
    },
    stand: [0, -2.2],
  });
  [-1.0, 1.0].forEach((x) => { put(L, boxG(0.5, 2.8, 0.5), stone, x, 0, 0, 0, null, arch); solid(L, x, -3.3, 0.5, 0.5); });
  put(L, boxG(2.6, 0.5, 0.6), stone, 0, 2.8, 0, 0, null, arch);
  const paneM = mat({ color: 0x9adfff, alpha: 0.55, em: 0.7 });
  const pane = put(L, planeG(1.5, 2.8), paneM, 0, 0, 0, 0, null, arch);
  // Three runes that light in the pane when the map is shown to it.
  const mapRunes = GLASS_ORDER.map((k, i) => put(L, planeG(0.32, 0.32), mat({ map: runeTex(k), color: 0xffe0a0, em: 1, alpha: 0 }), (i - 1) * 0.42, 1.6, 0.04, 0, null, arch));
  pane.visible = !f.glassSolved;
  let mapGlow = f.runesRead && !f.glassSolved ? 1 : 0, openWait = 0, opening = 0;

  // The way on is through the arch: the road runs on behind the glass, toward the poppy hill.
  // Once the glass is gone, the opening itself is the exit.
  put(L, planeG(1.5, 2.8), mat({ alpha: 0 }), 0, 0, -3.28, 0,
    { name: "Road to the poppy hill", go: "poppyHill", show: () => f.glassSolved, stand: [0, -2.3] });
  L.entries.poppyHill = [0, -1.9];
  // Beyond the arch: a signpost on the road and the first red poppies, seen through the glass.
  exitPost(L, 1.1, -6.5, null, "POPPY HILL");
  const red = mat({ color: 0xc81818, em: 0.35 }), stem = mat({ color: 0x2a3a22 });
  [[-0.9, -7.5], [1.0, -8.2], [-1.3, -9.4], [0.9, -10.6], [-1.0, -11.8], [1.4, -12.6], [-0.6, -13.4], [0.7, -14.2]].forEach(([x, z]) => {
    put(L, boxG(0.03, 0.3, 0.03), stem, x, 0, z);
    put(L, boxG(0.16, 0.1, 0.16), red, x, 0.3, z);
  });

  // ---- the company ----
  addChar(L, "knight", -2.0, 0.9, 1.2, {
    name: "Sir Wendeline",
    say: () => f.glassSolved ? [["Sir Wendeline", "After you, friend. It's your people's road."]]
      : has("map") ? [["Sir Wendeline", "I'll keep watch. Moors at night have things in them."]]
      : [["Sir Wendeline", "A wall of glass across the road. I could break it, I suppose."],
        ["Orrin", "You could not. And you wouldn't, if you liked your sword."],
        { choices: [
          ["Can I see the map?", () => [["Sir Wendeline", "Of course. You found it under all that moss. You should carry it."], ...take("map")]],
          ["Why are you going to the Eye?", () => [["Sir Wendeline", "A knight is meant to go toward the trouble, not away from it."],
            ["Orrin", "And a wizard is meant to go along and complain."],
            ["Sir Wendeline", "Now. What do you need, friend?"],
            { choices: [["The map, please.", () => [["Sir Wendeline", "Here. You read old things better than I do."], ...take("map")]],
              ["Nothing yet.", () => [["Sir Wendeline", "Then I'll keep watch."]]]] }]],
          ["Nothing.", () => [["Sir Wendeline", "Then I'll keep watch."]]],
        ] }],
    use: {
      mallet: () => [["Sir Wendeline", "Not on the armour, please. It took me a week to get the dents out."]],
      glassLight: () => [["Sir Wendeline", "Pretty. Keep it safe. Lights are hard to come by where we're going."]],
    },
    stand: [-1.2, 1.5],
  });
  const wizard = addChar(L, "wizard", 3.2, 0.5, 1.25, {
    name: "Orrin",
    say: () => !f.metGlassOrrin ? [["Orrin", "Glass that hums is glass that remembers. Listen."], () => { f.metGlassOrrin = true; save(); }, ...glassHint()] : glassHint(),
    use: {
      map: () => [["Orrin", "Don't show me. Show the arch. I already know where I'm going. Roughly."]],
      mallet: () => [["Orrin", "A mason's mallet! Your grandmother would be proud. Now hit something that isn't me."]],
      glassLight: () => [["Orrin", "A little lost light. Something, somewhere, will want that back."]],
    },
    stand: [2.6, 1.4],
  });
  wizard.face = -1;

  // ---- old dwarves in the glass: at 1:48 a line of ghosts walks the road to the arch ----
  const ghostM = mat({ map: SPR.dwarf.tex, color: 0x9adfff, em: 0.9, alpha: 0.35, side: THREE.DoubleSide });
  const gh = 1.0, gw = gh * SPR.dwarf.w / SPR.dwarf.h;
  const ghosts = [0, 1, 2, 3, 4].map(() => { const m = put(L, planeG(gw, gh), ghostM, -12, 0, -4.4); m.visible = false; return m; });
  let ghostT = -1;
  L.cues = [
    [108, () => {
      ghostT = 0;
      if (!talking() && !f.sawGhosts) { f.sawGhosts = true; save();
        say([["", "Behind the columns, shapes in pale light: old dwarves, a whole line of them, walking the road."],
          ["Dwarf", "They're going to the arch. All of them. Every dwarf who ever walked this road."]]); }
    }],
    [157, () => { if (!talking() && !f.glassSolved && f.knocked) say(glassHint()); }],
  ];

  // ---- every frame ----
  // The columns pulse on every beat and flash where the song swells.
  let pulse = 0;
  L.onBeat = () => {
    pulse = Math.max(pulse, 1);
    if (openWait > 0) { openWait = 0; opening = 0.001; }   // the arch opens on the beat
  };
  L.onRise = () => { pulse = 2.5; };
  L.update = (t, dt) => {
    pulse = Math.max(0, pulse - dt * 3);
    const tw = (t % 3.6) / 0.55;   // the cairn's glint: about half a second in every three and a half
    cairnGlint.visible = !f.got_mallet && tw < 1;
    if (cairnGlint.visible) { cairnGlint.scale.setScalar(Math.sin(tw * Math.PI) * (0.55 + 0.45 * Math.sin(t * 0.7) ** 2)); cairnGlint.rotation.z = tw * 0.8; }
    const glow = 0.3 + SONG.energy * 0.35 + pulse * 0.22;
    glass.uniforms.uEm.value = glow;
    glint.uniforms.uAlpha.value = 0.08 + glow * 0.14;
    Object.values(runeCols).forEach((c) => {
      c.flash = Math.max(0, c.flash - dt * 1.5);
      c.m.uniforms.uEm.value = Math.min(1, glow + c.lit * 0.4 + c.flash * 0.4);
      c.m.uniforms.uAlpha.value = 0.45 + c.lit * 0.25;
      c.rm.uniforms.uEm.value = 0.6 + c.lit * 0.4 + c.flash * 0.4;
    });
    // The map's runes glow in the pane, then settle to a faint glow.
    mapGlow = Math.max(f.runesRead && !f.glassSolved ? 0.5 : 0, mapGlow - dt);
    mapRunes.forEach((m) => { m.material.uniforms.uAlpha.value = Math.min(1, mapGlow); m.visible = mapGlow > 0.02 && pane.visible; });
    // Opening: wait for a beat (or 2.5 seconds without music), then the pane melts away.
    if (openWait > 0) { openWait -= dt; if (openWait <= 0) opening = 0.001; }
    if (opening > 0 && pane.visible) {
      opening += dt;
      paneM.uniforms.uAlpha.value = Math.max(0, 0.55 * (1 - opening / 2));
      pane.scale.y = Math.max(0.01, 1 - opening / 2); pane.position.y = 0;
      if (opening >= 2) { pane.visible = false; pulse = 3; }
    }
    // The old dwarves by the arch: there when the dwarf comes back, until the goodbye is rung.
    if (leaving >= 0) leaving += dt;
    waiting.forEach((m, i) => {
      const [hx, hz] = m.userData.home, k = Math.max(0, leaving - 1.5 - i * 0.6);
      m.visible = !!f.back_glassHall && (!f.glassFarewell || (leaving >= 0 && k < 4));
      m.position.set(hx + (0 - hx) * Math.min(1, k / 3), Math.abs(Math.sin(k * 5)) * 0.04 * (k > 0), hz + (-5 - hz) * Math.min(1, k / 3));
    });
    waitM.uniforms.uAlpha.value = (0.62 + Math.sin(t * 1.3) * 0.1) * (f.glassFarewell && leaving >= 0 ? Math.max(0, 1 - Math.max(0, leaving - 1.5) / 4) : 1);
    if (mote.visible) mote.position.y = 1.1 + Math.sin(t * 2) * 0.15;
    // Ghosts walk from the left, along behind the columns, and fade into the arch.
    if (ghostT >= 0) {
      ghostT += dt;
      ghosts.forEach((m, i) => {
        const k = ghostT - i * 1.6, x = -11 + k * 1.1;
        m.visible = k > 0 && x < 0.2;
        m.position.set(x, Math.abs(Math.sin(k * 5)) * 0.05, -4.4);
        m.material.uniforms.uAlpha.value = 0.35 * Math.min(1, k) * Math.min(1, (0.4 - x) / 2);
      });
      if (ghostT > 20) { ghostT = -1; ghosts.forEach((m) => m.visible = false); }
    }
  };
});

// The room's goal line follows the puzzle.
Object.defineProperty(ROOM_GOALS, "glassHall", { enumerable: true, get() {
  const f = S.flags;
  if (f.glassSolved) return "The arch is open. Follow the old road to the poppy hill.";
  if (!has("mallet")) return f.knocked ? "Find something to ring the glass columns with." : "Find a way through the sealed arch.";
  if (!has("map")) return "Ask Sir Wendeline for the old map.";
  if (!f.runesRead) return "Show the old map to the sealed arch.";
  return "Ring the marked columns in order: mountain, anvil, star.";
} });

RETURNS.glassHall = () => S.flags.glassSolved
  ? [["", "The columns are still humming the three notes, very softly."]]
  : [["Orrin", "Back again. The glass hasn't changed its mind."]];
solvedRoom("glassHall", () => S.flags.glassSolved,
  [["", "The columns hum the three notes, very softly. And by the open arch, three old dwarves stand in the glass light."],
    ["Dwarf", "They weren't there before. Were they?"]],
  [["", "The columns are still humming the three notes, very softly."]]);

CHECKPOINTS.push(
  ["Ch II: have mallet and map", "glassHall", { ch1done: 1, knocked: 1, got_mallet: 1, metGlassOrrin: 1 }, ["mallet", "map"]],
  ["Ch II: runes read", "glassHall", { ch1done: 1, knocked: 1, got_mallet: 1, metGlassOrrin: 1, runesRead: 1 }, ["mallet", "map"]],
  ["Ch II: arch open", "glassHall", { ch1done: 1, knocked: 1, got_mallet: 1, metGlassOrrin: 1, runesRead: 1, glassSolved: 1, sawGhosts: 1 }, ["mallet", "map"]],
  ["Ch II: back after the arch", "glassHall", { back_glassHall: 1 }, ["mallet", "map"]],
);
