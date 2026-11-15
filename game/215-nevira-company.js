// 215-nevira-company.js: Princess Nevira can travel with the company, if the dwarf asks her to.
//
// This file comes last on purpose, like 210-dagger-uses.js, and edits no chapter. It hooks in from outside:
//   - The invitation. At the top of the belltower (Chapter X), once the balefire is lit, clicking Nevira
//     offers a choice: ask her along (S.flags.neviraAlong) or say goodbye. If he makes for the door to the
//     moors without having answered her, she stops him and the same choice comes up there, once.
//   - Rooms. Every room, when it is built, gets a Nevira of her own that is only shown while
//     S.flags.neviraAlong is set (rooms that already have one, the castle ones and the belltower, are left alone).
//     She follows the dwarf, like the knight does in the fog. In three rooms that would not suit her:
//       hornedMountain (the cliff face: she stands with the wizard on each ledge),
//       weddingWood (the maze that resets everyone's place: she stands by the knight),
//       mountaintop (the battle: she keeps out of the way until Orrin is gone);
//     and in bloomInside, where the dwarf goes in alone, she is not drawn at all.
//   - Talk. NEVIRA_TALK has her lines for each room, with a choice to send her home. She can be asked again at the belltower.
//   - Story. say() is wrapped so a few lines read right when she is along (the Chapter XI opening, "the three of them",
//     "all three of us", the party guests) and so she has a small part in the finale and the ending. NEVIRA_SWAP is the list.
// Every spoken line is a plain ["Speaker", "text"] pair, so voice/make_voices.py records it.

const nevAlong = () => !!S.flags.neviraAlong;
const nevTurn = (() => { const n = {}; return (key, list) => list[(n[key] = (n[key] || 0) + 1) % list.length]; })();

// ---------- what she says in each room ----------
// A function returns her lines for the room as it is now (so it can read the room's own flags).
const NEVIRA_TALK = {
  // ---- the road behind (she has never seen any of it) ----
  tavern: () => [["Nevira", "So this is where it started. It smells of moss and bad decisions. I'd have loved it as a girl."]],
  glassHall: () => [["Nevira", "Glass that sings. Father would have it carted to the palace and locked up. Leave it here, where it's loved."]],
  poppyHill: () => [["Nevira", "Poppies. I'm told you mustn't breathe them. I shall breathe through my sleeve, and look dignified."]],
  caveMouth: () => [["Nevira", "Cold, and everyone inside is a little cross. I know the feeling. I grew up in a castle."]],
  iceCave: () => [["Nevira", "Elves made of ice. I'd offer to shake hands, but I'm fond of mine."]],
  hutWood: () => [["Nevira", "A potion master in a wood. Every court has one. Ours is kept in the east wing, with the windows open."]],
  potionShop: () => [["Nevira", "Please don't touch anything. Nothing in here is labelled, and everything is bubbling."]],
  turnipField: () => [["Nevira", "Turnips that run. I'd like it noted that I'm not surprised. I've seen courtiers do the same."]],
  beetleRoad: () => [["Nevira", "The road the army marched up, to my castle. It looks smaller when nobody's marching."]],
  castleWalls: () => [["Nevira", "My own castle, and I'm the one creeping round it. Again."]],
  castleStair: () => [["Nevira", "The servants' passage. I know every step. The third one creaks, and the fifth one sulks."]],

  // ---- Chapter XI: the moors ----
  fogMoor: () => {
    const f = S.flags;
    if (f.back_fogMoor) return [["Nevira", "By daylight it's a tree and a row of stones. I shall deny I was ever frightened."]];
    if (f.fogLost) return [["Nevira", "That tree again. It's very patient, I'll give it that."]];
    return [["Nevira", "I can't see my own hem. Keep to the stones, dwarf. Somebody set them there on purpose."]];
  },
  fogMoor2: () => [["Nevira", "Trees just happen. Boulders just happen. Only a standing stone is put somewhere on purpose. Like a courtier."]],
  fogMoor3: () => [["Nevira", "A light that waves at you in a bog isn't being friendly. Wait for the moon, dwarf."]],

  // ---- Chapter XII: the raccoons' keep ----
  keepGate: () => [["Nevira", "Giggling. Somebody small is shushing somebody smaller. I like them already."]],
  keep: () => {
    const f = S.flags;
    if (f.back_keep) return [["Nevira", "Ash in the grate, and a raccoon asleep on the spoons. Everybody has somewhere to come back to."]];
    if (f.rested) return [["Nevira", "I slept sitting up, with one hand on my pin. Old habit. Best night I've had in a month."]];
    if (f.raccoonsGone) return [["Nevira", "Sit down. Even princesses run out of road."]];
    return [["Nevira", "Small hands, quick eyes, no manners. I admire them enormously."]];
  },

  // ---- Chapter XIII: the highway, and the spring ----
  highway: () => S.flags.foundSpring ? [["Nevira", "A gate made of brambles, and coins for a signpost. Merchants are cleverer than courtiers. Don't tell the court."]]
    : [["Nevira", "Father taxes this road. He has never once walked on it. I find I like it better than he would."]],
  akalea: () => {
    const f = S.flags;
    if (f.back_akalea) return [["Nevira", "Dusk, and fireflies, and a satyr asleep on a stump. If I were a better liar I'd say I planned it."]];
    if (f.drankAkalea) return [["Nevira", "Folk forget themselves where we're going, she said. I'd rather keep every minute of this."]];
    if (f.springSings) return [["Nevira", "Listen. The water has a voice. Father's fountains only ever gurgled."]];
    return [["Nevira", "A spring that won't sing, and a satyr who can't play. It's the most sensible thing I've heard all week."]];
  },

  bracketTree: () => {
    const f = S.flags;
    if (f.back_bracketTree) return [["Nevira", "A rope tied for Sir Wendeline, and a squirrel snoring on its fortune. This tree has better manners than Court."]];
    if (f.squirrelAsked && !f.squirrelPaid) return [["Nevira", "Small, loud, and sure everything is his. He'd do very well at Court."]];
    return [["Nevira", "A staircase made of mushrooms. Father would have it pruned. I'd have it painted."]];
  },

  // ---- Chapter XIV: the grotto ----
  grottoMouth: () => [["Nevira", "Pale lights, going in and out of the dark as if they were hunting for a lost key. Keep hold of your names."]],
  grotto: () => {
    const f = S.flags;
    if (f.back_grotto) return [["Nevira", "Quiet. Warm light. One little one stayed behind. I'd stay too, if the road would let me."]];
    if (f.soulsFreed) return [["Nevira", "Three names, back where they belong. I'm holding mine very tight."]];
    return [["Nevira", "I don't like it here. Everyone has lost something. Keep your names close, dwarf."]];
  },

  // ---- Chapter XV: the jealous village ----
  village: () => {
    const f = S.flags;
    if (f.back_village) return [["Nevira", "Pie, and nobody glaring. It's a different village, wearing this one's clothes."]];
    if (f.villageCured) return [["Nevira", "The green's gone out of their eyes. Jealousy is such a miserable thing to catch, and so easy."]];
    return [["Nevira", "Everybody wants what somebody else has. Father calls that the court."]];
  },

  // ---- Chapter XVI: the wedding ----
  weddingWood: () => S.flags.back_weddingWood
    ? [["Nevira", "Lanterns along one plain path. It was always that simple. The fog just wanted us to think it wasn't."]]
    : [["Nevira", "A wood that loops is a wood with opinions. I've had worse hosts."]],
  greenHall: () => [["Nevira", "I've been to a hundred weddings. This is the first with moss."]],

  // ---- Chapter XVII: Horned Mountain ----
  hornedMountain: () => {
    const f = S.flags;
    if (f.back_hornedMountain) return [["Nevira", "Morning, goats, and a view. I didn't look on the way up either."]];
    if (f.climbDone) return [["Nevira", "From down here the Eye is a very small red coin. I hope it's worth the climb."]];
    if (f.climb1) return [["Nevira", "Orrin hasn't once been out of breath on this mountain. I notice things like that. It's probably nothing."]];
    return [["Nevira", "Up that. And I thought the belltower was rude."]];
  },

  // ---- Chapter XVIII: the Eye ----
  mountaintop: () => {
    const f = S.flags;
    if (f.orrinGone) return [["Nevira", "He never once got out of breath. I should have asked why."]];
    if (f.revealed) return [["Nevira", "Do whatever it is you do, dwarf! I'll be here, being useful at a distance."]];
    return [["Nevira", "A bud in a crown of fire, waiting for us. I don't like waiting things."]];
  },

  // ---- home ----
  mushHome: () => [["Nevira", "A round room with a round door, and nothing trying to kill me. I could get used to this."]],
  mushGarden: () => [["Nevira", "You grow things on purpose, and they stay where you put them? What a marvellous country."]],
};
// Anywhere else, in turn.
const NEVIRA_DEFAULTS = [
  [["Nevira", "Stay close. I know the way. Roughly."]],
  [["Nevira", "I've never been here. It's much nicer than a castle, and much less safe."]],
  [["Nevira", "If anything bites, tell me, and I'll stab it."]],
  [["Nevira", "Walking is so much better than being rescued. I can't recommend it enough."]],
];

// Using an item on her.
const NEVIRA_USES = {
  sharpKnife: [["Nevira", "Mine is smaller and prettier. Yours has a tavern in it. I can smell it."]],
  hairpin: [["Nevira", "That's my hairpin. Keep it. Just not in my eye."]],
  mallet: [["Nevira", "Don't you dare tap me. I'd ring like a bell, and I've had enough of those."]],
  husk: [["Nevira", "If you put that on, I shall pretend I have never met you."]],
  map: [["Nevira", "Roads, all the way to a red eye. Father's mapmakers only ever drew castles. This is better."]],
  springWater: [["Nevira", "No, thank you. I'd like to remember my own name today."]],
};
const NEVIRA_ANY = [
  [["Nevira", "I'm sure it's very useful. To somebody."]],
  [["Nevira", "Is that for me? No? Good."]],
  [["Nevira", "Put it away, dwarf. I can see you thinking about it."]],
];

// ---------- asking her along, and sending her home ----------
const nevSay = (lv) => () => {
  const room = (NEVIRA_TALK[lv.id] || (() => nevTurn("def", NEVIRA_DEFAULTS)))();
  const battle = lv.id === "mountaintop" && S.flags.revealed && !S.flags.orrinGone;
  if (battle) return room;
  return [...room, { choices: [
    ["Carry on", () => []],
    ["Go home, Princess. This isn't your road.", () => sendHome(lv)],
  ] }];
};
function nevSendLines(lv, stays) {
  return [["Dwarf", "Go home, Princess. This isn't your road."],
    ["Nevira", "Hm. A little rude, and quite right. Mine is a castle with the doors still on."],
    ["Nevira", "Mind yourselves, the lot of you. I'd hate to have to rescue anyone twice."],
    stays ? ["", "Princess Nevira goes to stand by the fire, and keeps an eye on the road."]
      : ["", "Princess Nevira turns back the way they came, skirts in one fist, and is soon out of sight."],
    () => nevLeave(lv)];
}
function sendHome(lv) { return nevSendLines(lv, false); }
function nevLeave(lv) {
  S.flags.neviraAlong = false; S.flags.neviraSentHome = true; save();
  const c = lv.nevira;
  if (!c) return;
  if (c.mode !== "follow") { c.leaving = 0; return; }
  c.leaving = 1; c.follow = null;
  c.target = new THREE.Vector2(lv.walk[0], c.pos.y); c.onArrive = () => { c.leaving = 0; };
  setTimeout(() => { c.leaving = 0; }, 7000);
}

// The belltower: her own Nevira there is the one who invites. (Talking to her before the fire is lit is the tower's own business.)
const NEVIRA_ASK = [
  ["Dwarf", "Come with us, Princess. The road is long, and probably dreadful."],
  ["Nevira", "My people will come to the fire. They don't need me to watch it burn."],
  ["Nevira", "Dreadful is fine. I've had a lifetime of nice. Lead on."],
  ["Sir Wendeline", "A princess in the company! I shall have to mind my language."],
  ["Nevira", "Don't, on my account. I've sat through Council."],
  () => { S.flags.neviraAlong = true; S.flags.neviraSentHome = false; S.flags.neviraDecided = true; save(); },
  ["", "Princess Nevira falls in beside the dwarf. She is coming too."]];
const NEVIRA_BYE = [
  ["Dwarf", "Goodbye, Nevira. Thank you for the key. And the pin."],
  ["Nevira", "Thank you for the fire. Go safely, dwarf. Make the road interesting."],
  () => { S.flags.neviraDecided = true; save(); }];
// Leaving by the door to the moors without a word to her: she speaks up, once, so the choice can't be missed.
// (S.flags.neviraDecided: he has answered her, one way or the other.)
const NEVIRA_AT_DOOR = [
  ["Nevira", "Off already, dwarf? Without a word to the princess who lent you her hairpin?"]];
function belltowerNevira(lv, hot, plainRun, doorHot) {
  if (doorHot && doorHot.go) {
    const through = () => goLevel(doorHot.go, lv.id);
    doorHot.run = () => {
      if (nevAlong() || S.flags.neviraDecided || S.flags.neviraSentHome) return through();
      say([...NEVIRA_AT_DOOR, { choices: [
        ["Come with us, Princess", () => [...NEVIRA_ASK, through]],
        ["Say goodbye", () => [...NEVIRA_BYE, through]],
      ] }]);
    };
  }
  hot.run = () => {
    if (!S.flags.beaconLit || !doorHot || !doorHot.show()) return plainRun();   // still climbing, or the fire not yet lit
    if (nevAlong()) {
      const room = nevTurn("bell", [
        [["Nevira", "They saw it. I think the whole country saw it. Whenever you're ready, dwarf."]],
        [["Nevira", "I'll keep one eye on the fire and one on the road. Lead on."]]]);
      return say([...room, { choices: [
        ["Carry on", () => []],
        ["Go home, Princess. This isn't your road.", () => nevSendLines(lv, true)],
      ] }]);
    }
    return say([S.flags.neviraSentHome ? ["Nevira", "Back so soon? I've barely started barring the door."] : ["Nevira", "They saw it. I think the whole country saw it."],
      { choices: [
        ["Come with us, Princess", () => NEVIRA_ASK],
        ["Say goodbye", () => NEVIRA_BYE],
      ] }]);
  };
}

// ---------- putting her in a room ----------
// Who stands where: "follow" (the default), "beside" (stays with one of the others), "wait" (keeps out of a battle), "none".
function nevMode(lv) {
  if (lv.id === "bloomInside") return "none";
  if (lv.id === "hornedMountain" || lv.id === "weddingWood") return "beside";
  return "follow";
}
const nevInBattle = (lv) => lv.id === "mountaintop" && !!S.flags.revealed && !S.flags.orrinGone;
// A free spot near (x, z): inside the walkable floor, clear of solids and of the others.
function nevSpot(lv, x, z, self) {
  const act = lv.solids && lv.solids.length ? activeSolids(lv) : [];
  const offs = [[-0.9, 0.5], [-1.2, -0.3], [0.9, 0.5], [-0.5, 1.0], [1.2, -0.3], [0, 1.1], [-1.8, 0.6], [1.8, 0.6], [-1.4, 1.2], [1.4, 1.2], [-2.4, 0.2], [2.4, 0.2]];
  const others = lv.chars.filter((c) => c !== self && c.root.visible !== false);
  let first = null;
  for (const [dx, dz] of offs) {
    const q = clampWalkIn(lv, x + dx, z + dz);
    if (Math.hypot(q.x - (x + dx), q.y - (z + dz)) > 0.05) continue;
    if (!first) first = q;
    if (q.x < lv.walk[0] + 0.9 || q.x > lv.walk[1] - 0.9) continue;   // not out at the very edge of the picture
    if (act.length && hitsSolid(act, q.x, q.y)) continue;
    if (others.some((c) => Math.hypot(c.pos.x - q.x, c.pos.y - q.y) < 0.9)) continue;
    return q;
  }
  return first || clampWalkIn(lv, x - 0.9, z + 0.5);
}
function clampWalkIn(lv, x, z) {
  const w = lv.walk || [-9, 9, -9, 9];
  return new THREE.Vector2(Math.max(w[0], Math.min(w[1], x)), Math.max(w[2], Math.min(w[3], z)));
}
function addNevira(lv) {
  const mode = nevMode(lv);
  if (mode === "none") return;
  const start = lv.start || [0, 1];
  const at = nevSpot(lv, start[0], start[1], null);
  const c = neviraFollows(lv, at.x, at.y, nevSay(lv), new Proxy({}, {
    get: (t, k) => typeof k === "string" && ITEMS[k] ? () => NEVIRA_USES[k] || nevTurn("any", NEVIRA_ANY) : undefined,
  }));
  lv.nevira = c; c.mode = mode; c.leaving = 0;
  const hot = c.body.userData.hot;
  const shown = () => nevAlong() || c.leaving > 0;
  c.show = shown; hot.show = shown;
  // The engine's own follow stands every follower on the same spot behind the dwarf, so she overlaps the knight and wizard.
  // Instead she is sent each time to a free spot near him (nevSpot), which keeps her clear of the others.
  let own;
  Object.defineProperty(c, "follow", { configurable: true, get: () => own !== undefined ? own : null, set: (v) => { own = v; } });
  // Walk up to wherever she is now.
  let anchor = null;
  if (mode === "beside") {
    const key = lv.id === "hornedMountain" ? "wizard" : "knight", dx = lv.id === "hornedMountain" ? 0.9 : -0.9;
    anchor = lv.chars.find((q) => q.key === key);
    if (anchor) {
      const prev = lv.update;
      lv.update = (t, dt) => {
        if (prev) prev(t, dt);
        const p = anchor.pos;
        c.pos.set(p.x + dx, p.y + (lv.id === "weddingWood" ? 0.15 : 0));
        c.target = null; c.yOff = anchor.yOff || 0; c.face = anchor.face === 1 ? -1 : 1;
      };
    }
  }
  if (mode === "follow") {
    const prev = lv.update; let waiting = false, goal = null;
    lv.update = (t, dt) => {
      if (prev) prev(t, dt);
      const pl = lv.player;
      if (!pl || !nevAlong() || c.leaving) return;
      if (nevInBattle(lv)) {   // the battle on the mountaintop: she waits at the left edge
        if (!waiting) { waiting = true; c.target = clampWalkIn(lv, -3.7, 1.7); goal = null; }
        return;
      }
      waiting = false;
      const far = Math.hypot(c.pos.x - pl.pos.x, c.pos.y - pl.pos.y);
      const crowded = lv.chars.some((o) => o !== c && o !== pl && o.root.visible && Math.hypot(o.pos.x - c.pos.x, o.pos.y - c.pos.y) < 0.55);
      const stale = goal && Math.hypot(goal.x - pl.pos.x, goal.y - pl.pos.y) > 1.8;
      if ((!c.target && (far > 1.4 || (crowded && far < 3))) || stale) { goal = nevSpot(lv, pl.pos.x, pl.pos.y, c); c.target = goal; }
      c.speed = 2.7;
    };
  }
  Object.defineProperty(hot, "stand", {
    configurable: true,
    get: () => {
      if (anchor) { const ah = anchor.body.userData.hot; if (ah && ah.stand) return ah.stand; }
      return [Math.max(lv.walk[0], Math.min(lv.walk[1], c.pos.x + 0.8)), Math.max(lv.walk[2], Math.min(lv.walk[3], c.pos.y + 0.3))];
    },
  });
}
// She is put near the dwarf when he arrives (the engine stands followers in a row, which can be off the floor).
function placeNevira() {
  if (!L || !L.nevira || !L.player || !nevAlong() || L.nevira.mode !== "follow" || nevInBattle(L)) return;
  const c = L.nevira, p = L.player.pos, q = nevSpot(L, p.x, p.y, c);
  c.pos.set(q.x, q.y); c.target = null; c.route = null; c.navT = null;
}
{
  const plainGoLevel = goLevel;
  goLevel = function (id, from) {
    const before = L && L.id, r = plainGoLevel(id, from);
    if (before !== id) setTimeout(placeNevira, 290);
    return r;
  };
}

// ---------- hook every room ----------
Object.keys(LV).forEach((id) => {
  const make = LV[id];
  LV[id] = () => {
    const lv = make();
    const own = lv.chars.find((c) => c.speaker === "Nevira");
    if (own) {
      if (id === "belltower") {
        const hot = own.body.userData.hot, door = lv.hots.map((o) => o.userData.hot).find((h) => h.name === "Door to the moors");
        belltowerNevira(lv, hot, hot.run, door);
      }
    } else if (id !== "stormWood") addNevira(lv);
    return lv;
  };
});

// ---------- lines that read differently when she is along ----------
// [the line as the chapters write it, what is said instead]. Only while S.flags.neviraAlong is set. (A line can be kept and added to.)
const NEVIRA_SWAP = [
  // Chapter XI: she does not stay behind
  [["", "Nevira stays to bar the tower door. Her people will come to the fire."],
    [["", "Nevira runs beside him, skirts in both fists. Her people will come to the fire without her."]]],
  // Chapter XII: round the fire
  [["", "The three of them sit round it. Boots off. Socks steaming."],
    [["", "The four of them sit round it. Boots off. Socks steaming. Nevira keeps hers on, and says nothing about the rest."]]],
  [["Orrin", "Sleep, both of you. I'll keep watch. I always do."],
    [["Orrin", "Sleep, all of you. I'll keep watch. I always do."]]],
  [["", "Wendeline is asleep first, still in her armour. She snores like a kettle."],
    [["", "Wendeline is asleep first, still in her armour. She snores like a kettle."],
      ["", "Nevira is asleep second, sitting bolt upright, one hand on her hairpin."]]],
  // Chapter XVIII: the top of the mountain
  [["Sir Wendeline", "We made it. All three of us. I can hardly believe it."],
    [["Sir Wendeline", "We made it. All four of us. I can hardly believe it."]]],
  [["Orrin", "Sit, sir knight. Stay. Good knight."],
    [["Orrin", "Sit, sir knight. Stay. Good knight."], ["Nevira", "Sir Wendeline! Orrin, whatever you're doing, stop it!"]]],
  [["", "With no magic left to hold him together, the old wizard crumbles into grey dust, and the mountain wind carries him away."],
    [["", "With no magic left to hold him together, the old wizard crumbles into grey dust, and the mountain wind carries him away."],
      ["Nevira", "Well. I won't pretend to be sorry. But I'd have liked to know why."]]],
  [["Sir Wendeline", "Go on, friend. It opened for you. I'll mind the mountain."],
    [["Sir Wendeline", "Go on, friend. It opened for you. I'll mind the mountain."], ["Nevira", "Go on. I'll hold the door. It's what I'm for."]]],
  // The toadstool house
  [["Sir Wendeline", "Nevira is redecorating the castle. No mirrors this time. She's asked for four poppies."],
    [["Sir Wendeline", "Nevira says the castle wants redecorating. No mirrors this time. She's asked for four poppies."]]],
  [["", "Nevira, with a pie. The Green King and his bride, with a bigger pie. Old Moss, with a barrel. The frog, with his fiddle."],
    [["", "Nevira has brought a pie. She won't say where she was hiding it. Then the Green King and his bride, with a bigger pie. Old Moss, with a barrel. The frog, with his fiddle."]]],
  [["Sir Wendeline", "Does it matter? You're home."],
    [["Sir Wendeline", "Does it matter? You're home."], ["Nevira", "It doesn't. But I'm confiscating the pipe-weed. For safety."]]],
];
{
  const plainSay = say;
  const key = (l) => l[0] + "\u0000" + l[1];
  const swaps = new Map(NEVIRA_SWAP.map(([a, b]) => [key(a), b]));
  say = function (list) {
    if (!nevAlong()) return plainSay(list);
    const out = [];
    list.forEach((l) => {
      if (Array.isArray(l) && l.length === 2 && typeof l[0] === "string" && typeof l[1] === "string" && swaps.has(key(l))) out.push(...swaps.get(key(l)));
      else out.push(l);
    });
    return plainSay(out);
  };
}

// ---------- debug checkpoints ----------
{
  const tower = { towerHalf: 1, towerTop: 1, shutterShut: 1, got_hairpin: 1, sparked: 1, beaconLit: 1, cutDone: 1, neviraAlong: 1 };
  checkpoint("Ch XI: Nevira comes along", "fogMoor", { ...tower }, ["mallet", "husk", "hairpin"]);
  checkpoint("Ch XIV: Nevira in the grotto", "grotto", { ...tower, ...GROTTO_FREE, soulsFreed: 1, in_grotto: 1 }, [...GROTTO_BASE, "hairpin"]);
}
