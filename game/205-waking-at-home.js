// 205-waking-at-home.js: after the light (195-inside-the-bloom.js) the dwarf wakes in an armchair by
// the hearth of the toadstool house, with a pipe gone cold in his hand. Sir Wendeline says he dozed
// off. Was it the Eye, or the Green King's pipe-weed? Nobody says. Then the credits.
//
// What this file adds to the house (200-mushroom-home.js builds the rest; this hooks on after it):
//   - the armchair and the pipe. The pipe takes him back inside the phenomenon whenever the player likes;
//   - the waking-up talk (S.flags.dozing is set by the trip and cleared here);
//   - S.flags.roadsOpen, set by the trip: from then on the old map (018-view-map.js) shows every place
//     on the road and can travel to any of them, and has a button for home.
// If he whittled his own pipe on the road (210-dagger-uses.js, S.flags.got_pipe), that is the pipe he wakes with.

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
    const CX = -3.35, CZ = -1.75;
    const chair = group(L, CX, 0, CZ, 0.5, {
      name: "Armchair and pipe", stand: [-2.6, -1.55],
      say: () => [f.got_pipe ? ["", "The armchair by the fire. On its arm, the crooked pipe from the road, and a pouch of the Green King's pipe-weed."]
          : ["", "The armchair by the fire. On its arm, a long clay pipe, and a pouch of the Green King's pipe-weed."],
        { choices: [
          ["Light the pipe and close your eyes", () => [["", "The dwarf sits. He lights the pipe. The smoke goes up in rings, and the rings open like petals."],
            ["Dwarf", "Just the one."],
            () => { homeState().radio.on = false; save(); enterBloom("mushHome"); }]],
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
    L.entries.bloomInside = [-2.6, -1.55];
    const smoke = riser(L, "smoke", 2.2, 0.05, [0xe8e8e0, 0xc8c8d8]);
    const plainUpdate = L.update;
    let puff = 0, afterglow = 0, wakeWait = 0;
    L.update = (t, dt) => {
      plainUpdate(t, dt);
      // (Arriving normally, the waking-up talk starts by itself. Opened here from a save or the debug menu, it starts after a moment.)
      if (f.dozing && !talking() && !busy) { if ((wakeWait += dt) > 1) { wakeWait = 0; say(wakeLines()); } } else wakeWait = 0;
      pipeM.uniforms.uColor.value.setHex(f.got_pipe ? 0x8a5a32 : 0xe8e0d0);
      // For a little while after he wakes the pipe still smokes, and the smoke comes off it in colours.
      if (f.dozing) afterglow = 14;
      afterglow = Math.max(0, afterglow - dt);
      if (afterglow > 0 && (puff -= dt) < 0) { puff = 0.5; const w = bowl.getWorldPosition(new THREE.Vector3()); smoke.spawn(w.x, w.y + 0.08, w.z); }
      smoke.tick(dt, t);
    };
    // ---- waking up ----
    const firstVisit = L.onEnter;
    L.onEnter = () => (S.flags.dozing ? wakeLines() : firstVisit);
    return L;
  };
  RETURNS.mushHome = () => (S.flags.dozing ? wakeLines() : []);
}

// The goal line at home says the roads are open, the first day or two.
{
  const plain = homeGoal;
  sceneGoal("mushHome", () => plain() + (S.flags.roadsOpen && homeState().day < 3 ? " The old map will take you anywhere on the road." : ""));
}

// ---------- checkpoints ----------
{
  const END = { mazeStep: 2, mazeDone: 1, back_weddingWood: 1, bloomOpen: 1, revealed: 1, beamBack: 1, knightFree: 1, orrinAsleep: 1, orrinGone: 1 };
  checkpoint("Home: waking in the armchair (the new ending)", "mushHome", { ...END, homeOwned: 1, tripped: 1, dozing: 1, roadsOpen: 1 }, ["mallet", "husk"]);
  checkpoint("Home: awake, every road open", "mushHome", { ...END, homeOwned: 1, tripped: 1, dozing: 0, roadsOpen: 1, creditsShown: 1 }, ["mallet", "husk"]);
}
