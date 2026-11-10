// 80-beetle-road.js: Chapter VII, Procession of the Beetle-shelled Army.
// Dusk on the old road. An army of beetle-shelled soldiers marches up it toward the castle, two
// abreast, and it never stops. The path to the castle is on the far side.
// The march follows the song: one step on every beat, and the red eyes flare on the big drum hits.
// The puzzle:
//   1. Step into the road and a claw sweeps you back. They won't stop for travellers.
//   2. A soldier lies stuck on its back in the ditch. The dwarf can't turn it alone; ask Wendeline.
//      Turned over, it climbs out of its old shell, knocks twice on its chest (tok, tok), and the
//      column halts and opens a gap for it. That's the password.
//   3. Take the empty shell and wear it (use it on the dwarf himself). Holding it out to a soldier
//      only puzzles it, and it shoves him back. Walking in without knocking: "Click?"
//      Knocking with knuckles: too soft. Knocking with the tuning mallet: the column halts and parts,
//      and the company walks across.
//   4. On the far side, click the dwarf to take the shell off. It goes back in the drawer: he'll
//      need it again later. Leaving with it on takes it off too.
// Coming back: night, the road empty and churned with claw marks. Knock the old shell with the
// mallet and the army answers from far off.

Object.assign(ITEMS, {
  husk: ["🪲", "Empty beetle shell"],
});

function beetleHint() {
  const f = S.flags;
  if (f.back_beetleRoad) return [["Orrin", "Up the road, into the fog. The same way we're going. I keep thinking about that."]];
  if (f.beetlesPassed) return [["Orrin", "They're marching on the castle, dwarf. Our castle. I don't like that at all."]];
  if (f.huskOn && f.triedKnuckles) return [["Orrin", "Knuckles won't do. It wants something hard. Something that rings."]];
  if (f.huskOn) return [["Orrin", "Remember what the pale one did, before it stepped in? It knocked. Twice."]];
  if (has("husk")) return [["Orrin", "Put it on, dwarf. To them you'd be one more shell on the road."]];
  if (f.beetleRighted) return [["Orrin", "It left its old shell behind. Hollow. Big enough for a dwarf, I'd say."]];
  if (f.triedFlip) return [["Orrin", "Too heavy for you? Then don't do it alone. Wendeline's stronger than she looks."]];
  if (f.triedRoad) return [["Orrin", "We won't get through that by pushing."],
    ["Orrin", "But look. That one in the ditch, on its back. It's not marching anywhere."]];
  return [["Orrin", "Don't step out there. Whatever they are, they won't stop for three travellers."]];
}

chapterRoom("beetleRoad", {
  ch: 7, name: "The Old Road", outdoor: true, w: 12, d: 8,
  floor: "grass",
  back: ["turnipField", "turnip field"], next: ["princessRoom", "castle"],
  nextOpen: () => !!S.flags.beetlesPassed,
  nextLocked: [["Dwarf", "The castle path is on the far side of the road. Through the army."]],
  light: { amb: 0x706070, dir: [0.6, -0.6, -0.2], dirCol: 0x8a5a40, pts: [] },
  fog: [0x3a2a30, 6, 22],
  onEnter: [["", "At dusk the dwarf reaches the old road. Something is coming down it."],
    ["", "Click. Click. Click. Hundreds of feet in step."], ["Dwarf", "Get down. Get down!"],
    ["", "An army files past, two by two, shelled in black like great beetles. It marches up the road toward the castle, and it does not end."],
    ["Sir Wendeline", "The castle path is over there. On the other side of them."]],
}, (L) => {
  const f = S.flags;
  const MAP = SONG_MAPS[7];
  const ROAD_X = 1.8, ROAD_L = 0.85, ROAD_R = 2.75;   // the road runs front to back
  const CROSS_Z = 1.0;                                  // where the company crosses
  const STEP = 0.36, SPACING = 2.4, RANKS = 10, LEN = SPACING * RANKS, FRONT = 5.6;   // the column
  const V2 = (x, z) => new THREE.Vector2(x, z);

  // ---- dusk, or night with the road empty when the dwarf comes back ----
  const back = () => !!f.back_beetleRoad;
  const dusk = L.light, duskFog = L.fog;
  const night = { amb: 0x50586a, dir: [0.3, -0.8, -0.5], dirCol: 0x7080a0, pts: [] }, nightFog = [0x1a2030, 7, 24];
  Object.defineProperty(L, "light", { get: () => back() ? night : dusk, configurable: true });
  Object.defineProperty(L, "fog", { get: () => back() ? nightFog : duskFog, configurable: true });
  Object.defineProperty(L, "bg", { get: () => L.fog[0], configurable: true });

  // ---- the road, the ditch, the castle far off ----
  put(L, boxG(ROAD_R - ROAD_L, 0.04, 34), mat({ map: T.stone, color: 0x7a7060, rep: [1, 20] }), ROAD_X, 0, -8);
  put(L, boxG(0.35, 0.02, 34), mat({ color: 0x2a2a1c }), ROAD_L - 0.2, 0, -8);   // the ditch
  const tracks = [];   // claw marks, once the army has gone by
  for (let z = -12; z < 4; z += 0.55) [-0.5, 0.5].forEach((dx, j) => {
    tracks.push(put(L, boxG(0.12, 0.02, 0.18), mat({ color: 0x3a3226 }), ROAD_X + dx + (j ? 0.08 : -0.08) * Math.sin(z * 3), 0.04, z + j * 0.27, 0.3));
  });
  scatter(L, 30, [-5.4, 5.4, -3.2, 3.6], (x, z) => {
    if (x > ROAD_L - 0.5 && x < ROAD_R + 0.3) return;
    put(L, boxG(0.16, 0.22, 0.04), mat({ color: 0x5a6a3a }), x, 0.1, z, rnd() * 3);
  });
  [[-4.6, -2.6], [4.8, -2.4], [-2.8, 3.3], [3.9, 3.2]].forEach(([x, z]) =>
    { put(L, new THREE.DodecahedronGeometry(0.28, 0), mat({ map: T.stone, color: 0x8a8070 }), x, 0.15, z); solidCircle(L, x, z, 0.26); });
  // Older than the road: standing stones and a dolmen on the hillside west of it.
  menhir(L, -3.6, -4.4, 1.9, { lean: -0.1 });
  dolmen(L, -5.6, -8, 1.5, 0.5);
  menhir(L, -9.5, -12, 2, {});
  const castle = group(L, 6.5, 0, -10);
  const dark = mat({ color: 0x1e1a22 }), lit = mat({ color: 0xffb860, em: 1 });
  put(L, boxG(4.2, 2.6, 1.2), dark, 0, 0, 0, 0, null, castle);
  [-1.9, 1.9].forEach((x) => put(L, boxG(0.9, 4.0, 0.9), dark, x, 0, 0, 0, null, castle));
  put(L, boxG(0.8, 1.2, 0.05), mat({ color: 0x0a080a }), 0, 0, 0.62, 0, null, castle);
  [[-1.9, 3.1], [1.9, 2.6], [0.6, 1.9]].forEach(([x, y]) => put(L, boxG(0.18, 0.28, 0.05), lit, x, y, 0.62, 0, null, castle));

  // ---- sprites ----
  const shellRows = [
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
  ];
  const shellPal = (b, h) => ({ a: "#101418", b, h, l: "#0a0a0a", s: "#6a6a62" });
  if (!SPR.beetle) pixelSprite("beetle", shellRows, shellPal("#1a1e26", "#c84a2a"));
  if (!SPR.beetleGlow) pixelSprite("beetleGlow", shellRows, shellPal("#1e2230", "#ff8040"));
  if (!SPR.beetlePale) pixelSprite("beetlePale", shellRows, shellPal("#d8ccb4", "#c84a2a"));
  const onBack = (legs) => [
    legs ? "..l..l...l..l." : ".l..l...l..l..",
    legs ? "..l..l...l..l." : "..l..l...l..l.",
    "..bbbbbbbbbb..",
    ".bbbbbbbbbbbb.",
    "hbbbbbbbbbbbbb",
    ".bbbbbbbbbbbb.",
    "..bbbbbbbbbb..",
  ];
  const backPal = { b: "#1a1e26", h: "#c84a2a", l: "#0a0a0a" };
  if (!SPR.beetleBackA) pixelSprite("beetleBackA", onBack(0), backPal);
  if (!SPR.beetleBackB) pixelSprite("beetleBackB", onBack(1), backPal);

  // A beetle's old shell, as a low dome: the one in the ditch, the one the dwarf wears,
  // and the one he leaves behind.
  const shellMat = mat({ color: 0x1c2028 });
  const dome = (parent, sy) => {
    put(L, new THREE.SphereGeometry(0.42, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, sy, 1.15), shellMat, 0, 0, 0, 0, null, parent);
    put(L, boxG(0.05, 0.06, 0.95), mat({ color: 0x3a3a3a }), 0, 0.42 * sy - 0.02, 0, 0, null, parent);   // the split down the back
  };

  // ---- the column: ranks of two, marching up the road (toward -z) ----
  const MARCH_LOOK = [
    [["", "Taller than a man, shelled in black like a great beetle, with a claw where a hand should be. It doesn't even look at the dwarf."]],
    [["", "Its claw clicks on every step. Click. Click. Click. The whole column clicks together."]],
    [["Dwarf", "Where are they all going? And who sent for them?"]],
  ];
  const roadUse = () => ({ husk: offerHusk, mallet: knock });
  const VERGE = [ROAD_L - 0.55, CROSS_Z];
  const army = [];
  for (let r = 0; r < RANKS; r++) for (let j = 0; j < 2; j++) {
    const c = addChar(L, "beetle", ROAD_X, -20, 1.45, {
      name: "Beetle-shelled soldier", show: () => !back(),
      get stand() { return S.sel === "husk" ? VERGE : [L.player.pos.x, L.player.pos.y]; },
      say: () => MARCH_LOOK[(f.beetleLooks = ((f.beetleLooks || 0) + 1)) % MARCH_LOOK.length],
      get use() { return roadUse(); },
    }, "Beetle");
    c.show = () => !back();
    army.push({ c, r, side: j ? 1 : -1 });
  }
  const look = (name) => army.forEach(({ c }) => (c.body.material.uniforms.map.value = SPR[name].tex));

  // The road itself, clickable until the company is across.
  put(L, boxG(ROAD_R - ROAD_L, 0.06, 10), mat({ color: 0x000000, alpha: 0.001 }), ROAD_X, 0.01, 0, 0, {
    name: "The old road", stand: [ROAD_L - 0.55, CROSS_Z],
    show: () => !f.beetlesPassed,
    say: () => f.huskOn ? [["", "The dwarf knocks on his shell with his knuckles. Tap. Tap."],
      ["", "Nothing like the deep TOK the pale soldier made. The column doesn't even slow down."],
      ["Dwarf", "Ow. I need something harder to knock with."], flag("triedKnuckles")]
      : f.triedRoad ? [["Dwarf", "No gaps. Not one. They just keep coming."]]
      : [["Dwarf", "Maybe if I'm quick..."], () => { L.player.target = V2(ROAD_X, CROSS_Z); }],
    get use() { return roadUse(); },
  });

  // ---- the soldier stuck on its back in the ditch ----
  const STUCK = [-0.9, -1.5];
  // Its click area hides with it, or it would sit on top of the empty shell and hide that.
  const stuckShown = () => !f.beetleRighted && !back();
  const stuck = addChar(L, "beetleBackA", ...STUCK, 0.85, {
    name: "Soldier on its back", stand: [STUCK[0] + 0.7, STUCK[1] + 0.6], show: stuckShown,
    say: () => f.triedFlip ? [["Beetle", "Click... click..."], ["Dwarf", "Hold on. I'll fetch help."]]
      : [["", "One soldier has fallen out of the column into the ditch. It lies on its back, legs waving, and it can't turn over."],
        ["Beetle", "Click. Click. Click."],
        ["", "The dwarf puts his shoulder to it and pushes. It's like pushing a cart full of stones."],
        ["Dwarf", "I can't shift it alone."], flag("triedFlip")],
  }, "Beetle");
  stuck.show = stuckShown;
  solidCircle(L, STUCK[0], STUCK[1], 0.4, () => stuckShown() || (!!f.beetleRighted && !f.got_husk));   // the soldier, then its empty shell
  // After it's turned over: the pale soldier, and the empty shell it climbed out of.
  const pale = addChar(L, "beetlePale", ...STUCK, 1.45, null, "Beetle");
  let paleState = "hidden";   // hidden | out | joined
  pale.show = () => paleState !== "hidden";
  const husk = group(L, STUCK[0], 0, STUCK[1], 0.4, {
    name: "Empty shell", stand: [STUCK[0] + 0.7, STUCK[1] + 0.6],
    show: () => !!f.beetleRighted && !f.got_husk,
    say: () => [["", "The soldier's old shell, split down the back. Hollow, and big enough to climb into."], ["Dwarf", "It smells like a cellar."], ...take("husk")],
  });
  dome(husk, 0.8);
  // Coming back: the empty road, and a knock on the old shell from the drawer.
  put(L, boxG(ROAD_R - ROAD_L, 0.06, 10), mat({ color: 0x000000, alpha: 0.001 }), ROAD_X, 0.01, 0, 0, {
    name: "The empty road", stand: VERGE,
    show: back,
    say: () => [["", "The road is empty. The claw marks run on up into the fog."],
      { choices: [
        ["Knock twice on the old shell", () => !has("mallet") || !has("husk") ? [["Dwarf", "Knuckles won't carry far enough."]]
          : [["", "The dwarf sets the old shell on the road and raps it with the mallet. TOK. TOK."],
            ["", "For a long moment, nothing. Then, far off in the fog, a hundred claws knock back."],
            ["Beetle", "Tok. Tok."],
            ["Sir Wendeline", "...Please don't do that again."], flag("knockedBack")]],
        ["Leave it be", () => [["Dwarf", "Best not."]]],
      ] }],
  });

  // ---- the company ----
  const HOME = { w: [-4.4, -0.9], o: [-3.8, 0.3] }, FAR = { w: [3.9, -0.9], o: [4.6, 0.3] };
  const { knight, wizard } = company(L, {
    w: HOME.w, o: HOME.o,
    wSay: () => f.beetlesPassed ? [["Sir Wendeline", "I held my breath the whole way across."]]
      : f.triedFlip && !f.beetleRighted ? flipScene()
      : f.huskOn ? [["Sir Wendeline", "You look very convincing. From behind. In the dark."]]
      : [["Sir Wendeline", "Forty. Fifty. I've stopped counting. They don't stop coming."],
        ["Sir Wendeline", "I won't fight that many, friend. Not even for a song."]],
    oSay: beetleHint,
  });
  const place = (who, [x, z], dx) => { who.pos.set(x, z); who.target = null; who.body.userData.hot.stand = [x + dx, z + 0.5]; };
  const toFar = () => { place(knight, FAR.w, -0.8); place(wizard, FAR.o, -0.8); };
  if (f.beetlesPassed) toFar();

  // ---- the song clock, and the beat count the march follows ----
  const indexAt = (arr, t) => { if (t < arr[0]) return -1; let lo = 0, hi = arr.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (arr[m] <= t) lo = m; else hi = m - 1; } return lo; };
  const beatF = (t) => {
    const B = MAP.beats, per = 60 / MAP.bpm, i = indexAt(B, t);
    if (i < 0) return (t - B[0]) / per;
    return i + Math.min(1, (t - B[i]) / (i < B.length - 1 ? B[i + 1] - B[i] : per));
  };
  let songT = 0, lastB = null, beats = 0;
  let halt = false, parting = false, part = 0, partZ = CROSS_Z, crossing = false;
  const clock = (dt) => {
    const a = MUSIC.el, playing = MUSIC.ch === 7 && !MUSIC.next && !a.paused && a.currentTime > 0;
    songT = playing ? a.currentTime : (songT + dt) % MAP.dur;
    return songT;
  };
  L.march = () => ({ beats, halt, songT });   // for tests

  // ---- what happens at the road ----
  const stop = () => { L.player.target = null; L.player.onArrive = null; };
  const toVerge = () => { L.player.pos.set(ROAD_L - 0.55, L.player.pos.y); stop(); };
  const stepIn = () => {
    toVerge();
    if (f.huskOn) {
      say([["", "The dwarf shuffles into the road in his shell. The nearest soldier stops, and bends down to look at him."],
        ["Beetle", "Click?"], ["Dwarf", "...Click?"],
        ["", "It lifts him up by the shell and sets him back on the verge. Quite gently."],
        ["Orrin", "It was waiting for something, dwarf. Like the pale one did, before it stepped in."]]);
      return;
    }
    const first = !f.triedRoad; f.triedRoad = true; save();
    say(first ? [["", "The dwarf steps out into the road."],
      ["", "A claw swings out, without its soldier even turning its head, and sweeps him back into the grass."],
      ["Dwarf", "Oof."], ["Orrin", "They won't stop. Not for three travellers on a road."]]
      : [["", "A claw sweeps the dwarf back onto the verge. The column doesn't break step."]]);
  };

  function flipScene() {
    return [["Dwarf", "Wendeline. That soldier in the ditch is stuck on its back. Help me turn it over."],
      ["Sir Wendeline", "Help it? It's one of them!"],
      ["Dwarf", "It's stuck. Look at its legs going."],
      ["Sir Wendeline", "...Oh, the poor thing. All right."],
      () => { knight.target = V2(STUCK[0] - 0.8, STUCK[1] + 0.3); L.player.target = V2(STUCK[0] + 0.7, STUCK[1] + 0.4); },
      ["", "Together they set their shoulders to the shell and heave. It rocks, and rocks, and rolls over with a crack."],
      () => { f.beetleRighted = true; save(); paleState = "out"; pale.pos.set(...STUCK); },
      ["", "The shell has split right down the back. Out of it climbs the soldier, soft and pale as a peeled egg."],
      ["Beetle", "Click."],
      () => { pale.speed = 1.2; pale.target = V2(ROAD_L - 0.3, -0.6); },
      ["", "It doesn't look back. It hurries to the edge of the road and raps its claw on its own chest. Tok. Tok."],
      () => { halt = parting = true; partZ = -0.6; pale.target = V2(ROAD_X - 0.5, -0.6); },
      ["", "The nearest rank stops dead, and opens a gap. The pale soldier steps into it."],
      () => { halt = parting = false; paleState = "joined"; f.saw_knock = true; save(); knight.target = V2(...HOME.w); },
      ["", "Then the whole column marches on, as if nothing had happened."],
      ["Orrin", "Did you hear that? Two knocks. Like a password."]];
  }

  // Holding the shell out to a soldier: it doesn't know what to make of it, and shoves him back.
  function offerHusk() {
    return [["", "The dwarf holds the empty shell up to the nearest soldier."],
      ["Beetle", "Click? Click?"],
      () => {
        L.player.speed = 5; L.player.hopT = 0.3;
        L.player.target = V2(L.player.pos.x - 1.4, L.player.pos.y + 0.2);
        L.player.onArrive = () => { L.player.speed = 2.4; };
      },
      ["", "It looks at the shell, then at the dwarf, and shoves him back into the grass."]];
  }

  function wearHusk() {
    if (f.beetlesPassed) return [["Dwarf", "No need for that now."]];
    return [["", "The dwarf climbs into the empty shell and pulls it down over his head."],
      () => { remove("husk"); f.huskOn = true; save(); },
      ["Dwarf", "It smells of cellar. And wet leaves. And beetle."],
      ["Sir Wendeline", "Oh, that's horrible. You look just like one."],
      ["Orrin", "From a distance. In the dark. If they don't look closely."]];
  }

  function knock() {
    if (!f.saw_knock) return [["Dwarf", "Hit a soldier with a tuning mallet? Not likely."]];
    if (!f.huskOn) return [["", "The dwarf raps the mallet on the nearest shell. TOK. TOK."],
      () => { halt = true; },
      ["", "The column stops dead. A hundred heads turn... and look down at a dwarf with no shell at all."],
      () => { toVerge(); halt = false; },
      ["", "A claw sweeps him back onto the verge, and the column marches on."],
      ["Orrin", "They wanted to see a shell, dwarf. Not a beard."]];
    return [["", "The dwarf raps the tuning mallet on his shell. TOK. TOK."],
      ["", "It rings out over the road like a bell."],
      () => { halt = parting = crossing = true; partZ = CROSS_Z; },
      ["", "The whole column stops dead, mid-step. The rank in front of him parts."],
      ["Dwarf", "Wendeline. Orrin. Walk. Don't run."],
      () => {
        L.player.target = V2(ROAD_R + 0.9, CROSS_Z + 0.2);
        knight.target = V2(...FAR.w); wizard.target = V2(...FAR.o);
      },
      ["", "The three of them cross between rows of black shells. Not one soldier turns its head."],
      ["", "On the far verge the dwarf knocks twice more. The column closes up and marches on."],
      () => {
        halt = parting = crossing = false; f.beetlesPassed = true; save();
        toFar(); L.player.pos.set(ROAD_R + 0.9, CROSS_Z + 0.2); stop(); renderExits();
      },
      ["Sir Wendeline", "I held my breath the whole way across."],
      ["Orrin", "They're marching on the castle. The same castle we're going to. I don't like that at all."]];
  }

  // Taking the shell off, once across. It goes back in the drawer for later.
  function takeOff() {
    return [["", "The dwarf wriggles out of the shell and tucks it under his arm."],
      () => { f.huskOn = false; add("husk"); },
      ["Dwarf", "I'll keep it. You never know."]];
  }

  // The shell the dwarf wears, and a click area on the dwarf himself (the engine never lets you click
  // the player), there only when it's of use: holding the shell, knocking on it, or taking it off.
  // The player is made after this runs, so both are put on him in update.
  let worn = null;
  const selfHot = {
    name: "The dwarf",
    show: () => !back() && (S.sel === "husk" || (S.sel === "mallet" && f.huskOn && !f.beetlesPassed) || (!S.sel && f.huskOn && f.beetlesPassed)),
    get stand() { return S.sel === "mallet" ? VERGE : [L.player.pos.x, L.player.pos.y]; },
    say: takeOff,
    use: { husk: wearHusk, mallet: knock },
  };

  L.update = (t, dt) => {
    const p = L.player.pos;
    if (!worn && L.player.root) {
      worn = group(L, 0, 0.18, 0.12); L.player.root.add(worn); dome(worn, 2.3);
      put(L, boxG(0.7, 1.3, 0.5), mat({ color: 0x000000, alpha: 0.001 }), 0, 0.65, 0, 0, selfHot, L.player.root);
    }
    if (worn) worn.visible = !!f.huskOn;
    // Saves from before the shell was kept: it was left on the verge. Give it back.
    if (f.beetlesPassed && f.got_husk && !f.huskOn && !has("husk")) add("husk");
    tracks.forEach((m) => (m.visible = back()));
    if (back()) { paleState = "hidden"; return; }

    // The beat count only goes forward, so a song that loops or skips doesn't jump the column.
    const st = clock(dt), b = beatF(st);
    let d = lastB == null ? 0 : b - lastB;
    if (d < 0 || d > 4) d = dt * MAP.bpm / 60;
    lastB = b;
    if (halt) d = 0;
    beats += d;
    part = Math.max(0, Math.min(1, part + (parting ? 1 : -1) * dt * 2.5));

    // One step per beat: a surge forward, then a pause, with a little rise on each step.
    const whole = Math.floor(beats), frac = Math.min(1, (beats - whole) * 1.6);
    const dist = STEP * (whole + 0.5 - 0.5 * Math.cos(Math.PI * frac));
    const lift = halt ? 0 : 0.06 * Math.sin(Math.PI * frac);
    army.forEach(({ c, r, side }) => {
      const z = FRONT - ((dist + r * SPACING) % LEN);
      const near = Math.abs(z - partZ) < 1.6 ? part : 0;
      c.pos.set(ROAD_X + side * (0.5 + near * 0.85), z + (side > 0 ? 0.3 : 0));
      // At the front the road comes up over a rise, so they climb into view.
      c.target = null; c.yOff = lift - Math.max(0, Math.min(1, (z - 3.6) / 2)) * 1.7;
    });
    // Red eyes flare on the drum hits.
    const h = indexAt(MAP.hits, st);
    look(h >= 0 && st - MAP.hits[h] < 0.3 ? "beetleGlow" : "beetle");

    // The stuck soldier kicks its legs; the pale one marches off with the rest.
    stuck.body.material.uniforms.map.value = SPR[Math.floor(t * 4) % 2 ? "beetleBackA" : "beetleBackB"].tex;
    if (paleState === "joined") {
      pale.target = null; pale.pos.x += (ROAD_X - 0.5 - pale.pos.x) * Math.min(1, dt * 3);
      pale.pos.y -= d * STEP; pale.yOff = lift;
      if (pale.pos.y < -15) paleState = "hidden";
    }

    // Stepping onto the road gets you swept back, until the company is across.
    if (!f.beetlesPassed && !crossing && !talking() && !busy && p.x > ROAD_L - 0.1) stepIn();
  };
});

sceneGoal("beetleRoad", () => {
  const f = S.flags;
  if (f.back_beetleRoad || f.beetlesPassed) return "Take the path to the castle.";
  if (f.huskOn && f.triedKnuckles) return "Knock twice, like the pale soldier did. With something harder than knuckles.";
  if (f.huskOn) return "Join the column, dressed as one of them. Remember how the pale soldier got in.";
  if (has("husk")) return "Disguise yourself as one of the soldiers.";
  if (f.beetleRighted) return "Take the old shell the soldier left in the ditch.";
  if (f.triedFlip) return "Find someone to help turn the stuck soldier over.";
  return "Get across the road to the castle path.";
});
solvedRoom("beetleRoad", () => S.flags.beetlesPassed,
  [["", "Night has come down on the old road. The army has gone by."],
    ["", "The mud is churned with claw marks, all the way up into the fog."],
    ["Dwarf", "Quiet. Too quiet, for a road."]],
  [["Dwarf", "Still empty. Still churned up."]]);
checkpoint("Ch VII: at the road, with the mallet", "beetleRoad", {}, ["mallet"]);
checkpoint("Ch VII: the soldier turned over", "beetleRoad", { triedRoad: 1, triedFlip: 1, beetleRighted: 1, saw_knock: 1 }, ["mallet"]);
checkpoint("Ch VII: wearing the shell", "beetleRoad", { triedRoad: 1, triedFlip: 1, beetleRighted: 1, saw_knock: 1, got_husk: 1, huskOn: 1 }, ["mallet"]);
checkpoint("Ch VII: across the road", "beetleRoad", { triedRoad: 1, beetleRighted: 1, saw_knock: 1, got_husk: 1, huskOn: 1, beetlesPassed: 1 }, ["mallet"]);
checkpoint("Ch VII: shell off", "beetleRoad", { huskOn: 0 }, ["mallet", "husk"]);
checkpoint("Ch VII: back on the empty road", "beetleRoad", { beetleRighted: 1, saw_knock: 1, got_husk: 1, beetlesPassed: 1, back_beetleRoad: 1 }, ["mallet", "husk"]);

// Leaving with the shell still on takes it off, so it's in the drawer for the chapters after.
{
  const plainGoLevel = goLevel;
  goLevel = function (id, from) {
    const f = S.flags;
    if (L && L.id === "beetleRoad" && id !== "beetleRoad" && f.huskOn && f.beetlesPassed) { f.huskOn = false; add("husk"); }
    return plainGoLevel(id, from);
  };
}
