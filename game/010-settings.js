// 10-settings.js: everything about the story that isn't a room.
// Hill Dwarf: one chapter per song on the album (chapters and music are in 15-chapters.js).

const TITLE = "Hill Dwarf";
const SAVE_KEY = "hill-dwarf-save-v1";
const START_ROOM = "stormWood";   // the prologue (019-stormy-wood.js), then the tavern
const PLAYER = "dwarf";

// Voices. NARRATOR reads lines with no name ("").
// volume evens out the Mac voices, which differ by up to 10 dB (measured with `say` + ffmpeg ebur128).
const NARRATOR = "Narrator";
const CAST = {
  Narrator: { voices: ["Daniel", "Arthur", "Google UK English Male"], pitch: 0.8, rate: 0.85, volume: 0.62 },
  Dwarf: { sprite: "dwarf", voices: ["Ralph", "Fred", "Daniel"], pitch: 0.6, rate: 0.85, volume: 0.98 },
  "Sir Wendeline": { sprite: "knight", voices: ["Karen", "Moira", "Samantha"], pitch: 0.9, rate: 0.9, volume: 0.47 },
  Orrin: { sprite: "wizard", voices: ["Rocko", "Albert", "Fred"], pitch: 1.1, rate: 0.8, volume: 0.86 },
  "Old Moss": { sprite: "keeper", voices: ["Grandpa", "Bruce", "Fred"], pitch: 0.7, rate: 0.85, volume: 0.95 },
  "Ice elf": { voices: ["Zarvox", "Samantha"], pitch: 1.4, rate: 0.7, volume: 0.9 },
  Princess: { voices: ["Moira", "Tessa", "Samantha"], pitch: 1.1, rate: 0.85, volume: 0.51 },
  Nevira: { voices: ["Moira", "Tessa", "Samantha"], pitch: 1.1, rate: 0.85, volume: 0.51 },
  "Raccoon bandit": { voices: ["Junior", "Albert", "Fred"], pitch: 1.5, rate: 1.05, volume: 0.75 },
  Turnip: { voices: ["Bubbles", "Junior"], pitch: 1.8, rate: 1.1, volume: 1 },
  "Lost soul": { voices: ["Samantha", "Karen"], pitch: 1.3, rate: 0.75, volume: 0.45 },
  Villager: { voices: ["Fred", "Albert"], pitch: 1.0, rate: 0.95, volume: 0.88 },
  Peddler: { voices: ["Junior", "Albert"], pitch: 1.3, rate: 1.1, volume: 0.88 },
  "Green King": { voices: ["Daniel", "Arthur"], pitch: 0.7, rate: 0.85, volume: 0.62 },
  "The bride": { voices: ["Tessa", "Moira"], pitch: 1.2, rate: 0.9, volume: 0.55 },
  Beetle: { voices: ["Trinoids", "Ralph"], pitch: 0.5, rate: 0.8, volume: 1 },
  "Master Thistlebone": { sprite: "potionMaster", voices: ["Whisper", "Albert", "Fred"], pitch: 1.3, rate: 0.8, volume: 0.9 },
  Frog: { voices: ["Bubbles", "Junior"], pitch: 1.6, rate: 1.1, volume: 0.9 },
  Nymph: { voices: ["Samantha", "Karen", "Moira"], pitch: 1.4, rate: 0.95, volume: 0.5 },
  Satyr: { voices: ["Fred", "Albert"], pitch: 1.2, rate: 1.0, volume: 0.88 },
  Orc: { voices: ["Fred", "Albert"], pitch: 0.55, rate: 0.8, volume: 0.9 },
  "Big orc": { voices: ["Fred", "Albert"], pitch: 0.4, rate: 0.7, volume: 0.9 },
  Wulfric: { voices: ["Fred", "Albert", "Daniel"], pitch: 1.0, rate: 1.1, volume: 0.88 },   // the voice on the Balefire Wireless
  Squirrel: { voices: ["Junior", "Samantha"], pitch: 1.8, rate: 1.15, volume: 0.9 },          // the red squirrel on the bracket tree
};

// Items: id: [emoji, name].
const ITEMS = {
  whetstone: ["🪨", "Whetstone"],
  oldKnife: ["🗡️", "Rusty dagger"],
  sharpKnife: ["🗡️", "Sharp dagger"],
  map: ["🗺️", "The old map"],
  mallet: ["🔨", "Tuning mallet"],
  glassLight: ["✨", "Light in glass"],
  gorse: ["🌿", "Uprooted gorse"],
};

// Two items clicked together: "a+b" (either order).
const COMBOS = {
  "whetstone+oldKnife": () => {
    remove("oldKnife"); remove("whetstone"); add("sharpKnife", "got_sharpKnife");
    return [["", "Scrape, scrape. The rust flakes away and the old blade shines."],
      ["Dwarf", "Sharp enough to shave a troll."]];
  },
};

// Plays once, before the first room's own story. Empty: the opening narration and the dwarf's
// close-up now play during the prologue scene, at their own moments (019-stormy-wood.js).
const INTRO = [];

// The goal line. Check the story from the end backwards.
function goal() {
  if (ROOM_GOALS[S.room]) return ROOM_GOALS[S.room];
  const f = S.flags;
  if (f.ch1done) return "The company is ready. Step out onto the road.";
  if (has("map")) return "Bring the map to Sir Wendeline.";
  if (f.mapClean) return "Take the map down from above the hearth.";
  if (has("sharpKnife")) return "Scrape the moss off the map above the hearth.";
  if (f.triedMap) return "Find something sharp enough to cut through the moss.";
  if (f.metHeroes) return "Clean the old map that hangs above the hearth.";
  return "Find whoever sent the letter.";
}
function sideGoal() { return ""; }

// Coming back to a room: short new lines instead of the whole story again.
const RETURNS = {
  tavern: [[["Dwarf", "Still smells of wet moss and old ale."]]],
};

// The debug menu (Shift+D): [button name, room, flags to add, items].
const CHECKPOINTS = [
  ["Prologue: the stormy wood", "stormWood", {}, []],
  ["Prologue: at the tavern door", "stormWood", { woodDone: 1 }, []],
  ["Ch 1: start", "tavern", {}, []],
  ["Ch 1: met the heroes", "tavern", { metHeroes: 1, triedMap: 1 }, []],
  ["Ch 1: have sharp knife", "tavern", { got_whetstone: 1, got_oldKnife: 1 }, ["sharpKnife"]],
  ["Ch 1: chapter done", "tavern", { mapClean: 1, got_map: 1, ch1done: 1 }, ["sharpKnife"]],
];

async function loadArt() {
  // The dwarf: a pixel sprite like the rest of the cast, after the pencil drawing (art/dwarf.png,
  // still used for the close-up): deep hood, long orange beard, red hair, knee cloak, tall staff.
  // The staff is in his RIGHT hand, which is on the viewer's left when he faces us. This view is never mirrored:
  // dwarf_l (the same drawing) stands in for it when he faces left, so the staff stays in the same hand.
  const dwarfRows = [
    ".w....hhhh....",
    ".w...hhhhhh...",
    ".w..hhhhhhhh..",
    ".w..dssssrdh..",
    ".w..skssksdh..",
    ".w..sssnssdh..",
    ".w..oooooodh..",
    ".w.hooOoOohhh.",
    ".wsvtoooothhh.",
    ".whhbbOobthhh.",
    ".whhttootthhh.",
    ".whhllllllhhh.",
    ".whhll..llhhhh",
    ".w.hkk..kkh.h.",
    ".w.kkk..kkk...",
  ];
  const dwarfPal = { h: "#3e3028", d: "#241a14", r: "#b03a22", s: "#e0b090", k: "#1a1410", n: "#c89070",
       o: "#d8742a", O: "#b85a20", t: "#56603e", v: "#7a5232", b: "#2a1c12", l: "#8a7a62", w: "#6a4a2a" };
  pixelSprite("dwarf", dwarfRows, dwarfPal);
  pixelSprite("dwarf_l", dwarfRows, dwarfPal);
  dwarfAngles();   // side, back and three-quarter views (game/012-dwarf-angles.js)
  TEX.arch = await drawingTex(IMAGES.arch, 200);
  TEX.woodcut = await drawingTex(IMAGES["princess-woodcut"], 240);

  T.mossWall = C(32, 32, (x) => { x.fillStyle = "#4a4436"; x.fillRect(0, 0, 32, 32); noise(x, 32, 32, ["#3e3a2e", "#565040", "#3f5a2c", "#4d6a32"], 340); });
  T.mossFloor = C(32, 32, (x) => { x.fillStyle = "#3a3026"; x.fillRect(0, 0, 32, 32);
    x.fillStyle = "#2a221a"; for (let i = 0; i < 4; i++) x.fillRect(0, i * 8, 32, 1);
    noise(x, 32, 32, ["#33291f", "#44382a", "#3d5228"], 160); });
  T.cellarStone = C(32, 32, (x) => {
    x.fillStyle = "#5a4a38"; x.fillRect(0, 0, 32, 32); noise(x, 32, 32, ["#4a3c2e", "#6a5a46", "#52442f", "#3f4a28"], 260);
    x.fillStyle = "#2e241a"; [0, 8, 16, 24].forEach((y, r) => { x.fillRect(0, y, 32, 1); for (let k = 0; k < 3; k++) x.fillRect(((k * 11 + r * 5) % 32), y, 1, 8); });
  });
  T.mossyMap = C(48, 32, (x) => { x.fillStyle = "#3f5a2c"; x.fillRect(0, 0, 48, 32); noise(x, 48, 32, ["#2f4a22", "#5a7a38", "#4d6a32", "#6a8a40"], 600); });
  // Textures for later chapters.
  T.ice = C(32, 32, (x) => { x.fillStyle = "#6a90aa"; x.fillRect(0, 0, 32, 32); noise(x, 32, 32, ["#8ab4cc", "#5a809a", "#a8d0e4", "#4a7088"], 260); });
  T.darkTile = C(16, 16, (x) => { x.fillStyle = "#2a2c30"; x.fillRect(0, 0, 16, 16); x.fillStyle = "#121316"; x.fillRect(0, 0, 8, 8); x.fillRect(8, 8, 8, 8); noise(x, 16, 16, ["#33363c", "#1a1b1e"], 40); });
  T.leaves = C(32, 32, (x) => { x.fillStyle = "#2a4a1e"; x.fillRect(0, 0, 32, 32); noise(x, 32, 32, ["#3a6a2a", "#1e3a16", "#4a7a32", "#5a3a22"], 380); });
  T.dirt = C(32, 32, (x) => { x.fillStyle = "#4a3a2a"; x.fillRect(0, 0, 32, 32); noise(x, 32, 32, ["#3a2c20", "#5a4834", "#42452a"], 300); });
  T.darkWall = C(16, 16, (x) => { x.fillStyle = "#141414"; x.fillRect(0, 0, 16, 16); x.fillStyle = "#d8d8d0";
    [[8, 1], [8, 15], [1, 8], [15, 8]].forEach(([a, b]) => x.fillRect(a, b, 1, 1)); x.fillRect(7, 7, 2, 2); });

  // The cleaned map: the parchment scan, with a road up to the red eye.
  const paper = new Image(); paper.src = IMAGES.paper; await paper.decode();
  T.cleanMap = C(48, 32, (x) => {
    x.drawImage(paper, 0, 0, 48, 32);
    x.fillStyle = "#3a2e20"; [[6, 24], [12, 18], [18, 20], [24, 13], [30, 15], [36, 9]].forEach(([a, b]) => x.fillRect(a, b, 2, 2));
    x.fillStyle = "#5a4a32"; x.beginPath(); x.moveTo(38, 4); x.lineTo(44, 14); x.lineTo(32, 14); x.fill();
    x.fillStyle = "#c82020"; x.fillRect(37, 9, 3, 3);
  });

  pixelSprite("knight", [
    "....gggggg....",
    "...gggggggg...",
    "...gkgggggg...",
    "...gsssssgg...",
    "...gskssksg...",
    "....ssssss....",
    "...wwwwwwww...",
    "..gwwwrrwwwg..",
    ".ggwwrrrrwwgg.",
    ".s.wwwrrwww.s.",
    "...wwwwwwww...",
    "...gggggggg...",
    "...ggg..ggg...",
    "...gg....gg...",
    "...kk....kk...",
  ], { g: "#9a9aa2", k: "#2a2420", s: "#e0b090", w: "#5a6a7a", r: "#a82a2a" });
  pixelSprite("wizard", [
    "......pp......",
    ".....ppp......",
    "....ppppp.....",
    "...ppppppp....",
    "..ppppppppp...",
    "...sssssss....",
    "...skssksb....",
    "...wwwwwww....",
    "...wwwwwww....",
    "..ppwwwwwpp...",
    ".sppppwppppst.",
    "..ppppppppp.t.",
    "..ppppppppp.t.",
    "..ppppppppp.t.",
    "...kk...kk..t.",
  ], { p: "#3a3a6a", s: "#e0b090", k: "#1a1a2a", w: "#e8e8e0", b: "#e8e8e0", t: "#6a4a2a" });
  pixelSprite("keeper", [
    "....hhhhhh....",
    "...hhhhhhhh...",
    "...ssssssss...",
    "...skssssks...",
    "...ssssssss...",
    "...bbsssbb....",
    "...bbbbbbb....",
    "..aaaaaaaaaa..",
    ".saaaaaaaaaas.",
    ".s.aaaaaaaa.s.",
    "...aaaaaaaa...",
    "...cccccccc...",
    "...ccc..ccc...",
    "...kk....kk...",
  ], { h: "#7a7a6a", s: "#d8a888", k: "#2a2018", b: "#9a9a8a", a: "#4d6a32", c: "#4a3a2a" });
}
