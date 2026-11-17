// 205-waking-at-home.js: after the light (195-inside-the-bloom.js) the dwarf wakes at the toadstool house,
// with a pipe gone cold. Was it the Eye, or the Green King's pipe-weed? Nobody says. Then the credits.
// Where he wakes:
//   - Princess Nevira came along (S.flags.neviraAlong): napping on a blanket in the clover beside the garden
//     beds, and Nevira wakes him. Sir Wendeline leans out of the back door.
//   - She didn't: in an armchair by the hearth, and Sir Wendeline wakes him.
// S.flags.wakeIn holds the room picked (set by the trip). Lighting the pipe again later wakes him where he lit it.
//
// What this file adds (200-mushroom-home.js builds the rooms; this hooks on after it):
//   - the armchair and its pipe in the house, and the blanket and its pipe in the garden (the blanket is there
//     once he has woken on it). Either pipe takes him back inside the phenomenon whenever the player likes;
//   - the waking-up talk (S.flags.dozing is set by the trip and cleared here);
//   - S.flags.roadsOpen, set by the trip: from then on the old map (018-view-map.js) shows every place
//     on the road and can travel to any of them, and has a button for home.
// If he whittled his own pipe on the road (210-dagger-uses.js, S.flags.got_pipe), that is the pipe he wakes with.

// Where the trip ends: where he lit the pipe, or for the first time (from the mountaintop) the garden if the
// princess is with him, the armchair if not.
function wakeRoom() {
  const f = S.flags;
  const r = f.napFrom || (f.neviraAlong ? "mushGarden" : "mushHome");
  delete f.napFrom;
  return r;
}
const dozingIn = (id) => !!S.flags.dozing && (S.flags.wakeIn || "mushHome") === id;

const WAKE_FIRST = () => {
  const f = S.flags, newHere = !(f.seen && f.seen.mushHome);
  return [
    () => { f.dozing = false; save(); },
    ["Sir Wendeline", "Friend. Friend! You're snoring into your beard."],
    f.got_pipe ? ["", "The dwarf opens his eyes. A round room. A small fire. An armchair. In his hand, the crooked pipe he whittled on the road, gone cold."]
      : ["", "The dwarf opens his eyes. A round room. A small fire. An armchair. In his hand, a long clay pipe, gone cold."],
    ["Dwarf", "The Eye. I went in, Wendeline. I was every colour there is. I met myself. Several of me."],
    ["Sir Wendeline", "You sat down, friend. You lit the Green King's pipe-weed. You said, just the one. Then you said nothing at all for a very long time."],
    ["Dwarf", "Then the mountain? Orrin? The light?"],
    ["Sir Wendeline", "Oh, the mountain happened. My knees remember every step of it. And the king gave you his toadstool for it. This one. You're sitting in it."],
    ["Sir Wendeline", "But the last part, the going in? That I couldn't tell you. You went somewhere. You came back with your boots on. That's all I know."],
    ["", "On the mantel stands a tall, pointed, slightly singed hat. And deep in the dwarf's beard, something small and gold glows for a moment, like a petal, and goes out."],
    ["Dwarf", "Was it just the pipe-weed?"],
    ["Sir Wendeline", "Does it matter? You're home."],
    ...(newHere ? [["Sir Wendeline", "There's a garden out the back, and a frog with a cart who'll sell you anything."]] : []),
    ["Sir Wendeline", "And look at the old map. Every road on it is open to us now. Any time you miss a place, we'll walk there."],
    () => { if (!f.creditsShown) { f.creditsShown = true; save(); showCredits(); } },
  ];
};
const WAKE_AGAIN = [
  [["", "The dwarf opens his eyes. The armchair. The fire. The pipe, gone cold."],
    ["Sir Wendeline", "Welcome back, friend. You were smiling. It was unsettling."],
    ["Dwarf", "I still can't tell if it's the pipe or the Eye."]],
  [["", "The dwarf opens his eyes. The fire has burned low. Somebody has put a blanket over his knees."],
    ["Sir Wendeline", "Again? One day you'll stay in there, and I'll have to water the turnips myself."],
    ["Dwarf", "They send their regards. The turnips in there, I mean. They have legs."]],
  [["", "The dwarf opens his eyes. For a moment the whole room is made of petals. Then it is only a room."],
    ["Dwarf", "Hello, me."],
    ["Sir Wendeline", "I'm not you, friend. I'm the one with the sword."]],
];
function wakeLines() {
  const f = S.flags;
  if ((f.tripped || 0) <= 1) return WAKE_FIRST();
  return [() => { f.dozing = false; save(); }, ...WAKE_AGAIN[f.tripped % WAKE_AGAIN.length]];
}

{
  const make = LV.mushHome;
  LV.mushHome = () => {
    const L = make(), f = S.flags;
    // ---- the armchair by the hearth, and the pipe on its arm ----
    const [CX, CZ] = homeAt(-26, 3.75), seat = homeAt(-22, 2.95);   // by the hearth, round the curve of the wall
    const chair = group(L, CX, 0, CZ, 0.45, {
      name: "Armchair and pipe", stand: seat,
      say: () => [f.got_pipe ? ["", "The armchair by the fire. On its arm, the crooked pipe from the road, and a pouch of the Green King's pipe-weed."]
          : ["", "The armchair by the fire. On its arm, a long clay pipe, and a pouch of the Green King's pipe-weed."],
        { choices: [
          ["Light the pipe and close your eyes", () => [["", "The dwarf sits. He lights the pipe. The smoke goes up in rings, and the rings open like petals."],
            ["Dwarf", "Just the one."],
            () => { homeState().radio.on = false; S.flags.napFrom = "mushHome"; save(); enterBloom("mushHome"); }]],
          ["Just sit", () => [["", "The dwarf sits, and looks at the fire, and thinks about nothing at all. He's getting good at it."]]],
          ["Not now", () => []]] }],
      use: { pipe: () => [["Dwarf", "It's home already. It lives on the arm of the chair."]] },
    });
    const cloth = mat({ color: 0x5a6a3a }), wood = mat({ map: T.wood, color: 0x6a4a2a });
    put(L, boxG(0.6, 0.28, 0.55), cloth, 0, 0.12, 0, 0, null, chair);              // seat
    put(L, boxG(0.6, 0.75, 0.12), cloth, 0, 0.12, -0.28, 0, null, chair);          // back
    [-0.34, 0.34].forEach((x) => put(L, boxG(0.1, 0.42, 0.55), wood, x, 0.12, 0, 0, null, chair));   // arms
    [[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.22], [0.3, 0.22]].forEach(([x, z]) => put(L, boxG(0.07, 0.12, 0.07), wood, x, 0, z, 0, null, chair));
    // the pipe: bowl and stem (clay white, or brown if he whittled his own), and its thread of smoke
    const pipeM = mat({ color: 0xe8e0d0 });
    const bowl = put(L, new THREE.CylinderGeometry(0.035, 0.03, 0.07, 6).translate(0, 0.035, 0), pipeM, 0.34, 0.54, 0.16, 0, null, chair);
    put(L, boxG(0.02, 0.02, 0.26), pipeM, 0.34, 0.55, 0.0, 0, null, chair);
    put(L, boxG(0.1, 0.05, 0.08), mat({ color: 0x3e6a34 }), -0.34, 0.54, 0.1, 0, null, chair);   // the pouch
    solid(L, CX, CZ, 0.62, 0.6);
    L.entries.bloomInside = seat.slice();
    const smoke = riser(L, "smoke", 2.2, 0.05, [0xe8e8e0, 0xc8c8d8]);
    const plainUpdate = L.update;
    let puff = 0, afterglow = 0, wakeWait = 0;
    L.update = (t, dt) => {
      plainUpdate(t, dt);
      // (Arriving normally, the waking-up talk starts by itself. Opened here from a save or the debug menu, it starts after a moment.)
      if (dozingIn("mushHome") && !talking() && !busy) { if ((wakeWait += dt) > 1) { wakeWait = 0; say(wakeLines()); } } else wakeWait = 0;
      pipeM.uniforms.uColor.value.setHex(f.got_pipe ? 0x8a5a32 : 0xe8e0d0);
      // For a little while after he wakes the pipe still smokes, and the smoke comes off it in colours.
      if (dozingIn("mushHome")) afterglow = 14;
      afterglow = Math.max(0, afterglow - dt);
      if (afterglow > 0 && (puff -= dt) < 0) { puff = 0.5; const w = bowl.getWorldPosition(new THREE.Vector3()); smoke.spawn(w.x, w.y + 0.08, w.z); }
      smoke.tick(dt, t);
    };
    // ---- waking up ----
    const firstVisit = L.onEnter;
    L.onEnter = () => (dozingIn("mushHome") ? wakeLines() : firstVisit);
    return L;
  };
  RETURNS.mushHome = () => (dozingIn("mushHome") ? wakeLines() : []);
}

// ---------- waking in the garden (when Princess Nevira came along) ----------
const GARDEN_WAKE_FIRST = (intro) => {
  const f = S.flags;
  return [
    () => { f.dozing = false; f.gardenNap = true; save(); },
    ["Nevira", "He's awake. No, he's drooling. No... he's awake."],
    f.got_pipe ? ["", "The dwarf opens his eyes. Sky. Bees. The smell of turnip leaves. He is lying on a blanket in the clover, the crooked pipe he whittled on the road gone cold on his chest."]
      : ["", "The dwarf opens his eyes. Sky. Bees. The smell of turnip leaves. He is lying on a blanket in the clover, a long clay pipe gone cold on his chest."],
    () => gardenStandUp(),
    ["Dwarf", "The Eye. I went in, Princess. I was every colour there is. I met myself. Several of me."],
    ["Nevira", "You lay down after lunch. You lit the Green King's pipe-weed. You said, just the one."],
    ["", "Sir Wendeline leans out of the back door of the toadstool house, a tea towel over his shoulder."],
    ["Sir Wendeline", "Then you said nothing at all for a very long time. We let you sleep. You'd earned it."],
    ["Dwarf", "Then the mountain? Orrin? The light?"],
    ["Sir Wendeline", "Oh, the mountain happened. My knees remember every step of it. And the king gave you his toadstool for it. You're lying in its garden."],
    ["Nevira", "But the last part, the going in? You went somewhere. You came back with grass in your beard. That's all we know."],
    ["", "On the scarecrow's head sits a tall, pointed, slightly singed hat. And deep in the dwarf's beard, something small and gold glows for a moment, like a petal, and goes out."],
    ["Dwarf", "Was it just the pipe-weed?"],
    ["Nevira", "Does it matter? You're home. And I'm confiscating the pipe-weed. For safety."],
    ["Sir Wendeline", "And look at the old map. Every road on it is open to us now. Any time you miss a place, we'll walk there."],
    ...(intro || []),
    () => { if (!f.creditsShown) { f.creditsShown = true; save(); showCredits(); } },
  ];
};
const GARDEN_WAKE_AGAIN = [
  [["", "The dwarf opens his eyes. The blanket. The clover. The pipe, gone cold."], () => gardenStandUp(),
    ["Nevira", "You were smiling in your sleep. It was unsettling. I sat with you anyway."],
    ["Dwarf", "I still can't tell if it's the pipe or the Eye."]],
  [["", "The dwarf opens his eyes. A bee is walking along his nose. It seems to know where it's going."], () => gardenStandUp(),
    ["Nevira", "Again? One day you'll stay in there, and I'll have to water the turnips myself. In silk."],
    ["Dwarf", "They send their regards. The turnips in there, I mean. They have legs."]],
  [["", "The dwarf opens his eyes. For a moment the whole garden is made of petals. Then it is only a garden."], () => gardenStandUp(),
    ["Dwarf", "Hello, me."],
    ["Nevira", "I'm not you, dwarf. I'm the one with the crown."]],
];
let gardenStandUp = () => {}, gardenWake = () => [];   // set by the garden, once it is built
function gardenWakeLines(intro) {
  const f = S.flags;
  if (!f.gardenNap) return GARDEN_WAKE_FIRST(intro);
  return [() => { f.dozing = false; save(); }, ...GARDEN_WAKE_AGAIN[(f.tripped || 0) % GARDEN_WAKE_AGAIN.length]];
}

{
  const make = LV.mushGarden;
  LV.mushGarden = () => {
    const L = make(), f = S.flags;
    // ---- the blanket in the clover, beside the beds, and the pipe on it ----
    const BX = 3.6, BZ = 0.55;
    const nap = group(L, BX, 0, BZ, 0.12, {
      name: "Blanket and pipe", stand: [BX - 1.0, BZ + 0.35],
      show: () => !!f.gardenNap && !f.dozing,
      say: () => [f.got_pipe ? ["", "A blanket in the clover, still the shape of a dwarf. On it, the crooked pipe from the road, and a pouch of the Green King's pipe-weed."]
          : ["", "A blanket in the clover, still the shape of a dwarf. On it, a long clay pipe, and a pouch of the Green King's pipe-weed."],
        ...(nevAlong() ? [["Nevira", "I confiscated that. Somebody un-confiscated it."]] : []),
        { choices: [
          ["Lie down, light the pipe and close your eyes", () => [["", "The dwarf lies down in the sun. He lights the pipe. The smoke goes up in rings, and the rings open like petals."],
            ["Dwarf", "Just the one."],
            () => { f.napFrom = "mushGarden"; save(); enterBloom("mushGarden"); }]],
          ["Just lie in the sun", () => [["", "The dwarf lies on the blanket and watches the clouds. One looks like a turnip. One looks like Orrin. He looks at the turnip one."]]],
          ["Not now", () => []]] }],
      use: { pipe: () => [["Dwarf", "It lives on the blanket now. Out here, in the sun."]] },
    });
    const blanket = mat({ color: 0xb84a3a }), check = mat({ color: 0xe8d8b0 });
    put(L, boxG(1.5, 0.03, 0.95), blanket, 0, 0, 0, 0, null, nap);
    for (let i = -2; i <= 2; i++) put(L, boxG(0.08, 0.035, 0.95), check, i * 0.3, 0, 0, 0, null, nap);
    for (let i = -1; i <= 1; i++) put(L, boxG(1.5, 0.035, 0.08), check, 0, 0, i * 0.3, 0, null, nap);
    const pipeM = mat({ color: 0xe8e0d0 });
    const bowl = put(L, new THREE.CylinderGeometry(0.035, 0.03, 0.07, 6).translate(0, 0.035, 0), pipeM, 0.55, 0.03, 0.28, 0, null, nap);
    put(L, boxG(0.26, 0.02, 0.02), pipeM, 0.4, 0.04, 0.28, 0, null, nap);
    put(L, boxG(0.1, 0.05, 0.08), mat({ color: 0x3e6a34 }), 0.6, 0.03, -0.3, 0, null, nap);   // the pouch
    L.entries.bloomInside = [BX, BZ];

    // ---- the dwarf asleep on it: tipped over onto the blanket, snoring ----
    const snore = put(L, planeG(0.6, 0.2), mat({ map: snoreTex(), em: 1, alpha: 0.9 }), 0, 0, 0);
    snore.visible = false;
    let lying = false;
    const lie = (on) => {
      const c = L.player; if (!c) return;
      lying = on;
      c.root.rotation.z = on ? Math.PI / 2 : 0;           // head toward the house, boots toward the fence
      c.body.position.x = on ? 0.32 : 0;                  // so he lies on the blanket, not half under it
      if (c.root.children[1]) c.root.children[1].visible = !on;   // his shadow
      if (on) { c.pos.set(BX + 0.1, BZ); c.target = null; }
    };
    gardenStandUp = () => { if (lying) { lie(false); L.player.pos.set(BX - 1.0, BZ + 0.35); L.player.hopT = 0.3; } };
    const smoke = riser(L, "smoke", 2.2, 0.05, [0xe8e8e0, 0xc8c8d8]);
    const plainUpdate = L.update;
    let wakeWait = 0, afterglow = 0, puff = 0;
    L.update = (t, dt) => {
      if (plainUpdate) plainUpdate(t, dt);
      const asleep = dozingIn("mushGarden");
      if (asleep && !lying) lie(true);
      if (!asleep && lying && !talking()) gardenStandUp();   // (if the talk was skipped)
      if (lying) { L.player.target = null; L.player.pos.set(BX + 0.1, BZ); }
      // Nevira (who woke him) keeps watch from beside the blanket, not in front of it.
      if (lying && L.nevira && nevAlong()) { L.nevira.target = null; L.nevira.pos.set(BX - 0.4, BZ - 0.85); L.nevira.face = 1; }
      snore.visible = asleep;
      if (asleep) snore.position.set(BX - 0.2 + Math.sin(t * 1.5) * 0.05, 0.75 + (t * 0.3 % 0.3), BZ + 0.1);
      // The waking-up talk starts after a moment, so he is seen asleep first (also when opened from a save or the debug menu).
      if (asleep && !talking() && !busy) { if ((wakeWait += dt) > 2.5) { wakeWait = 0; say(gardenWake()); } } else wakeWait = 0;
      pipeM.uniforms.uColor.value.setHex(f.got_pipe ? 0x8a5a32 : 0xe8e0d0);
      if (asleep) afterglow = 14;
      afterglow = Math.max(0, afterglow - dt);
      if (afterglow > 0 && (puff -= dt) < 0) { puff = 0.5; const w = bowl.getWorldPosition(new THREE.Vector3()); smoke.spawn(w.x, w.y + 0.08, w.z); }
      smoke.tick(dt, t);
    };
    // ---- waking up (the garden's own first-visit talk, the frog, follows if he has never been out here) ----
    const firstVisit = L.onEnter;
    const intro = () => (typeof firstVisit === "function" ? firstVisit() : firstVisit) || [];
    // (Arriving asleep, the room says nothing yet; it notes whether he has ever been out here, before the visit counts.)
    let freshGarden = false;
    gardenWake = () => {
      const fresh = freshGarden, lines = intro();
      return [...gardenWakeLines(fresh ? lines : null),
        // so the next ordinary visit doesn't take the waking talk for a new first visit and replay the frog
        () => { (f.seen || (f.seen = {})).mushGarden = { k: lines.filter(Array.isArray).map((l) => l[1]).join("|"), n: 1 }; save(); }];
    };
    L.onEnter = () => { if (!dozingIn("mushGarden")) return intro(); freshGarden = !(f.seen && f.seen.mushGarden); return []; };
    return L;
  };
  const plainReturns = RETURNS.mushGarden;
  RETURNS.mushGarden = (n) => (dozingIn("mushGarden") ? [] : typeof plainReturns === "function" ? plainReturns(n) : plainReturns || []);
}

// The goal line at home says the roads are open, the first day or two.
{
  const plain = homeGoal;
  sceneGoal("mushHome", () => plain() + (S.flags.roadsOpen && homeState().day < 3 ? " The old map will take you anywhere on the road." : ""));
}

// ---------- checkpoints ----------
{
  const END = { mazeStep: 2, mazeDone: 1, back_weddingWood: 1, bloomOpen: 1, revealed: 1, beamBack: 1, knightFree: 1, orrinAsleep: 1, orrinGone: 1 };
  checkpoint("Home: waking in the armchair (the ending without Nevira)", "mushHome", { ...END, homeOwned: 1, tripped: 1, dozing: 1, wakeIn: "mushHome", roadsOpen: 1 }, ["mallet", "husk"]);
  checkpoint("Home: napping in the garden (the ending with Nevira)", "mushGarden", { ...END, homeOwned: 1, tripped: 1, dozing: 1, wakeIn: "mushGarden", roadsOpen: 1, neviraAlong: 1 }, ["mallet", "husk"]);
  checkpoint("Home: awake, every road open", "mushHome", { ...END, homeOwned: 1, tripped: 1, dozing: 0, roadsOpen: 1, creditsShown: 1 }, ["mallet", "husk"]);
}
