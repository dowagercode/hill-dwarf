// 190-mountaintop.js: Chapter XVIII, Bloominglightmatter Phenomenon at Mountaintop.
// The end of the road. The Eye looks like it does on the EP cover: a jagged red sunburst of flame
// around a golden eye, on a crown of grey rock, with mist circling the peak.
// Clicking it makes it bloom: the flames fold back and unfold as petals of red-gold light.
// After the battle the Eye stands open, and the dwarf steps into it: 195-inside-the-bloom.js, and from
// there he wakes in the toadstool house (205-waking-at-home.js). The credits roll there.
// The twist: Orrin was never helping. He has wanted the Eye for three hundred years, and it only
// opens for an honest heart, so he sent the letter that brought the dwarf here. When it blooms he
// shows himself, puts Sir Wendeline under a spell, and attacks. The battle is a memory puzzle:
// petals from the road float around the dwarf, and each of Orrin's three attacks has one answer.
// The Greenwood eye (the Green King's boon, 170-green-king-wedding.js): when Orrin bewitches Sir Wendeline his
// spell reaches for the dwarf too, and the eye opens and turns it away (it glows green on him through the battle).
// That's why only Wendeline falls. A save from before the eye existed has no eye, and the battle plays as it
// always did: the spell is only ever cast at her.
//   1. A beam of light   -> the ice cave's mirror turns it back ("light only goes straight...").
//   2. Wendeline, bewitched, marches on the dwarf -> the glass columns ring her awake (as on Poppy Hill).
//   3. Orrin tears at the mountain -> poppies; he gave his spare scarf to the dwarf. Wendeline breaks
//      his staff and he crumbles to dust. Then the Eye blooms freely and the old ending plays.

chapterRoom("mountaintop", {
  ch: 18, name: "The Mountaintop", outdoor: true, w: 10, d: 7,
  floor: "mtnEarth", floorColor: 0x8e8e9c,
  back: ["hornedMountain", "horned mountain"],
  light: { amb: 0x504868, dir: [0, -1, -0.2], dirCol: 0x302840, pts: [[[0, 2.4, -1.8], 0xff8a40, 9]] },
  fog: [0x0e0a10, 8, 26],
  goal: "Witness the phenomenon at the mountaintop.",
  onEnter: [["", "At the top of Horned Mountain, between the two horns, the Eye. Up close, it isn't an eye at all."],
    ["", "It is a bud, wrapped in red flame. And it is waiting for the dwarf."],
    ["Dwarf", "...Oh."],
    ["Sir Wendeline", "We made it. All three of us. I can hardly believe it."],
    ["Orrin", "At last."]],
}, (L) => {
  const f = S.flags;

  // ---- pictures for the Eye, drawn small for the PS1 look ----
  // A ring of wavy flame spikes, like the painted sun on the cover (flameRingTex, 017-scene-helpers.js).
  const flameTex = flameRingTex;
  // The eye itself: pale gold almond, ochre iris, blue-grey pupil, dark lids.
  const eyeTex = C(64, 40, (x) => {
    x.fillStyle = "#3a0e08"; x.beginPath(); x.ellipse(32, 20, 31, 19, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#f0dca0"; x.beginPath(); x.ellipse(32, 20, 28, 15, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#c88a28"; x.beginPath(); x.arc(32, 20, 12, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#e8b040"; x.beginPath(); x.arc(30, 18, 8, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#3a4a5a"; x.beginPath(); x.ellipse(32, 20, 4, 9, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(28, 13, 3, 3);
    x.strokeStyle = "#e86a20"; x.lineWidth = 1;
    for (let k = -3; k <= 3; k++) { x.beginPath(); x.moveTo(32 + k * 7, 5 - Math.abs(k)); x.lineTo(32 + k * 8, 1 - Math.abs(k) * 0.5); x.stroke(); }
  }, false);

  // ---- the crown of rock and the two horns ----
  const rock = mat({ map: T.mtnRock, color: 0xa4aab8, rep: [1, 2] }), rockDark = mat({ map: T.mtnRock, color: 0x747a8a, rep: [1, 2] });
  [[-0.9, 1.6, 0.4], [-0.3, 2.1, 0.45], [0.4, 1.9, 0.42], [1.0, 1.5, 0.38], [-1.5, 1.1, 0.35], [1.6, 1.2, 0.36], [0.05, 1.3, 0.5]].forEach(([x, h, r], i) =>
    put(L, new THREE.ConeGeometry(r, h, 4).translate(0, h / 2, 0), i % 2 ? rockDark : rock, x, 0, -2.9 - (i % 3) * 0.2, i * 0.7));
  [[-4.2, 4.6], [4.4, 5.2]].forEach(([x, h]) => put(L, new THREE.ConeGeometry(0.9, h, 5).translate(0, h / 2, 0).rotateZ(x < 0 ? 0.18 : -0.18), rockDark, x, 0, -4.5));
  // Stars in a dark sky, as on the cover.
  const star = mat({ color: 0xffe0a0, em: 1, fog: 0 });
  scatter(L, 50, [-20, 20, -24, -18], (x, z) => put(L, boxG(0.1, 0.1, 0.1), star, x, 6 + rnd() * 10, z));

  // ---- the Eye ----
  // What's left of a ring of stones around the summit, older than anyone's memory.
  menhir(L, -4.4, -3.6, 1.6, { lean: 0.1 });
  menhir(L, 4.6, -3.4, 1.4, { lean: -0.15 });
  fallenStone(L, -5.6, -1.2, 1.3, { ry: 1.2 });
  const bloom = group(L, 0, 2.7, -2.9, 0, {
    name: "Bloominglightmatter",
    say: () => f.tripped ? AGAIN() : f.orrinGone ? ENDING()
      : f.revealed ? [["", "The Eye hangs open, and Orrin wants it. The petals of memory float around the dwarf."], battleHint()]
      : REVEAL(),
    stand: [0, -0.6],
  });
  const layer = (tex, size, z, alpha) => put(L, planeG(size, size).translate(0, -size / 2, 0), mat({ map: tex, em: 1, alpha, side: THREE.DoubleSide }), 0, 0, z, 0, null, bloom);
  const outer = layer(flameTex(7, 13, "#b8281a", "#f08a2a"), 3.2, -0.06, 0.95);
  const inner = layer(flameTex(31, 11, "#e0501e", "#ffc048"), 2.3, -0.03, 0.95);
  const eye = put(L, planeG(1.3, 0.8).translate(0, -0.4, 0), mat({ map: eyeTex, em: 1, side: THREE.DoubleSide }), 0, 0, 0, 0, null, bloom);

  // The bloom: rings of petals, red at the edge and gold to white in the middle, hidden until it opens.
  const rings = [[9, 1.0, 0xffe8b0], [11, 1.5, 0xffa040], [13, 2.0, 0xd8381a]].map(([n, r, col], ri) => {
    const ring = new THREE.Group(); bloom.add(ring);
    for (let k = 0; k < n; k++) {
      const p = new THREE.Group(); p.rotation.z = (k / n) * Math.PI * 2; ring.add(p);
      put(L, new THREE.CircleGeometry(0.35, 6).scale(0.55, 1.7, 1).translate(0, r * 0.55, 0), mat({ color: col, em: 1, alpha: 0.6, side: THREE.DoubleSide }), 0, 0, 0.05 + ri * 0.02, 0, null, p);
    }
    ring.scale.setScalar(0.01);
    return ring;
  });
  const core = put(L, new THREE.SphereGeometry(0.35, 8, 6), mat({ color: 0xfff4d8, em: 1 }), 0, 0, 0.1, 0, null, bloom);
  core.scale.setScalar(0.01);

  // Mist circling the peak, below the Eye.
  const mist = [0, 1, 2].map((i) => {
    const m = put(L, new THREE.TorusGeometry(2.2 + i * 0.5, 0.18 + i * 0.05, 4, 18), mat({ color: 0xe8e4dc, em: 0.6, alpha: 0.22 - i * 0.04 }), 0, 1.0 + i * 0.35, -2.9);
    m.rotation.x = Math.PI / 2 - 0.25; return m;
  });

  // Rising motes of light.
  const motes = [];
  scatter(L, 40, [-4.5, 4.5, -3, 1], (x, z) => motes.push(put(L, boxG(0.05, 0.05, 0.05), mat({ color: 0xffd890, em: 1 }), x, rnd() * 4, z)));

  // ---- every frame ----
  // Shut: the flames turn slowly and swell with the song. Open: they fold back and the petals grow out.
  let open = f.bloomOpen ? 1 : 0, rush = 0;
  L.onRise = () => { rush = 1; };
  L.update = (t, dt) => {
    rush = Math.max(0, rush - dt * 0.4);
    open += ((f.bloomOpen ? 1 : 0) - open) * Math.min(1, dt * 0.6);
    const swell = 0.92 + SONG.energy * 0.16 + Math.sin(t * 1.3) * 0.02;
    outer.rotation.z = t * 0.08; inner.rotation.z = -t * 0.12;
    outer.scale.setScalar(swell * (1 + open * 0.5)); inner.scale.setScalar(swell * (1 + open * 0.3));
    outer.material.uniforms.uAlpha.value = 0.95 - open * 0.55; inner.material.uniforms.uAlpha.value = 0.95 - open * 0.4;
    eye.scale.set(1, Math.max(0.15, 1 - open * 0.85 + Math.abs(Math.sin(t * 0.7)) * 0.02 * (1 - open)), 1);
    rings.forEach((r, i) => { r.rotation.z = t * (0.1 + i * 0.05) * (i % 2 ? -1 : 1); r.scale.setScalar(Math.max(0.01, open * (0.6 + SONG.energy * 0.6 + Math.sin(t + i) * 0.04))); });
    core.scale.setScalar(Math.max(0.01, open * (1 + Math.sin(t * 3) * 0.08)));
    mist.forEach((m, i) => { m.rotation.z = t * (0.05 + i * 0.03) * (i % 2 ? -1 : 1); });
    motes.forEach((m) => { m.position.y += dt * (0.3 + open * 0.4 + rush * 2.5); if (m.position.y > 4.5) m.position.y = 0; });
  };

  // ================= the twist and the final battle =================
  // phase: 0 before the reveal, 1 Orrin's beam, 2 Wendeline bewitched, 3 Orrin tears at the mountain, 4 over
  const phase = () => f.orrinGone ? 4 : !f.revealed ? 0 : !f.beamBack ? 1 : !f.knightFree ? 2 : 3;
  const V = (x, z) => new THREE.Vector2(x, z);

  // ---- the company ----
  const knightLines = () => !f.revealed ? [["Sir Wendeline", "Every step of that road, and here we are. Go on, friend. It's waiting for you."]]
    : !f.knightFree ? [["", "Sir Wendeline stares straight through the dwarf, eyes glowing violet. She doesn't know him."], battleHint()]
    : !f.orrinGone ? [["Sir Wendeline", "I'm with you, friend. Do whatever it is you do."]]
    : [["Sir Wendeline", "I will never trust a pointy hat again."],
      ["Sir Wendeline", "Where will you go now, friend? There was that toadstool house, in the Green King's wood. To let. No wizards."]];
  const orrinLines = () => !f.revealed ? [["Orrin", "Go on, little dwarf. All the way to the top. It's waiting just for you."]]
    : [taunt(), battleHint()];
  const { knight, wizard } = company(L, {
    w: [-2.6, 0.5], o: [2.5, 0.3], wSay: knightLines, oSay: orrinLines,
    wUse: { mallet: () => phase() === 2 ? useMemory("glass") : [["Sir Wendeline", "Not now, friend."]] },
  });
  // Where everyone stands if the room is opened mid-battle (from a save or the debug menu)
  if (f.revealed && !f.orrinGone) wizard.pos.set(1.4, -1.0);
  if (phase() === 2) knight.pos.set(-1.0, 0.7);
  let orrinFade = 0;   // 1 → 0 while Orrin crumbles
  wizard.show = () => !f.orrinGone || orrinFade > 0;
  wizard.body.userData.hot.show = () => !f.orrinGone;

  // Opened in the middle of the battle (from a save or the debug menu), the room first tells how it got here.
  let recapDue = f.revealed && !f.orrinGone, recapWait = 0.6;
  const RECAP = () => {
    const how = [["", "At the top of Horned Mountain, the Eye has opened for the dwarf. Petals of light circle him, and in each one is a place from the road."],
      ["", "And Orrin has shown himself. He was never helping. The Eye only opens for an honest heart, so he sent the dwarf the letter that started all this."],
      ["Orrin", "Three hundred years I have waited for that light. Step aside, little dwarf."]];
    if (!f.beamBack) return [...how,
      ["", "Sir Wendeline went for him, and he put her under a spell. Rings of violet light hold her where she stands, and her eyes are blank."],
      ...(hasEye() ? [["", "The spell reached for the dwarf too, but the Greenwood eye opened on its cord, and the spell slid off him."]] : []),
      ["", "Now Orrin raises his staff, and a beam of crackling light comes straight for the dwarf."]];
    if (!f.knightFree) return [...how,
      ["", "The dwarf has turned Orrin's beam back at him. But Sir Wendeline is under the wizard's spell, wrapped in rings of violet light."],
      ["", "She marches on the dwarf with her sword raised. She doesn't know him."]];
    return [...how,
      ["", "His beam is turned back, and Sir Wendeline is awake again and furious."],
      ["", "So Orrin's staff burns black, and he begins to tear the light out of the mountain, roots and all."]];
  };

  // ---- the lines ----
  const ENDING = () => [["", "With nothing left to hold it shut, the Eye blooms all the way open."],
    ["", "Petals of light unfold, and unfold, and keep unfolding, more than there could ever be room for."],
    ["", "In each one, the dwarf sees a place from the road: the tavern, the glass columns, the poppies, the spring."],
    ["Dwarf", "It wasn't watching us. It was remembering us."],
    ["Sir Wendeline", "Then let it remember this part too. The part where we won."],
    ["", "The petals part down the middle, and there is a way in: as wide as a door, and as warm as a hearth."],
    ["Sir Wendeline", "Go on, friend. It opened for you. I'll mind the mountain."],
    () => enterBloom("mountaintop")];
  // Coming back to the open Eye, after he has been inside once.
  const AGAIN = () => [["", "The Eye hangs open over the mountain, slow and gold, like a flower that has decided to stay."],
    { choices: [["Step into the light", () => [["Dwarf", "Once more, then. For luck."], () => enterBloom("mountaintop")]],
      ["Not now", () => [["Dwarf", "It'll keep. It kept three hundred years."]]]] }];

  // The Greenwood eye turns Orrin's spell away from the dwarf (only if he has it: older saves don't).
  const hasEye = () => has("greenEye") || !!f.got_greenEye;
  const EYE_BEAT = () => [["", "The violet light reaches for the dwarf too. It coils round his boots, and climbs."],
    () => { f.eyeOpened = true; save(); eyeT = 1; },
    ["", "Under his beard, the Greenwood eye opens, bright green. The spell slides off him like rain off a leaf."],
    ["Orrin", "The king's green trinket? Those never work!"],
    ["Dwarf", "This one does. It sees what is hidden. It sees you."],
    ["Orrin", "No matter. A spell is not the only trick I know."]];

  const REVEAL = () => [["", "The dwarf steps closer. The red flames fold back, like petals, and the eye beneath them opens wide."],
    () => { f.bloomOpen = true; save(); },
    ["", "Petals of light drift loose and circle the dwarf. In each one, a place from the road."],
    ["Dwarf", "It wasn't watching us. It was remem..."],
    ["Orrin", "Yes, yes. Very touching. Step aside now, little dwarf."],
    () => { wizard.target = V(1.4, -1.0); },
    ["Sir Wendeline", "Orrin? What are you doing?"],
    ["Orrin", "What I came for. Three hundred years I have climbed this mountain, and three hundred years it stayed shut."],
    ["Orrin", "It only opens for an honest heart. Mine stopped counting a long time ago."],
    ["Orrin", "So I found the most honest little dwarf under all the hills, and I sent him a letter. Sealed with green wax."],
    ["Dwarf", "You told us that was all you knew. A red eye. Doesn't blink."],
    ["Orrin", "I lied. Wizards do that. You'd be amazed how often."],
    ["Sir Wendeline", "Get away from it, you old snake!"],
    () => { f.revealed = true; save(); renderExits(); },
    ["Orrin", "Sit, sir knight. Stay. Good knight."],
    ["", "Violet light coils around Sir Wendeline. Her sword arm drops. Her eyes go blank."],
    ...(hasEye() ? EYE_BEAT() : []),
    ["Orrin", "And you, dwarf. Thank you for every step. Thank you for every hint I ever gave you."],
    ["Orrin", "Here is one last one. Stand very still."],
    ["", "Orrin raises his staff, and a beam of crackling light comes straight for the dwarf."],
    ["", "Around the dwarf, the petals of memory hang in the air, waiting to be picked."]];

  const WRONG = {
    tavern: "The dwarf remembers the warm tavern, the rain on the shutters, the smell of old ale. Lovely. Also no help at all.",
    potion: "The dwarf remembers Thistlebone's cabinet. A whiff of burnt sugar and turnip drifts up. Nothing else happens.",
    glass: "A clear note rings out across the mountaintop. Very pretty. It doesn't help with this.",
    poppy: "A puff of red poppies drifts out, and the wind blows it away long before it reaches anyone.",
    ice: "The petal turns cold and bright, like a mirror. It shows the dwarf his own worried face. Not helpful right now.",
  };
  const TAUNTS = [["Orrin", "Is that the best you've got? I've seen turnips put up a better fight."],
    ["Orrin", "Keep trying, little dwarf. I have all the time in the world. I made sure of it."],
    ["Orrin", "No hints this time, I'm afraid. I'm off duty."],
    ["Orrin", "Ha! Memories. Memories won't save you."]];
  let tauntN = 0;
  const taunt = () => TAUNTS[tauntN++ % TAUNTS.length];
  // The dwarf thinks it through, now that the hint-giver is the enemy
  const battleHint = () => [
    ["Dwarf", "Go on, then. Let's see what's at the top."],
    ["Dwarf", "That beam is light. And light only goes straight until something stops it. Or turns it round."],
    ["Dwarf", "On Poppy Hill she slept through everything. What finally woke her up?"],
    ["Dwarf", "He looks tired. And his spare scarf is round my neck..."],
    ["Dwarf", "It's over. I think."],
  ][phase()];

  function useMemory(key) {
    const p = phase();
    if (p === 1 && key === "ice") return [
      ["", "The dwarf grabs the petal of the ice cave. It turns cold and bright and hard, like one of the elves' mirrors."],
      ["Dwarf", "Light only ever goes straight until something stops it. You taught me that."],
      () => { f.beamBack = true; save(); rush = 1; },
      ["", "The beam hits the mirror and bounces straight back. It knocks Orrin's hat clean off his head."],
      ["Orrin", "My hat! Do you know how old that hat is?"],
      ["Orrin", "Fine. Sir Wendeline, be a dear. Your sword. Him."],
      () => { knight.target = V(-1.0, 0.7); },
      ["", "Sir Wendeline marches forward, eyes glowing violet, sword raised."],
      ["Sir Wendeline", "Must... obey..."]];
    if (p === 2 && key === "glass") return [
      ["", "The dwarf grabs the petal of the glass columns. It rings out, clear and sweet, like the columns on the moor."],
      () => { try { ringGlass(784); setTimeout(() => ringGlass(1047), 380); } catch {} },
      ["Dwarf", "Wendeline! Remember Poppy Hill? You wouldn't wake up for anything, until something rang."],
      () => { f.knightFree = true; save(); rush = 1; },
      ["", "The violet light shatters like thin glass. Sir Wendeline blinks."],
      ["Sir Wendeline", "Dwarf? Why is my sword pointing at you? ...Oh. Orrin."],
      () => { knight.target = V(-1.6, 0.9); },
      ["Sir Wendeline", "You'll answer for that, wizard."],
      ["Orrin", "Enough! If the light won't come to me, I'll tear it out of the mountain, roots and all!"],
      ["", "Orrin's staff burns black, and the whole peak begins to shake."]];
    if (p === 3 && key === "poppy") return [
      ["", "The dwarf grabs the petal of the poppy hill. It bursts into a cloud of red sleep-poppies, right in Orrin's face."],
      () => { f.orrinAsleep = true; save(); poppyT = 4; },
      ["", "The dwarf pulls a scarf up over his nose."],
      ["Orrin", "Poppies? Ha! A wizard always carries a spare sc..."],
      ["Orrin", "...I gave it to you."],
      ["Dwarf", "You did. Thank you for that one."],
      ["", "Orrin yawns. His knees wobble. The black fire on his staff sputters and goes out."],
      ["Sir Wendeline", "My turn."],
      ["", "Sir Wendeline brings her sword down on Orrin's staff. It snaps in two, and three hundred years of stolen magic pour out of it."],
      () => { f.orrinGone = true; save(); orrinFade = 1; rush = 1; renderExits(); },
      ["Orrin", "No... my light... three hundred years..."],
      ["", "With no magic left to hold him together, the old wizard crumbles into grey dust, and the mountain wind carries him away."],
      ["", "The shaking stops."],
      ["Sir Wendeline", "Are you hurt, friend?"],
      ["Dwarf", "Only my feelings. I liked him."],
      ...ENDING()];
    return [["", WRONG[key]], taunt(), battleHint()];
  }

  // ---- the petals of memory: one for each finished chapter, floating around the dwarf ----
  const MEMORIES = [["tavern", "🍺", "the tavern in the rain"], ["glass", "🔔", "the glass columns"],
    ["poppy", "🌺", "the poppies on the hill"], ["ice", "🪞", "the cave of ice mirrors"], ["potion", "⚗️", "the potion master's cabinet"]];
  const petals = MEMORIES.map(([key, icon, place], i) => {
    const x = -2.6 + i * 1.3, y = 1.5 + (i % 2) * 0.55;
    const g = group(L, x, y, -1.7, 0, { name: "Memory: " + place, show: () => f.revealed && !f.orrinGone, say: () => useMemory(key), stand: [0, -0.4] });
    put(L, new THREE.CircleGeometry(0.34, 6).scale(0.8, 1.15, 1), mat({ color: 0xffc070, em: 1, alpha: 0.55, side: THREE.DoubleSide }), 0, 0, -0.01, 0, null, g);
    const iconTex = C(32, 32, (c) => { c.font = "22px serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(icon, 16, 17); }, false);
    put(L, planeG(0.42, 0.42).translate(0, -0.21, 0), mat({ map: iconTex, em: 1, alpha: 1, side: THREE.DoubleSide }), 0, 0, 0, 0, null, g);
    return { g, x, y, i };
  });

  // ---- spell effects ----
  // Orrin's beam, from his staff to the dwarf
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 5), mat({ color: 0xc890ff, em: 1, alpha: 0.85 }));
  L.scene.add(beam);
  const up = new THREE.Vector3(0, 1, 0), a3 = new THREE.Vector3(), b3 = new THREE.Vector3();
  // Rings of violet light around the bewitched knight
  const spellRings = [0.3, 0.75].map((y) => { const r = put(L, new THREE.TorusGeometry(0.42, 0.04, 4, 16), mat({ color: 0xb070ff, em: 1, alpha: 0.75 }), 0, y, 0, 0, null, knight.root); r.rotation.x = Math.PI / 2; return r; });
  // A dark glow behind Orrin once he shows himself
  const aura = put(L, new THREE.CircleGeometry(0.75, 12), mat({ color: 0x5a1890, em: 1, alpha: 0.45, side: THREE.DoubleSide }), 0, 0.8, -0.06, 0, null, wizard.root);
  // Zzz while he nods off, and a cloud of poppy petals
  const snore = put(L, planeG(0.6, 0.2), mat({ map: snoreTex(), em: 1, alpha: 0.9 }), 0.3, 1.55, 0, 0, null, wizard.root);
  const poppies = []; let poppyT = 0;
  for (let k = 0; k < 36; k++) poppies.push(put(L, planeG(0.09, 0.09), mat({ color: k % 3 ? 0xd8281a : 0xff6a4a, em: 0.8, alpha: 0.9, side: THREE.DoubleSide }), 0, -5, 0));
  // Grey dust when he crumbles
  const dust = []; for (let k = 0; k < 40; k++) dust.push(put(L, boxG(0.05, 0.05, 0.05), mat({ color: 0x9a9490, em: 0.4 }), 0, -5, 0));

  // The Greenwood eye, glowing green on the dwarf's chest: a flare as it opens, then a steady glow while the battle lasts.
  let eyeT = 0, eyeGlow = null;
  if (location.hash.startsWith("#shot")) L.eyeGlow = () => eyeGlow;   // for tests
  const baseUpdate = L.update;
  L.update = (t, dt) => {
    baseUpdate(t, dt);
    if (recapDue && !busy && !talking() && (recapWait -= dt) <= 0) { recapDue = false; if (f.revealed && !f.orrinGone) say(RECAP()); }
    const p = phase();
    // the beam
    beam.visible = p === 1 && !!L.player;
    if (beam.visible) {
      a3.set(wizard.pos.x - 0.25, 1.15, wizard.pos.y); b3.set(L.player.pos.x, 0.75, L.player.pos.y);
      const len = a3.distanceTo(b3);
      beam.position.copy(a3).add(b3).multiplyScalar(0.5);
      beam.quaternion.setFromUnitVectors(up, b3.clone().sub(a3).normalize());
      const w = 1 + Math.sin(t * 40) * 0.35; beam.scale.set(w, len, w);
    }
    // the Greenwood eye
    if (L.player && !eyeGlow) {
      const ph = L.player.h || 1.3;
      eyeGlow = new THREE.Group(); eyeGlow.position.set(0, ph * 0.45, 0.03); L.player.body.add(eyeGlow);
      eyeGlow.halo = put(L, new THREE.CircleGeometry(0.22, 12), mat({ color: 0x60ff50, em: 1, alpha: 0.4, side: THREE.DoubleSide }), 0, 0, 0, 0, null, eyeGlow);
      eyeGlow.eye = put(L, new THREE.CircleGeometry(0.06, 8).scale(1.4, 0.8, 1), mat({ color: 0xc8ffb0, em: 1, side: THREE.DoubleSide }), 0, 0, 0.01, 0, null, eyeGlow);
    }
    if (eyeGlow) {
      eyeT = Math.max(0, eyeT - dt * 0.25);
      eyeGlow.visible = hasEye() && !!f.revealed && !f.orrinGone;
      eyeGlow.halo.scale.setScalar(0.9 + eyeT * 2.2 + Math.sin(t * 4) * 0.08);
      eyeGlow.halo.material.uniforms.uAlpha.value = 0.3 + eyeT * 0.4;
    }
    // the knight's spell
    spellRings.forEach((r, i) => { r.visible = !!f.revealed && !f.knightFree; r.position.y = 0.3 + i * 0.45 + Math.sin(t * 3 + i) * 0.08; r.rotation.z = t * (i ? -1.5 : 1.5); });
    // Orrin's aura grows while he tears at the mountain, and the Eye shakes
    aura.visible = !!f.revealed && !f.orrinAsleep && p < 4;
    aura.scale.setScalar((p === 3 ? 1.5 : 1) + Math.sin(t * 6) * 0.08);
    bloom.position.x = p === 3 && !f.orrinAsleep ? Math.sin(t * 37) * 0.04 : 0;
    // petals of memory bob gently
    petals.forEach(({ g, y, i }) => { g.position.y = y + Math.sin(t * 1.4 + i) * 0.08; g.rotation.z = Math.sin(t + i) * 0.15; });
    // zzz and poppies
    snore.visible = !!f.orrinAsleep && p < 4;
    poppyT = Math.max(0, poppyT - dt);
    poppies.forEach((m, k) => {
      if (poppyT <= 0) { m.position.y = -5; return; }
      const age = 4 - poppyT, ang = k * 2.4 + age * 1.5, r = 0.2 + age * 0.35;
      m.position.set(wizard.pos.x + Math.cos(ang) * r, 1.6 - age * 0.35 + Math.sin(k) * 0.3, wizard.pos.y + Math.sin(ang) * r * 0.5);
      m.rotation.z = t * 3 + k;
    });
    // Orrin crumbles: he shrinks and sinks while dust blows off the mountain
    if (orrinFade > 0) {
      orrinFade = Math.max(0, orrinFade - dt * 0.35);
      wizard.root.scale.set(1, orrinFade, 1);
      dust.forEach((m, k) => {
        const age = 1 - orrinFade;
        m.position.set(wizard.pos.x + age * (1.5 + (k % 7) * 0.4), 0.3 + (k % 10) * 0.12 + age * (0.5 + (k % 5) * 0.3), wizard.pos.y - age * (k % 4) * 0.3);
        m.visible = orrinFade > 0;
      });
    } else dust.forEach((m) => { m.visible = false; });
  };
});

sceneGoal("mountaintop", () => {
  const f = S.flags;
  return f.tripped ? "The Eye is open, and it will stay open. Home is the toadstool house, in the Green King's wood."
    : f.orrinGone ? "The Eye is open. Step into the light." : !f.revealed ? "Witness the phenomenon at the mountaintop."
    : !f.beamBack ? "Orrin is attacking! Pick a petal of memory to turn his beam back."
    : !f.knightFree ? "Wake Sir Wendeline from Orrin's spell with a memory."
    : "Stop Orrin before he tears the light out of the mountain!";
});
checkpoint("Ch XVIII: at the Eye, with the Greenwood eye", "mountaintop", { got_greenEye: 1 }, ["mallet", "husk", "greenEye"]);
checkpoint("Ch XVIII: Orrin shows himself", "mountaintop", { bloomOpen: 1, revealed: 1 }, ["mallet", "husk", "greenEye"]);
checkpoint("Ch XVIII: beam turned back", "mountaintop", { bloomOpen: 1, revealed: 1, beamBack: 1 }, ["mallet", "husk", "greenEye"]);
checkpoint("Ch XVIII: Wendeline freed", "mountaintop", { bloomOpen: 1, revealed: 1, beamBack: 1, knightFree: 1 }, ["mallet", "husk", "greenEye"]);
checkpoint("Ch XVIII: Orrin defeated", "mountaintop", { bloomOpen: 1, revealed: 1, beamBack: 1, knightFree: 1, orrinAsleep: 1, orrinGone: 1 }, ["mallet", "husk", "greenEye"]);
