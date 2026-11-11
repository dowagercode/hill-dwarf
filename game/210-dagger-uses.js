// 210-dagger-uses.js: the dagger from the tavern table is kept after it has scraped the map clean,
// and can be tried on things all along the road.
//
// This file comes last on purpose. It never edits a chapter: when a room is built, it looks through
// the room's clickable things and gives each one named below a `use.sharpKnife` reaction (unless the
// chapter already has its own). So a chapter can be rebuilt without touching this file, and a name
// that no longer exists simply does nothing.
//
// Most uses are for fun. Three do something:
//   - the rope on the castle walls (Chapter IX): the dwarf can cut it himself, instead of Nevira's hairpin;
//   - the balefire (Chapter X): his own steel strikes the flint just as well;
//   - a dead tree on the moor, or the hollow stump in the Tangled Wood: he whittles a pipe (item "pipe"),
//     which is the pipe he wakes up holding at the very end (200-mushroom-home.js);
//   - the table in the toadstool house: he can leave the dagger standing in it, as it stood in the tavern.

const DAGGER = "sharpKnife";
Object.assign(ITEMS, {
  pipe: ["🪈", "Whittled pipe"],
});

// Things the dwarf keeps: put back into the drawer for saves (and debug checkpoints) from before they were kept.
function keepThings() {
  const f = S.flags;
  if (f.mapClean && !f.daggerInTable && !has(DAGGER)) S.items.push(DAGGER);
  if (f.got_wetScarf && !f.scarfOn && !has("wetScarf")) S.items.push("wetScarf");
}
{
  const plainGoLevel = goLevel;
  goLevel = function (id, from) { keepThings(); return plainGoLevel(id, from); };
}

// One of several answers, in turn.
const daggerTurn = (() => { const n = {}; return (key, list) => list[(n[key] = (n[key] || 0) + 1) % list.length]; })();
const daggerIs = (who, text) => (l) => Array.isArray(l) && l[0] === who && l[1].startsWith(text);

// Whittling the pipe (once), from a dead tree or from Gerald the stump.
function whittlePipe(first, again) {
  if (S.flags.got_pipe) return again;
  return [...first,
    ["", "He whittles as he goes: a bowl, a stem, a hole down the middle. A pipe. Small, crooked, and his own."],
    ...take("pipe"),
    ["Dwarf", "Nothing to put in it yet. But a dwarf with a pipe is never really lost."]];
}

// "room/Name of the thing" (or "*/Name" for any room; a name ending in * matches the start). Each gives the lines.
const DAGGER_USES = {
  // ---- the company, anywhere ----
  "*/Sir Wendeline": () => daggerTurn("w", [
    [["Sir Wendeline", "A good little blade, friend. Keep it sharp, and keep it away from my elbow."]],
    [["Sir Wendeline", "Mine is longer. I only mention it."]],
    [["Sir Wendeline", "From the tavern table? And they say dwarves never steal."], ["Dwarf", "It was stuck. I unstuck it."]]]),
  "*/Orrin": () => S.flags.revealed && !S.flags.orrinGone
    ? [["", "The dwarf goes for Orrin with the tavern dagger. The blade stops a hand's width from his robe, as if the air had gone thick."],
      ["Orrin", "Three hundred years, little dwarf. I have been stabbed by experts."]]
    : daggerTurn("o", [
      [["Orrin", "Point that somewhere else, dwarf. Wizards remember."]],
      [["Orrin", "A table knife with ideas above its station. Put it away."]]]),
  "*/Princess Nevira": () => [["Nevira", "You carry a table knife into a castle? Father's cooks would faint."]],

  // ---- Chapter I: the tavern ----
  "tavern/Old Moss": () => [["Old Moss", "That's the one from the far table. Ten years it stood there doing nothing. Keep it."], ["Old Moss", "It's on your tab."]],
  "tavern/Far table": () => [["", "The dwarf thinks about stabbing it back where he found it."],
    ["Dwarf", "No. You've done ten years in that table. You're coming with me."]],
  "tavern/Hearth": () => [["", "The dwarf toasts a heel of bread on the point of the dagger. It tastes of smoke and moss."]],
  "tavern/Bar": () => [["Old Moss", "Carve your name in my bar and I'll carve the price into your tab."]],
  "tavern/Dartboard": () => [["", "The dwarf throws the dagger. It turns over twice and thuds in, a finger's width from the middle."],
    ["Old Moss", "Darts, I said. Darts! That's a hole I'll have to explain."],
    ["", "The dwarf pulls it out again, and pats the board."]],

  // ---- Chapter II: the glass columns ----
  "glassHall/Column with *": () => [() => { try { ringGlass(1319); } catch {} },
    ["", "The dwarf taps the flat of the blade on the glass. A thin, high note, like a wet finger on a cup."],
    ["Orrin", "Gently. Those are older than your grandmother's grandmother."]],
  "glassHall/Cracked column": () => [["Dwarf", "A blade in that crack and the whole column goes. No. Something with a softer voice."]],
  "glassHall/Waymark cairn": () => [["", "The dwarf scratches a small mark on the lowest stone, the way dwarves do: I was here, the road is good."]],
  "glassHall/Old dwarves in the glass light": () => [["", "The dwarf holds up the dagger. In the glass, the old dwarves lean in to look, and one of them shakes his head at the edge."],
    ["Dwarf", "Everyone's a critic."]],

  // ---- Chapter III: the poppy hill ----
  "poppyHill/Standing stone": () => S.flags.stoneDagger ? [["Dwarf", "One dagger is plenty. He's only little."]]
    : [["", "Under the carved dwarf, the hill dwarf scratches one more thing: a very small dagger."], flag("stoneDagger"), ["Dwarf", "Now he's properly dressed."]],
  "poppyHill/Sleeping sheep": () => [["", "The dwarf trims a tuft of wool off the sheep and stuffs it in his ears. The snoring gets quieter. Nothing else changes."]],
  "poppyHill/Brook": () => [["", "The dwarf rinses the blade in the brook. For a moment the water runs the colour of tavern moss."]],

  // ---- Chapter IV: the ice caves ----
  "*/Icicles": () => [["", "The dwarf slices the tip off an icicle and sucks on it. It tastes of cold, and faintly of beetle."],
    ["Dwarf", "Should have picked the one with the leaf."]],
  "*/Slab of ice": () => [["", "The dwarf scratches at the slab. The blade skates off without leaving a mark."],
    ["Dwarf", "Harder than it looks. Like most cold people."]],
  "*/Ice elf": () => [["Ice elf", "Steel. Warm from your belt. Keep it away from the walls."]],

  // ---- Chapter V: the potion master ----
  "*/Master Thistlebone": () => [["Master Thistlebone", "A blade! Good for stirring. Bad for licking afterwards. Ask me how I know. Hee."]],
  "*/Cauldron": () => [["", "The dwarf dips the tip of the dagger in the brew. It comes out clean, shiny, and slightly shorter."],
    ["Dwarf", "I'm sure it was always that length."]],
  "*/Honey": () => [["", "The dwarf scoops honey onto the flat of the blade and eats it off the edge, carefully."],
    ["Master Thistlebone", "That's for potions! Is it good?"]],
  "*/Turnip patch": () => [["Dwarf", "No. I've a feeling these ones would take it personally."]],
  "*/Workbench": () => [["", "The dwarf adds his own notch to the edge of the workbench, next to a hundred years of others."]],

  // ---- Chapter VI: the turnip field ----
  "turnipField/Turnip": () => [["Turnip", "A knife! He's got a knife! Legs, everyone! Use your legs!"]],
  "turnipField/Turnip sprout": () => [["Dwarf", "Too small to peel. Give it a week. Or a potion."]],
  "turnipField/Scarecrow": () => [["", "The dwarf cuts a loose thread off the scarecrow's coat. The stitched frown doesn't change, but it looks tidier."]],

  // ---- Chapter VII: the beetle road ----
  "beetleRoad/Beetle-shelled soldier": () => [["", "The dwarf tries the point against a passing shell. It skids off like a spoon off a cauldron."],
    ["Dwarf", "Right. Not that way, then."]],
  "beetleRoad/Empty shell": () => [["", "The dwarf scrapes the inside of the shell with the dagger. It still smells like a cellar. A cleaner cellar."]],

  // ---- Chapter VIII: the castle ----
  "*/Washing line": () => [["Dwarf", "Cut the line and every sheet lands in the mud. The washerwomen have had a bad enough day."]],
  "*/Coal pile": () => [["", "The dwarf pokes the coal with the dagger. Now he has a black dagger. He wipes it on his cloak. Now he has a black cloak."]],
  "*/Old woodcut": () => [["Dwarf", "No. You don't cut a woodcut. It's been cut once already."]],
  "*/Cursed mirror": () => [["", "In the mirror, the dwarf's reflection is holding a much bigger dagger. Jewelled. It looks very pleased with itself."],
    ["Dwarf", "Mine's got a better story."]],

  // ---- Chapter IX: the castle walls. The dwarf's own blade cuts the rope as well as a hairpin does. ----
  "rainCamp/Rope": (hot) => {
    if (!S.flags.unlocked) return [["Dwarf", "I could cut it. But why would I? It's only a tarp."], ["Nevira", "I'd leave it, for now."]];
    const lines = hot.say(), a = lines.findIndex(daggerIs("Nevira", "Allow me.")), b = lines.findIndex(daggerIs("Nevira", "Mostly."));
    if (a < 0 || b < a) return lines;
    return [...lines.slice(0, a),
      ["", "So he draws the old tavern dagger, sets the edge to the rope, and saws."],
      ["Nevira", "I was about to offer you my hairpin."],
      ["Dwarf", "Your what?"],
      ["Nevira", "Never mind. Later."],
      ["", "The rope parts. The tarp tips, and a whole night's rain comes down on the big brazier."],
      ...lines.slice(b + 2)];
  },

  // ---- Chapter X: the belltower. Flint wants steel, and he has had steel in his belt since Chapter I. ----
  "belltower/Balefire": (hot) => (hot.use.hairpin ? hot.use.hairpin() : hot.say()).map((l) =>
    daggerIs("", "The dwarf cracks his flint along the back of the hairpin.")(l)
      ? ["", "The dwarf cracks his flint along the back of the old tavern dagger. Sparks leap, sting the pitch, and sink in."] : l),
  "belltower/The great bell": () => [["", "The dwarf taps the bell with the pommel. A small, round note climbs out of it and rolls away over the roofs."]],

  // ---- Chapter XI: the moor ----
  "*/Dead tree": () => whittlePipe([["", "The dwarf cuts a knuckle of dead wood from the lowest branch. The tree doesn't seem to mind. It has others."]],
    [["Dwarf", "One pipe's enough. Leave him his other branches."]]),
  "*/Moon": () => [["", "The dwarf holds the blade up. The moon runs along its edge like a drop of milk."]],

  // ---- Chapter XII: the raccoons' keep ----
  "*/Raccoon bandit": () => [["Raccoon bandit", "Shiny! Give it! No? What if I just hold it? No? What if you close your eyes?"]],
  "*/Pile of loot": () => [["", "The dwarf stirs the loot with the point of his dagger. Under the spoons there are more spoons."]],
  "*/Polished shield": () => [["", "The dwarf checks his teeth in the shield, and picks them with the dagger. Grandmother would have a word."]],
  "keep/The fire": () => [["", "The dwarf toasts a crust on the dagger over the bandits' fire. Stolen fire toasts the same as any other."]],

  // ---- Chapter XIII: the spring ----
  "akalea/Reeds": () => [["", "The dwarf cuts one reed, trims it, and blows. It makes a noise like a duck with a cold."],
    ["Satyr", "Ha! Keep the knife, friend. Leave the piping to me."]],
  "akalea/Statue": () => [["Dwarf", "No. A thousand hands have rubbed her smooth. She doesn't need one dwarf scratching his name."]],
  "akalea/Ring of mushrooms": () => [["Dwarf", "Never cut a mushroom ring. Grandmother was very clear. She never said why, which is worse."]],
  "akalea/Coins under the water": () => [["", "The dwarf fishes for a coin with the tip of the dagger. The coin slides away, as if it had somewhere to be."]],

  // ---- Chapter XIV: the grotto ----
  "*/Old Pell": () => [["", "Old Pell looks at the dagger for a long time, the way you look at a word you used to know."]],
  "*/Stalagmite": () => [["", "The dwarf taps the stalagmite with the dagger. Tink. A thousand years of dripping, and it sounds like a teaspoon."]],
  "*/Milestone": () => [["", "The dwarf scrapes the lichen off the milestone, strip by strip, as gently as a barber. Old habits."],
    ["Dwarf", "Still can't read it. But it's a clean can't-read-it."]],

  // ---- Chapter XV: the village ----
  "village/Villager": () => S.flags.villageCured ? [["Villager", "Nice knife. I mean it. I'm happy for you. That's new."]]
    : [["Villager", "Why does the dwarf get a dagger? I never get a dagger!"]],
  "village/Peddler": () => [["Peddler", "A fine blade, sir! I'll give you three envious glances for it. No? Four?"]],
  "village/Table of pies": () => [["", "The dwarf cuts himself a fair slice of pie. Then a second fair slice, in case the first one was unfair."]],
  "village/Village well": () => [["", "The dwarf drops a pebble down the well instead. The dagger stays in his belt. He's not daft."]],

  // ---- Chapter XVI: the Green King's wood and hall ----
  "weddingWood/Hollow stump": () => whittlePipe([["", "The dwarf cuts a knuckle of root from the lightning-split stump."], ["Dwarf", "Sorry, Gerald. You won't miss it."]],
    [["Dwarf", "No more off Gerald. He's given enough."]]),
  "weddingWood/Green ribbon": () => [["Dwarf", "Cut the ribbon and the next guest walks into a bog. Leave it."]],
  "weddingWood/Frog in a hat": () => [["Frog", "Whoa! I'm a guest! Check the list! I'm on the list!"]],
  "greenHall/Wedding feast": () => [["", "The dwarf carves the roast boar, since nobody else is doing it properly. Thin slices. Against the grain."],
    ["Green King", "At last! A guest with a skill!"]],
  "greenHall/Green King": () => [["Green King", "A blade at my wedding? Splendid! Cut the cake! Cut the cheese! Cut the speeches short!"]],
  "greenHall/The bride": () => [["The bride", "Put it away, dear. I've had quite enough of sharp things in forests."]],

  // ---- Chapter XVII: Horned Mountain ----
  "hornedMountain/Mountain goat": () => [["", "The goat looks at the dagger. Then at the dwarf. Then she eats a thistle, to show how worried she is."]],
  "hornedMountain/Ram": () => [["", "The ram lowers his horns. The dwarf lowers his dagger. They agree to leave it there."]],
  "hornedMountain/Sir Wendeline's rope": () => [["Sir Wendeline", "Friend. That is the rope. We are on the rope. Put the knife away."]],
  "hornedMountain/The red Eye": () => [["", "The dwarf holds up the blade. Far above, the red light catches in it, and for a moment the dagger looks back."]],

  // ---- Chapter XVIII: the mountaintop ----
  "mountaintop/Bloominglightmatter": () => [["", "The dwarf holds the old tavern dagger up to the Eye. In the blade there is a small red flower of light, no bigger than a thumbnail."],
    ["Dwarf", "From a tavern table to this. You've come up in the world, little knife."]],

  // ---- home ----
  "mushHome/Table": () => [["", "The dwarf drives the dagger point-down into his own table, and leaves it standing there."],
    () => { remove(DAGGER); S.flags.daggerInTable = true; save(); },
    ["Dwarf", "Every proper house needs one. Now it's a proper house."],
    ["Sir Wendeline", "Old Moss would be proud. Or he'd send a bill."]],
  "mushGarden/Scarecrow": () => [["", "The dwarf gives the scarecrow the dagger to hold, steps back, and looks. Then he takes it away again."],
    ["Dwarf", "Too much. The crows would never come back, and I'd miss them."]],
};

// A small dagger, point down (the one from the tavern table, cleaned up). Returns its group.
function daggerModel(L, parent, s = 1) {
  const g = new THREE.Group(); g.scale.setScalar(s); g.rotation.set(0.1, -0.5, -0.2); parent.add(g);
  const bs = new THREE.Shape(); bs.moveTo(0, -0.03); bs.lineTo(0.05, 0.1); bs.lineTo(0.05, 0.3); bs.lineTo(-0.05, 0.3); bs.lineTo(-0.05, 0.1); bs.closePath();
  const bg = new THREE.ExtrudeGeometry(bs, { depth: 0.02, bevelEnabled: false }); bg.translate(0, 0, -0.01);
  put(L, bg, mat({ color: 0xd8dce4 }), 0, 0, 0, 0, null, g);                         // bright blade
  put(L, boxG(0.17, 0.04, 0.06), mat({ color: 0x8a7258 }), 0, 0.3, 0, 0, null, g);    // crossguard
  put(L, boxG(0.06, 0.16, 0.055), mat({ color: 0x4a2c14 }), 0, 0.34, 0, 0, null, g);  // grip
  put(L, boxG(0.085, 0.045, 0.07), mat({ color: 0x6a5a48 }), 0, 0.5, 0, 0, null, g);  // pommel
  return g;
}

// Extra set-up for a room, after it is built.
const DAGGER_ROOMS = {
  // The dagger standing in the dwarf's own table, once he has left it there. Click it to take it back.
  mushHome(lv) {
    const stuck = group(lv, -0.42, 0.73, -0.05, 0, {
      name: "Dagger in the table", show: () => !!S.flags.daggerInTable, stand: [-0.7, 0.55],
      say: () => [["", "A good tug, and it's back in his belt."], () => { S.flags.daggerInTable = false; add(DAGGER); }, ["Dwarf", "Come on, then. One more walk."]],
    });
    daggerModel(lv, stuck, 0.9);
  },
  // Flint wants steel: with the dagger in his belt, the dwarf no longer says he has none.
  belltower(lv) {
    const fire = lv.hots.map((o) => o.userData.hot).find((h) => h.name === "Balefire");
    if (!fire || typeof fire.say !== "function") return;
    const plain = fire.say;
    fire.say = () => {
      const lines = plain();
      return has(DAGGER) ? lines.map((l) => daggerIs("Dwarf", "Flint wants steel. I haven't got any.")(l)
        ? ["Dwarf", "Flint wants steel. And there's been steel in my belt since the tavern."] : l) : lines;
    };
  },
};

// Hook every room: after it is built, hang the dagger uses on its things.
Object.keys(LV).forEach((id) => {
  const make = LV[id];
  LV[id] = () => {
    const lv = make();
    lv.hots.forEach((o) => {
      const hot = o.userData.hot, name = hot && hot.name;
      if (!name) return;
      const find = (room) => Object.keys(DAGGER_USES).find((k) => {
        const [r, n] = [k.slice(0, k.indexOf("/")), k.slice(k.indexOf("/") + 1)];
        return r === room && (n.endsWith("*") ? name.startsWith(n.slice(0, -1)) : n === name);
      });
      const key = find(id) || find("*");
      if (!key) return;
      const d = Object.getOwnPropertyDescriptor(hot, "use");
      if (d && (d.get || !d.writable && !d.value)) return;      // a chapter that works its uses out as it goes: leave it be
      if (!hot.use) hot.use = {};
      if (hot.use[DAGGER]) return;                              // the chapter has its own answer
      hot.use[DAGGER] = () => DAGGER_USES[key](hot, lv);
    });
    if (DAGGER_ROOMS[id]) DAGGER_ROOMS[id](lv);
    return lv;
  };
});
