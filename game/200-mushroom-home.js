// 200-mushroom-home.js: after the story, a home of his own.
// A toadstool house stands beyond the Tangled Wood (170-green-king-wedding.js shows it, far off in the fog,
// with mushHouseOutside). It is TO LET all through the story, with no way to it, and the Green King gives it
// to the dwarf once Orrin is gone (S.flags.orrinGone). Then a path leads to it, and there are two rooms, and
// no more plot:
//
//   mushHome    one round room (10.4 across) inside the stalk, under the gills of the cap. Things to choose:
//               rug, walls, quilt, table, picture, lantern, mantel. The bed sleeps till morning. Sir
//               Wendeline asks for vegetables and pays in acorns. The Balefire Wireless plays any song,
//               with Wulfric the Loud and his adverts in between.
//   mushGarden  the clearing round the house (16 by 11): the walk up from the wood, the fog lifting as he
//               nears the door, and round the side eight beds. Plant, water three times, pick. The frog's
//               cart buys the harvest and sells seeds, tools and furnishings.
//
// Everything is kept in S.flags.home (see homeState). These rooms belong to no chapter, so walking
// into them never shows a title card or changes the song: the wireless does that.
// Every spoken line is a plain ["Speaker", "text"] pair, so voice/make_voices.py records it.

// ---------- what can be grown ----------
// grow: seconds per stage while watered (three stages). sell: acorns each. seed: price of the seed (once).
const HOME_CROPS = {
  turnip: { name: "turnips", one: "turnip", grow: 12, sell: 2, seed: 0, pick: ["Dwarf", "A turnip. An ordinary turnip. It hasn't got a single leg."], sow: ["Dwarf", "Turnips, then."] },
  poppy: { name: "poppies", one: "poppy", grow: 20, sell: 4, seed: 6, pick: ["Dwarf", "Poppies. Scarf up first. I've learned."], sow: ["Dwarf", "Poppies. I'll hold my breath."] },
  pumpkin: { name: "pumpkins", one: "pumpkin", grow: 32, sell: 8, seed: 16, pick: ["Dwarf", "Now that's a pumpkin. You could keep a small knight in that."], sow: ["Dwarf", "Pumpkins. Big, slow and orange. Like a sunset with a stalk."] },
  glowcap: { name: "glowcaps", one: "glowcap", grow: 48, sell: 14, seed: 34, pick: ["", "The glowcap comes up humming, and lights the dwarf's beard blue from underneath."], sow: ["Dwarf", "Glowcaps. Mushrooms, growing behind a mushroom. It feels rude."] },
};
const HOME_CROP_IDS = Object.keys(HOME_CROPS);

// ---------- what can be chosen for the house ----------
// slot: { name, opts: [[id, label, price in acorns, line said when it's put out], ...] }. The first of each is free.
const HOME_DECOR = {
  rug: { name: "Rug", opts: [
    ["none", "Bare boards", 0, ["Dwarf", "Bare boards. Honest. Cold, but honest."]],
    ["moss", "Moss-green rug", 5, ["Dwarf", "Soft as moss. It might actually be moss."]],
    ["poppy", "Poppy-red rug", 10, ["Dwarf", "Poppy red. You can hardly see the mud on it."]],
    ["beetle", "Beetle-shell rug", 18, ["Sir Wendeline", "It shines like a beetle's back. I'd rather not ask where the frog got it."]]] },
  walls: { name: "Walls", opts: [
    ["plaster", "Plain plaster", 0, ["Dwarf", "Plain plaster. Nothing wrong with plain."]],
    ["spots", "Toadstool spots", 12, ["Dwarf", "Spots inside and spots outside. Now it matches."]],
    ["stripes", "Wedding-green stripes", 14, ["Dwarf", "Green stripes. The Green King would approve. Loudly."]],
    ["night", "Night sky", 24, ["Dwarf", "Stars on the walls. All the sky, and none of the rain."]]] },
  quilt: { name: "Bed", opts: [
    ["brown", "Brown blanket", 0, ["Dwarf", "The brown blanket. It itches in a friendly way."]],
    ["patch", "Patchwork quilt", 9, ["Dwarf", "Every patch a different colour. Somebody's granny was busy."]],
    ["royal", "Royal purple quilt", 20, ["Sir Wendeline", "Purple, friend? On a dwarf's bed? Well. You did save the realm."]]] },
  table: { name: "Table", opts: [
    ["bare", "Bare table", 0, ["Dwarf", "A bare table. Room for elbows."]],
    ["candle", "Candle stub", 4, ["Dwarf", "One candle. That's supper sorted."]],
    ["poppies", "Jug of poppies", 8, ["Dwarf", "Poppies in a jug. Pretty. I'll sit at the other end."]],
    ["chime", "Little glass column", 22, ["", "A little glass column, no taller than a mug. It rings when the door shuts."]]] },
  picture: { name: "Picture", opts: [
    ["nail", "Bare nail", 0, ["Dwarf", "Just the nail. It's a good nail."]],
    ["map", "A copy of the old map", 6, ["Dwarf", "The old map. Without the moss, this time."]],
    ["gerald", "Portrait of Gerald", 11, ["Dwarf", "Gerald. The stump. Somebody painted him. He looks smug."]],
    ["eye", "The Eye, painted from memory", 18, ["Dwarf", "The Eye. The painter was shaking a bit. So was I."]]] },
  lantern: { name: "Lantern", opts: [
    ["plain", "Plain lantern", 0, ["Dwarf", "A plain lantern. It does the job."]],
    ["green", "Green wedding lantern", 9, ["Dwarf", "A lantern from the wedding. Everything looks like soup now."]],
    ["glow", "Glowcap lamp", 26, ["", "The glowcap lamp hums to itself, and the whole room goes the blue of deep water."]]] },
  mantel: { name: "Mantel", opts: [
    ["bare", "Bare mantel", 0, ["Dwarf", "Nothing on the mantel. Tidy."]],
    ["hat", "Orrin's hat", 0, ["Dwarf", "The hat stays. So I don't forget."]],
    ["horn", "A ram's horn", 14, ["Dwarf", "A ram's horn. He shed it. I asked first."]]] },
};
const HOME_SLOTS = Object.keys(HOME_DECOR);
// Tools the frog sells: each makes one job in the garden do every bed at once.
const HOME_TOOLS = {
  drill: ["Seed drill", 20, ["Frog", "A seed drill. Plant one bed, and it plants the lot."]],
  can: ["Long-spouted watering can", 25, ["Frog", "Reaches every bed from wherever you stand. Don't ask how."]],
  barrow: ["Wheelbarrow", 30, ["Frog", "One wheel, no squeak. Pick one bed and the barrow fetches the rest."]],
};

// Sir Wendeline's errands, in order: [crop, how many, acorns, what she asks, what she says when paid].
const HOME_ORDERS = [
  ["turnip", 3, 8, ["Sir Wendeline", "I'm making a stew, friend. A proper one. Bring me three turnips and I'll pay you in acorns."],
    ["Sir Wendeline", "Three fine turnips. None of them ran. Here, eight acorns."]],
  ["poppy", 2, 12, ["Sir Wendeline", "My helmet wants a flower in it. Two poppies. Don't laugh."],
    ["Sir Wendeline", "There. Dashing. I'll just not breathe in. Twelve acorns."]],
  ["turnip", 5, 14, ["Sir Wendeline", "The goat kid on Horned Mountain has a cold. Five turnips should see him right."],
    ["Sir Wendeline", "Five turnips for one small goat. He'll manage. Fourteen acorns."]],
  ["pumpkin", 2, 22, ["Sir Wendeline", "I want to carve a lantern. A big one, with a frightening face. Two pumpkins, in case I spoil the first."],
    ["Sir Wendeline", "Two pumpkins. One for carving, one for pie. Twenty-two acorns."]],
  ["poppy", 4, 22, ["Sir Wendeline", "Nevira is redecorating the castle. No mirrors this time. She's asked for four poppies."],
    ["Sir Wendeline", "Four poppies for the princess. She'll sleep well. Twenty-two acorns."]],
  ["glowcap", 3, 50, ["Sir Wendeline", "The ice elves want a lamp that won't melt them. Three glowcaps, friend."],
    ["Sir Wendeline", "Three glowcaps. Cold light for cold people. Fifty acorns, they're good for it."]],
  ["pumpkin", 4, 40, ["Sir Wendeline", "The Green King is holding his anniversary feast. It's been a week. He wants four pumpkins."],
    ["Sir Wendeline", "Four pumpkins for a one-week anniversary. Kings. Forty acorns."]],
  ["glowcap", 6, 100, ["Sir Wendeline", "The lost souls in the grotto are afraid of the dark. Which is awkward. Six glowcaps."],
    ["Sir Wendeline", "Six night lights for the grotto. That's a kind thing, friend. A hundred acorns."]],
];

// ---------- the saved state ----------
function homeState() {
  const f = S.flags;
  if (!f.home || !f.home.mine) {
    // (a debug checkpoint hands over its own object: copy it, so playing never changes the checkpoint)
    const given = JSON.parse(JSON.stringify(f.home || {}));
    f.home = { acorns: 0, day: 1, plots: [null, null, null, null, null, null, null, null], seeds: { turnip: 1 }, seed: "turnip",
      crops: {}, own: { mantel_hat: 1 }, set: { mantel: "hat" }, tools: {}, order: 0, picked: 0, said: {}, radio: { on: false, n: 0 }, ...given, mine: 1 };
  }
  return f.home;
}
const homeOwns = (slot, id) => HOME_DECOR[slot].opts.find((o) => o[0] === id)[2] === 0 && id !== "hat" || !!homeState().own[slot + "_" + id];
const homeSet = (slot) => homeState().set[slot] || HOME_DECOR[slot].opts[0][0];
const homeAllFurnished = () => HOME_SLOTS.every((s) => HOME_DECOR[s].opts.every((o) => homeOwns(s, o[0])));
const homeTell = (lines) => { if (lines.length) say(lines); };
// Says a line only the first time (key), then nothing.
function homeOnce(key, lines) { const h = homeState(); if (h.said[key]) return []; h.said[key] = 1; save(); return lines; }
function homeBasket() {
  const h = homeState(), parts = HOME_CROP_IDS.filter((c) => h.crops[c] > 0).map((c) => h.crops[c] + " " + (h.crops[c] === 1 ? HOME_CROPS[c].one : HOME_CROPS[c].name));
  return parts.length ? parts.join(", ") : "empty";
}
function homeGoal() {
  const h = homeState(), o = HOME_ORDERS[h.order];
  const errand = o ? " Sir Wendeline wants " + o[1] + " " + HOME_CROPS[o[0]].name + "." : "";
  return "Day " + h.day + " at the toadstool house. Acorns: " + h.acorns + ". Basket: " + homeBasket() + "." + errand;
}

// ---------- time passing: the garden grows while the dwarf is at home ----------
let homeSaveT = 0;
function homeGrow(dt) {
  const h = homeState();
  h.plots.forEach((p) => {
    if (!p || p.s >= 3 || !p.wet) return;
    p.t = (p.t || 0) + dt;
    if (p.t >= HOME_CROPS[p.c].grow) { p.t = 0; p.s++; p.wet = false; }
  });
  if ((homeSaveT += dt) > 8) { homeSaveT = 0; save(); }
}
// A night's sleep: every watered bed comes on a stage. Every third night it rains.
function homeSleep() {
  const h = homeState();
  h.day++;
  const rain = h.day % 3 === 0;
  h.plots.forEach((p) => { if (!p || p.s >= 3) return; if (p.wet) { p.s++; p.t = 0; p.wet = false; } if (rain) p.wet = true; });
  save();
  return rain;
}
const HOME_MORNINGS = [
  [["", "Morning. Sun through the little round window, and a blackbird shouting about it."]],
  [["", "Morning. Something has been at the compost. Something with small hands."]],
  [["", "Morning. The house has grown a little in the night. The door sticks."]],
  [["", "Morning. Mist on the garden, and a smell of bacon from somewhere it has no business coming from."]],
];
const HOME_RAIN = [["", "Morning. It rained in the night, and every bed in the garden is soaked."]];

// ---------- the Balefire Wireless ----------
// One line before each song (in album order), short links, and spoof adverts.
const RADIO_INTROS = [
  ["Wulfric", "Here's one for anyone stuck indoors with wet socks. A Meeting of Heroes at Mossy Tavern."],
  ["Wulfric", "Next, a tune you can see right through. Walking Among the Glass Columns."],
  ["Wulfric", "This one comes with a warning. Do not listen lying down. Poppies on the Hill."],
  ["Wulfric", "Wrap up warm for this one. Deep in the Cave of the Ice Elves."],
  ["Wulfric", "A listener asks what rhymes with turnip tonic. Nothing does. The Potion Master's Cabinet."],
  ["Wulfric", "Farmers, look away now. The Turnips Have Grown Appendages."],
  ["Wulfric", "Six legs, one beat. Procession of the Beetle-shelled Army."],
  ["Wulfric", "Seven years' bad luck, and a cracking tune. The Princess Found a Cursed Mirror."],
  ["Wulfric", "The weather now, and the question on everybody's lips. Will the Orcs Attack in the Rain?"],
  ["Wulfric", "This one goes out to whoever lit the fire on our roof. Balefire from the Belltower."],
  ["Wulfric", "For joggers, and for people being chased. Running Through the Moonlit Fog."],
  ["Wulfric", "Hide your sandwiches. Raccoon Bandits Have Occupied the Abandoned Keep."],
  ["Wulfric", "Something wet and lovely now. The Spring of Akalea."],
  ["Wulfric", "A request from the grotto. They'd like you to know they're still down there. Inhabitants of the Grotto of Lost Souls."],
  ["Wulfric", "Your neighbour's wireless is nicer than yours. A Plague of Jealousy on Unsuspecting Villagers."],
  ["Wulfric", "Congratulations to the happy couple. Again. The Green King's Wedding."],
  ["Wulfric", "Stretch first. The Arduous Climb of Horned Mountain."],
  ["Wulfric", "And now, the long one with the long name. Bloominglightmatter Phenomenon at Mountaintop."],
];
const RADIO_LINKS = [
  [["Wulfric", "You're listening to Balefire Radio. One fire, five hills, no refunds."]],
  [["Wulfric", "That was music. This is talking. Soon there will be music again."]],
  [["Wulfric", "Balefire Radio. If you can see the smoke, you can hear the show."]],
  [["Wulfric", "The time is half past a candle. Here's what's next."]],
  [["Wulfric", "Wulfric the Loud here, still shouting from the belltower. My throat is fine. Thank you for asking."]],
  [["Wulfric", "Traffic news. The beetle army is still on the old road. Find another road."]],
];
const RADIO_ADS = [
  [["Wulfric", "This hour is brought to you by Gerald. Gerald is a stump. Gerald has no product."],
    ["Wulfric", "Gerald just wanted you to know he's there."]],
  [["Wulfric", "Tired? Sluggish? Root vegetables not walking yet? Try Thistlebone's Turnip Tonic."],
    ["Wulfric", "Thistlebone's. Results may run away."]],
  [["Wulfric", "Do the orcs attack in the rain? Don't wait to find out. Bog Brothers Insurance covers fire, flood and orc."],
    ["Wulfric", "Not valid in the rain."]],
  [["Wulfric", "Ice Elf Mirrors. See yourself as you truly are. Cold."],
    ["Wulfric", "Ice Elf Mirrors are not responsible for curses, princesses, or cursed princesses."]],
  [["Wulfric", "Moving house? Raccoon Brothers Removals will take everything you own."],
    ["Wulfric", "We did not say where."]],
  [["Wulfric", "Wizards! Is your hat three hundred years old? Then it's time for a new one. Hobb's Hats. Pointy since the old king."],
    ["Wulfric", "Hobb's Hats. No returns. Especially not that one."]],
  [["Wulfric", "Can't sleep? Poppy Hill Mattresses. Stuffed with real poppies."],
    ["Wulfric", "You will sleep. We can't promise the other part."]],
  [["Wulfric", "This summer, visit the Grotto of Lost Souls. Guided tours daily."],
    ["Wulfric", "Guides wanted. Urgently."]],
  [["Wulfric", "The Mossy Tavern. Warm ale, wet walls."],
    ["Wulfric", "Ask about the map. Don't touch the map."]],
];
const HOME_SONG = 16;   // what plays at home with the wireless off: the Green King's wood
const RADIO = { lastT: 0, due: false };
function radioPlay(n) { const h = homeState(); h.radio = { ...h.radio, on: true, n }; RADIO.lastT = 0; RADIO.due = false; save(); playTrack(n); }
function radioOff() { const h = homeState(); h.radio.on = false; RADIO.due = false; save(); playTrack(HOME_SONG); }
function radioNext() {
  const h = homeState(), r = h.radio;
  let n = 1 + ((Math.random() * 18) | 0);
  if (n === r.n) n = n % 18 + 1;
  r.breaks = (r.breaks || 0) + 1;
  const link = RADIO_LINKS[r.breaks % RADIO_LINKS.length], ad = r.breaks % 2 ? RADIO_ADS[((r.breaks - 1) / 2) % RADIO_ADS.length] : [];
  return [...link, ...ad, RADIO_INTROS[n - 1], () => radioPlay(n)];
}
// Every frame at home: when the song comes round to its start again, Wulfric comes on and plays another.
function radioTick() {
  const h = homeState(), a = MUSIC.el;
  if (!MUSIC.ch && !MUSIC.next) playTrack(h.radio.on && h.radio.n ? h.radio.n : HOME_SONG);   // (the game was opened here)
  if (!h.radio.on || !MUSIC.on || MUSIC.next || MUSIC.ch !== h.radio.n) return;
  const t = a.currentTime;
  if (t < RADIO.lastT - 2) RADIO.due = true;
  RADIO.lastT = t;
  if (RADIO.due && !busy && !talking()) { RADIO.due = false; say(radioNext()); }
}
function radioMenu() {
  const h = homeState();
  const page = (k) => () => [{ choices: [
    ...CHAPTERS.slice(k * 6, k * 6 + 6).map((title, i) => [title, () => [RADIO_INTROS[k * 6 + i], () => radioPlay(k * 6 + i + 1)]]),
    ["More songs", page((k + 1) % 3)],
  ] }];
  const menu = [{ choices: [
    ["Request a song", page(0)],
    ["Let Wulfric choose", () => radioNext()],
    ...(h.radio.on ? [["Turn it off", () => [() => radioOff(), ["", "Click. The crystal dims, and the house is quiet again."]]]] : []),
    ["Leave it", () => []],
  ] }];
  return [...homeOnce("radio", [["", "A wooden box with a brass horn, and a crystal the size of a plum humming inside it."],
    ["", "A label on the lid says: BALEFIRE WIRELESS. TURN KNOB. STAND BACK."],
    ["Wulfric", "...and that's the news from all five hills! I'm Wulfric the Loud, this is Balefire Radio, and somebody just switched on."],
    ["Dwarf", "It's the fellow from the belltower. He never stopped."]]), ...menu];
}

// ---------- pictures ----------
function homeTextures() {
  if (T.homePlaster) return;
  // The flesh of the stalk: pale cream, with fine fibres running up it. Plain plaster inside is a thin wash over it.
  const fibres = (x, base, cols, n) => { x.fillStyle = base; x.fillRect(0, 0, 32, 32);
    for (let i = 0; i < n; i++) { x.fillStyle = cols[i % cols.length]; x.fillRect(rnd() * 32 | 0, rnd() * 32 | 0, 1, 3 + (rnd() * 9 | 0)); } };
  T.homeStalk = C(32, 32, (x) => fibres(x, "#e6dcc2", ["#d6caac", "#f0e8d2", "#cbbd9c"], 90));
  T.homePlaster = C(32, 32, (x) => { fibres(x, "#e4d9bf", ["#d8ccb0", "#ece4cc", "#d2c4a6"], 50); noise(x, 32, 32, ["#ddd1b5", "#e9e0c6"], 120); });
  // The gills under the cap: thin cream plates with shadow between, drawn up and down (they fan out from the middle).
  T.homeGills = C(8, 32, (x) => { x.fillStyle = "#efe6d0"; x.fillRect(0, 0, 8, 32); x.fillStyle = "#c8b896"; x.fillRect(3, 0, 2, 32);
    x.fillStyle = "#a89874"; x.fillRect(4, 0, 1, 32); x.fillStyle = "#f8f2e2"; x.fillRect(0, 0, 1, 32); noise(x, 8, 32, ["#e2d6bc", "#d8caa8"], 30); });
  T.homeSpots = C(32, 32, (x) => { x.fillStyle = "#e8dcc0"; x.fillRect(0, 0, 32, 32); noise(x, 32, 32, ["#dfd2b4", "#efe6cc"], 120);
    x.fillStyle = "#b03a2e"; [[6, 6, 3], [22, 10, 4], [12, 22, 3], [27, 26, 2], [3, 28, 2]].forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }); });
  T.homeStripes = C(32, 32, (x) => { for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? "#3e6a34" : "#5a8a44"; x.fillRect(i * 4, 0, 4, 32); }
    x.fillStyle = "#c8b060"; for (let i = 0; i < 4; i++) x.fillRect(i * 8 + 3, 0, 1, 32); });
  T.homeNight = C(32, 32, (x) => { x.fillStyle = "#1a2040"; x.fillRect(0, 0, 32, 32); noise(x, 32, 32, ["#222a50", "#161a36"], 160);
    x.fillStyle = "#f0e8b0"; [[4, 5], [13, 2], [25, 7], [9, 15], [20, 18], [29, 22], [3, 26], [15, 28]].forEach(([a, b]) => x.fillRect(a, b, 1, 1));
    x.fillRect(22, 26, 2, 2); });
  T.homeRugMoss = C(24, 16, (x) => { x.fillStyle = "#4a7a34"; x.fillRect(0, 0, 24, 16); noise(x, 24, 16, ["#3e6a2c", "#5a8a40", "#6a9a48"], 150); x.strokeStyle = "#2e4a20"; x.strokeRect(0.5, 0.5, 23, 15); }, false);
  T.homeRugPoppy = C(24, 16, (x) => { x.fillStyle = "#a82a22"; x.fillRect(0, 0, 24, 16); x.fillStyle = "#e0b060"; x.fillRect(1, 1, 22, 1); x.fillRect(1, 14, 22, 1); x.fillRect(1, 1, 1, 14); x.fillRect(22, 1, 1, 14);
    x.fillStyle = "#1a1410"; [[6, 5], [12, 8], [18, 5], [6, 11], [18, 11]].forEach(([a, b]) => x.fillRect(a, b, 2, 2)); }, false);
  T.homeRugBeetle = C(24, 16, (x) => { for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { x.fillStyle = (i + j) % 2 ? "#1e4a3a" : "#3a2a5a"; x.fillRect(i * 4, j * 4, 4, 4); x.fillStyle = (i + j) % 2 ? "#3a8a6a" : "#6a4a9a"; x.fillRect(i * 4 + 1, j * 4 + 1, 1, 1); } }, false);
  T.homeQuiltPatch = C(12, 16, (x) => { const cols = ["#b03a2e", "#4a7a34", "#d8a040", "#3a5a8a", "#8a4a7a", "#d8ccb0"]; for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) { x.fillStyle = cols[(i * 2 + j * 3) % 6]; x.fillRect(i * 4, j * 4, 4, 4); } }, false);
  T.homePicMap = C(20, 16, (x) => { x.fillStyle = "#d8c49a"; x.fillRect(0, 0, 20, 16); x.fillStyle = "#3a2e20"; [[3, 12], [6, 9], [9, 10], [12, 6], [15, 7]].forEach(([a, b]) => x.fillRect(a, b, 1, 1));
    x.fillStyle = "#5a4a32"; x.beginPath(); x.moveTo(16, 2); x.lineTo(19, 7); x.lineTo(13, 7); x.fill(); x.fillStyle = "#c82020"; x.fillRect(15, 4, 2, 2); }, false);
  T.homePicGerald = C(20, 16, (x) => { x.fillStyle = "#9aa894"; x.fillRect(0, 0, 20, 16); x.fillStyle = "#3a5a2a"; x.fillRect(0, 12, 20, 4);
    x.fillStyle = "#4a3e2e"; x.fillRect(6, 6, 8, 7); x.fillStyle = "#14100c"; x.fillRect(7, 6, 6, 2); x.fillStyle = "#3a3022"; x.fillRect(4, 12, 3, 1); x.fillRect(13, 12, 3, 1); }, false);
  T.homePicEye = C(20, 16, (x) => { x.fillStyle = "#14101c"; x.fillRect(0, 0, 20, 16); x.fillStyle = "#c82a1a";
    for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; x.beginPath(); x.moveTo(10 + Math.cos(a) * 7, 8 + Math.sin(a) * 6); x.lineTo(10 + Math.cos(a + 0.35) * 3, 8 + Math.sin(a + 0.35) * 3); x.lineTo(10 + Math.cos(a - 0.35) * 3, 8 + Math.sin(a - 0.35) * 3); x.fill(); }
    x.fillStyle = "#f0c040"; x.fillRect(8, 7, 4, 3); x.fillStyle = "#14101c"; x.fillRect(9, 8, 2, 1); }, false);
  T.homeWindow = C(16, 16, (x) => { x.fillStyle = "#8ac0e0"; x.fillRect(0, 0, 16, 16); x.fillStyle = "#5a9a48"; x.fillRect(0, 10, 16, 6); x.fillStyle = "#3a6a30"; x.fillRect(2, 8, 3, 3); x.fillRect(11, 7, 4, 4);
    x.fillStyle = "#5a4630"; x.fillRect(7, 0, 2, 16); x.fillRect(0, 7, 16, 2); }, false);
}
function frogSprite() {
  if (SPR.frog) return;
  pixelSprite("frog", [
    "....kkkk....",
    "....bbbb....",
    "..kkkkkkkk..",
    ".wewggggwew.",
    ".gggggggggg.",
    ".gkkkkkkkkg.",
    "gggyyyyyyggg",
    "gg.gyyyyg.gg",
    "g..gyyyyg..g",
    "gg.gggggg.gg",
  ], { k: "#1a1a1a", b: "#5ad040", w: "#f0f0e0", e: "#101010", g: "#4a8a2a", y: "#c8d890" });
}

// ---------- the toadstool itself ----------
// A squat toadstool, big enough to hold the round room inside (mushHome is 10.4 across): a stalk 11.2 across
// and 3.4 high, flaring a little at the foot, under a red cap 16 across. Its front (+z) has the round green
// door, with round windows either side. The back door is round the side (HOUSE.back radians toward +x),
// facing the garden. fog: how much the fog hides it (0-1; set it below the trees', and it shows as a great
// pale shape in the fog). Returns { g, wins (the window glass, to light up), smoke (the chimney top, in g) }.
const HOUSE = { r: 5.6, foot: 6.0, high: 3.4, cap: 8.2, capH: 3.3, back: 1.08 };
function toadstoolHouse(L, x, z, ry, fog, hot) {
  homeTextures();
  const { r, foot, high, cap: A, capH: B } = HOUSE, y0 = high - 0.2, g = group(L, x, 0, z, ry, hot);
  const tilt = Math.atan((foot - r) / high);
  put(L, new THREE.CylinderGeometry(r, foot, high, 28, 2, true).translate(0, high / 2, 0),
    mat({ map: T.homeStalk, color: 0xfff6e4, em: 0.08, fog, rep: [16, 2] }), 0, 0, 0, 0, null, g);
  // The cap, its pale spots, and the gills under the rim.
  put(L, new THREE.SphereGeometry(A, 28, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, B / A, 1), mat({ color: 0xb03a2e, em: 0.12, fog }), 0, y0, 0, 0, null, g);
  put(L, new THREE.ConeGeometry(A, 1.2, 40, 1, true).translate(0, 0.6, 0),
    mat({ map: T.homeGills, color: 0xf0e4c8, em: 0.08, fog, rep: [40, 1], side: THREE.DoubleSide }), 0, y0 - 0.01, 0, 0, null, g);
  const spotM = mat({ color: 0xf2ead4, em: 0.2, fog }), up = new THREE.Vector3(0, 1, 0);
  [[0, 0, 1.3], [3.2, 2.0, 0.9], [-3.6, 1.4, 1.0], [1.2, -3.8, 0.8], [-1.6, 4.4, 0.9], [5.4, -1.6, 0.7], [-5.6, -2.4, 0.75], [4.0, 5.2, 0.65],
    [-4.4, 5.6, 0.6], [6.4, 3.2, 0.55], [-6.8, 1.6, 0.55], [1.8, 6.6, 0.55], [-2.2, -6.0, 0.6], [2.6, -6.2, 0.55], [0.4, 3.1, 0.7], [-0.9, -1.8, 0.8], [6.6, -4.2, 0.5], [-6.2, -4.8, 0.5]]
    .forEach(([px, pz, s]) => {
      const k = Math.min(0.97, Math.hypot(px, pz) / A), py = y0 + B * Math.sqrt(1 - k * k);
      const m = put(L, new THREE.SphereGeometry(s, 7, 4).scale(1, 0.3, 1), spotM, px, py - 0.04, pz, 0, null, g);
      m.quaternion.setFromUnitVectors(up, new THREE.Vector3(px / (A * A), (py - y0) / (B * B), pz / (A * A)).normalize());
    });
  // Something set into the stalk at angle a (0 = the front, + toward +x): a group at its foot, facing out and
  // leaning back with the stalk, so whatever is put in it at height y sits on the stalk's face.
  const onStalk = (a) => {
    const d = new THREE.Group(), rr = foot + 0.1;
    d.position.set(Math.sin(a) * rr, 0, Math.cos(a) * rr); d.rotation.order = "YXZ"; d.rotation.y = a; d.rotation.x = -tilt;
    g.add(d); return d;
  };
  const frameM = mat({ color: 0x4a3420, fog }), knobM = mat({ color: 0xd8b040, em: 0.5, fog });
  const door = (a, rad, col) => {
    const d = onStalk(a), cy = rad + 0.02;
    put(L, new THREE.CircleGeometry(rad, 16), mat({ color: col, em: 0.15, fog }), 0, cy, 0.02, 0, null, d);
    for (let k = -2; k <= 2; k++) { const hh = Math.sqrt(1 - (k * 0.36) ** 2) * rad; put(L, boxG(0.04, hh * 1.9, 0.02), frameM, k * rad * 0.36, cy - hh * 0.95, 0.03, 0, null, d); }
    put(L, new THREE.TorusGeometry(rad + 0.06, 0.1, 4, 18), frameM, 0, cy, 0.03, 0, null, d);
    put(L, new THREE.SphereGeometry(0.09, 6, 4), knobM, rad * 0.5, cy, 0.08, 0, null, d);
    put(L, new THREE.CircleGeometry(rad * 0.9, 10, 0, Math.PI).rotateX(-Math.PI / 2), mat({ map: T.stone, color: 0xa09888, fog }), 0, 0.02, 0.1, 0, null, d);   // the doorstep
    return d;
  };
  { // the front door, and its snail knocker
    const d = door(0, 1.0, 0x2e5a2a);
    [[0, 0.13], [0.11, 0.09], [0.19, 0.05]].forEach(([dx, s]) => put(L, new THREE.SphereGeometry(s, 6, 4), knobM, -0.3 + dx, 1.4 + dx * 0.4, 0.1, 0, null, d));
  }
  door(HOUSE.back, 0.9, 0x6a4a2a);               // the back door, out to the garden
  const wins = [];
  [[-0.5, 1.7, 0.5], [0.42, 1.7, 0.45], [-1.2, 1.6, 0.42], [2.2, 1.7, 0.42], [-2.4, 1.7, 0.45], [3.1, 1.6, 0.4]].forEach(([a, y, rad]) => {
    const d = onStalk(a), m = mat({ color: 0x1a1612, em: 0.9, fog });
    put(L, new THREE.CircleGeometry(rad, 14), m, 0, y, 0.02, 0, null, d);
    put(L, new THREE.TorusGeometry(rad, 0.07, 4, 16), frameM, 0, y, 0.04, 0, null, d);
    put(L, boxG(0.05, rad * 2, 0.03), frameM, 0, y - rad, 0.05, 0, null, d); put(L, boxG(rad * 2, 0.05, 0.03), frameM, 0, y - 0.025, 0.05, 0, null, d);
    wins.push(m);
  });
  // The chimney, over the hearth inside, poking out of the cap.
  const cx = -3.4, cz = -2.6, k = Math.hypot(cx, cz) / A, cyy = y0 + B * Math.sqrt(1 - k * k);
  put(L, new THREE.CylinderGeometry(0.42, 0.5, 1.9, 8).translate(0, 0.95, 0), mat({ map: T.stone, color: 0x8a8278, fog }), cx, cyy - 0.6, cz, 0, null, g);
  return { g, wins, smoke: new THREE.Vector3(cx, cyy + 1.4, cz) };
}

// The house as the Tangled Wood (170-green-king-wedding.js) sees it: far off beyond the trees, a great shape
// in the fog. All through the story it is TO LET, and there's no way to it: a sign by the path says so.
// Once the Green King gives it to the dwarf (at the end), a path leads off to it: into its clearing, the
// garden room (mushGarden), where the fog lifts as he walks up to the door.
// show(): only at the first fork and in the cleared wood. Returns { g, tick }: call tick(t, dt) from L.update.
// Where it all is in the wood: the house, far off to the back left; the sign, beside the village track; and
// where the dwarf stands to read it (the path to the house starts there, at the end).
const MUSH_HOUSE_IN_WOOD = { house: [-13, -19], sign: [-6.3, 1.8], stand: [-5.9, 2.4] };
function mushHouseOutside(L, show) {
  const f = S.flags, given = () => !!(f.homeOwned || f.homeGiven);
  const [X, Z] = MUSH_HOUSE_IN_WOOD.house, [SX, SZ] = MUSH_HOUSE_IN_WOOD.sign, stand = MUSH_HOUSE_IN_WOOD.stand.slice();
  const lines = () => {
    if (f.orrinGone) return [["", "The toadstool house, at the edge of the Green King's wood. The TO LET sign has been turned round."],
      ["", "On the back, in green ink: FOR THE DWARF WHO OPENED THE EYE. IT'S YOURS. MIND THE DAMP. G.K."],
      ["Dwarf", "Mine?"],
      ["Sir Wendeline", "The Green King pays his debts, friend. Go on. Try the door."],
      () => { f.homeGiven = true; save(); renderExits(); setTimeout(() => goLevel("mushGarden", L.id), 0); }];
    if (f.sawToLet) return f.mazeDone ? [["", "The toadstool house. Still to let. Still no wizards."], ["Dwarf", "One day, maybe. When the road's done with me."]]
      : [["Dwarf", "Not now. I've a feast to get to."]];
    return [["", "Far off through the fog, beyond the trees, stands a toadstool the size of a house."],
      ["Dwarf", "Somebody lives in a mushroom."],
      ["Sir Wendeline", "Nobody lives in it, friend. Look at the sign."],
      ["", "A little sign by the path points at it: TO LET. HONEST HEARTS ONLY. NO WIZARDS."],
      ["Orrin", "Hmph. Rude."],
      () => { f.sawToLet = true; save(); }];
  };
  const { g, wins, smoke: top } = toadstoolHouse(L, X, Z, 0.3, 0.62, { name: "Toadstool house", show: () => show() && !given(), say: lines, stand });
  clickSpot(L, X, 0, Z + 3, 13, 7, 8, { name: "Your toadstool house", go: "mushGarden", show: () => show() && given(), stand });
  L.entries.mushGarden = [stand[0] + 0.3, stand[1] + 0.3];
  // The sign by the path, pointing off at it (turned round, with the Green King's note, at the end).
  const toLet = label(["TO LET", "NO WIZARDS"], 64, 26, "#e8dcc0", "#2a2018", "#5a4630"), note = label(["FOR THE", "DWARF. G.K."], 64, 26, "#e8dcc0", "#2e7a2a", "#5a4630");
  const sign = group(L, SX, 0, SZ, 0.5), signM = mat({ map: toLet, em: 0.25, fog: 0.5 });
  put(L, boxG(0.09, 1.3, 0.09), mat({ map: T.wood, fog: 0.5 }), 0, 0, 0, 0, null, sign);
  put(L, planeG(0.74, 0.3), signM, 0.12, 0.95, 0.06, 0, null, sign);
  put(L, new THREE.ConeGeometry(0.12, 0.2, 3).rotateZ(Math.PI / 2), mat({ color: 0x5a4630, fog: 0.5 }), -0.34, 1.1, 0.06, 0, null, sign);
  solidCircle(L, SX, SZ, 0.12, show);
  // Once it is his to take (the end of the story): a path off through the trees toward it.
  const path = group(L, SX, 0.03, SZ, Math.atan2(X - SX, Z - SZ));
  put(L, floorG(1.3, 11), mat({ map: T.dirt, color: 0xe0c8a0, rep: [1, 5], fog: 0.7 }), 0.5, 0, 5.2, 0, null, path);
  const smoke = riser(L, "smoke", 4, 0.7, [0xd8d8d0, 0xb8b8b0]);
  const at = new THREE.Vector3();
  let puffT = 0;
  const tick = (t, dt) => {
    const on = show();
    g.visible = sign.visible = on; path.visible = on && (given() || !!f.orrinGone);
    signM.uniforms.map.value = f.orrinGone ? note : toLet;
    wins.forEach((m) => m.uniforms.uColor.value.setHex(f.homeOwned ? 0xffc860 : 0x1a1612));
    if (on && f.homeOwned && (puffT -= dt) < 0) { puffT = 0.8; g.localToWorld(at.copy(top)); smoke.spawn(at.x, at.y, at.z); }
    smoke.tick(dt, t);
  };
  return { g, tick };
}

// ---------- inside ----------
// One round room, inside the stalk: a curved wall all round (stalk-coloured, or whatever the walls are
// painted), and over it a dome, the underside of the cap, its gills fanning out from the stalk's core,
// which runs up the middle of the room. chapterRoom builds a box, so its box is taken away and the round
// room built in its place. The front third of the circle is cut away, like a doll's house, so the fixed
// camera sees in: you look into the room through the cut, and the cut edge shows the cap's red skin.
// Walking is kept inside the circle (L.walkSide). Angles round the room are in degrees, 0 at the back,
// minus to the left, plus to the right (homeAt). Two round doors: the front door (to the garden clearing,
// in front of the house) on the left, and the back door (to the garden beds) on the right.
const HOME_R = 5.2, HOME_H = 2.6, HOME_DOME = 1.9, HOME_CUT = 120;   // radius, wall height, dome rise, walls run -CUT..CUT degrees
const homeAt = (deg, r) => [Math.sin(deg * Math.PI / 180) * r, -Math.cos(deg * Math.PI / 180) * r];
const homeTurn = (deg) => -deg * Math.PI / 180;   // a group turned this way faces the middle of the room
// Which door the dwarf last went through (the house and the garden each have two doors to the other room).
let HOME_DOOR = "front";
// Turns a geometry inside out, so it's seen (and lit) from inside.
function turnIn(g) {
  const ix = g.index.array, n = g.attributes.normal.array;
  for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
  for (let i = 0; i < n.length; i++) n[i] = -n[i];
  return g;
}
// A piece of the round wall, from angle d0 to d1, between heights y0 and y1 (seen from inside).
const homeWallG = (d0, d1, y0, y1, r = HOME_R) => turnIn(new THREE.CylinderGeometry(r, r, y1 - y0, Math.max(2, Math.round((d1 - d0) / 6)), 1, true,
  Math.PI - d1 * Math.PI / 180, (d1 - d0) * Math.PI / 180).translate(0, (y0 + y1) / 2, 0));

chapterRoom("mushHome", {
  ch: 0, name: "The Toadstool House", w: 2 * HOME_R, d: 2 * HOME_R, h: HOME_H, wall: "plaster", floor: "wood",
  light: { amb: 0x6a6258, dir: [0.2, -1, -0.3], dirCol: 0x4a4438, pts: [[[-2.9, 0.9, -2.9], 0xff9040, 6.5], [[0, 2.2, 0.55], 0xffd890, 8]] },
  fog: [0x1c140e, 14, 32],
  onEnter: [["", "Inside, the toadstool is one round room. A hearth, a bed, a table, and a great deal of nothing else."],
    ["Dwarf", "Bare as a beetle's shell."],
    ["Sir Wendeline", "Then fill it, friend. There's a garden out the back, and a frog with a cart who'll sell you anything."],
    ["", "On the mantel, somebody has left a tall, pointed, slightly singed hat."],
    ["Dwarf", "...I'm keeping that."]],
}, (L, R) => {
  homeTextures();
  const h = homeState;
  while (L.scene.children.length) L.scene.remove(L.scene.children[0]);   // (chapterRoom's box)
  const WALL_TEX = { plaster: T.homePlaster, spots: T.homeSpots, stripes: T.homeStripes, night: T.homeNight };
  const walls = [];   // every piece of wall that gets painted
  const wallM = (len, hh) => { const m = mat({ map: T.homePlaster, rep: [Math.max(1, Math.round(len / 1.4)), Math.max(1, Math.round(hh / 1.3))] }); walls.push(m); return m; };
  const arcLen = (d0, d1, r = HOME_R) => (d1 - d0) * Math.PI / 180 * r;

  // ---- the room: floor, wall, dome, the stalk's core ----
  const BED = 52, NICHE = 14.4;   // the bed's alcove, and how many degrees of wall either side of it are open
  put(L, new THREE.CircleGeometry(HOME_R, 40).rotateX(-Math.PI / 2), mat({ map: T.wood, color: 0xc8a888, rep: [7, 7] }));
  [[-HOME_CUT, BED - NICHE], [BED + NICHE, HOME_CUT]].forEach(([a, b]) => put(L, homeWallG(a, b, 0, HOME_H), wallM(arcLen(a, b), HOME_H)));
  put(L, homeWallG(BED - NICHE, BED + NICHE, 2.05, HOME_H), wallM(arcLen(BED - NICHE, BED + NICHE), 0.55));   // over the alcove
  put(L, homeWallG(-HOME_CUT, HOME_CUT, 0, 0.16, HOME_R - 0.02), mat({ map: T.wood, color: 0x5a3a22, rep: [24, 1] }));   // skirting
  // The dome: the underside of the cap. Gill lines in its texture, and thin gill plates hanging from it.
  const phi = (d) => 1.5 * Math.PI - d * Math.PI / 180;
  const gillM = mat({ map: T.homeGills, color: 0xfff8ec, em: 0.12, rep: [40, 1] });
  put(L, turnIn(new THREE.SphereGeometry(HOME_R, 40, 10, phi(HOME_CUT), 2 * HOME_CUT * Math.PI / 180, 0, Math.PI / 2).scale(1, HOME_DOME / HOME_R, 1)), gillM, 0, HOME_H, 0);
  const domeY = (r) => HOME_H + HOME_DOME * Math.sqrt(Math.max(0, 1 - (r / HOME_R) ** 2));
  const plateM = mat({ color: 0xe8dcc0, em: 0.3, side: THREE.DoubleSide });
  for (let d = -HOME_CUT + 3; d < HOME_CUT; d += 6) {
    const s = new THREE.Shape(), r0 = 0.45, r1 = HOME_R - 0.04, n = 10;
    for (let i = 0; i <= n; i++) { const r = r0 + (r1 - r0) * i / n; s[i ? "lineTo" : "moveTo"](r, domeY(r) + 0.02); }
    for (let i = n; i >= 0; i--) { const r = r0 + (r1 - r0) * i / n; s.lineTo(r, domeY(r) - 0.04 - 0.24 * Math.sin(Math.PI * i / n)); }
    put(L, new THREE.ShapeGeometry(s), plateM, 0, 0, 0, Math.PI / 2 - d * Math.PI / 180);
  }
  // The core of the stalk, up the middle, flaring where it meets the cap.
  const coreM = mat({ map: T.homeStalk, color: 0xf4ecda, rep: [2, 3] });
  put(L, new THREE.CylinderGeometry(0.2, 0.3, domeY(0) - 0.6, 10).translate(0, (domeY(0) - 0.6) / 2, 0), coreM);
  put(L, new THREE.CylinderGeometry(1.0, 0.2, 0.7, 12, 1, true).translate(0, domeY(0) - 0.25, 0), mat({ map: T.homeStalk, color: 0xf4ecda, side: THREE.DoubleSide, rep: [4, 1] }));
  put(L, new THREE.CylinderGeometry(0.42, 0.3, 0.14, 10).translate(0, 0.07, 0), coreM);
  // The cut: the cap's red skin and the stalk's flesh, where the front of the house is taken away.
  const skin = mat({ color: 0xb03a2e, em: 0.15 }), flesh = mat({ map: T.homeStalk, color: 0xd8ccb0 });
  [-HOME_CUT, HOME_CUT].forEach((d) => {
    const [x, z] = homeAt(d, HOME_R + 0.15);
    put(L, boxG(0.32, HOME_H, 0.08), flesh, x, 0, z, homeTurn(d) + Math.PI / 2);
    const pts = []; for (let i = 0; i <= 12; i++) { const r = HOME_R * Math.cos(i / 12 * Math.PI / 2) + 0.12; const [px, pz] = homeAt(d, r); pts.push(new THREE.Vector3(px, domeY(Math.max(0, r - 0.12)) + 0.18, pz)); }
    put(L, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.16, 5), skin);
  });
  put(L, new THREE.RingGeometry(HOME_R, HOME_R + 0.3, 24, 1, Math.PI / 2 - (360 - HOME_CUT) * Math.PI / 180, (360 - 2 * HOME_CUT) * Math.PI / 180).rotateX(-Math.PI / 2), flesh, 0, 0.015, 0);

  // ---- the walk: inside the circle, as far forward as the camera sees ----
  const camAt = [0, 3.15, 9.3], camLook = [0, 1.55, -0.7], camFov = 52, view = floorView(camAt, camLook, camFov), RW = HOME_R - 0.65;
  L.cams.length = 0; cam(L, camAt, camLook, camFov);
  L.walk = [-RW, RW, -RW, Math.min(3.6, view.front - 0.3)];
  L.walkSide = (z) => Math.max(0.3, Math.min(Math.sqrt(Math.max(0, RW * RW - z * z)), view.half(z) - 0.45));

  // Choosing among what he owns for one slot.
  const choose = (slot) => {
    const d = HOME_DECOR[slot], mine = d.opts.filter((o) => homeOwns(slot, o[0]));
    if (mine.length < 2) return [["Dwarf", "Nothing to swap it for yet. The frog's cart in the garden will have something."]];
    return [{ choices: mine.map((o) => [o[1], () => [() => { h().set[slot] = o[0]; save(); if (slot === "table" && o[0] === "chime") try { ringGlass(1047); } catch {} }, o[3]]]) }];
  };
  // Something standing against the wall at angle deg, r from the middle, facing in.
  const byWall = (deg, r, y, hot) => { const [x, z] = homeAt(deg, r); return group(L, x, y, z, homeTurn(deg), hot); };
  const P = (deg, r) => homeAt(deg, r);

  // ---- the doors: both round ----
  const roundDoor = (deg, rad, edge, fill, hot) => {
    const g = byWall(deg, HOME_R - 0.06, 0, hot), cy = rad + 0.04;
    put(L, new THREE.CircleGeometry(rad + 0.12, 18), mat({ color: 0x3a2a1a }), 0, cy, -0.01, 0, null, g);
    put(L, new THREE.CircleGeometry(rad, 18), mat({ color: fill, em: 0.12 }), 0, cy, 0.01, 0, null, g);
    for (let k = -2; k <= 2; k++) { const hh = Math.sqrt(1 - (k * 0.36) ** 2) * rad; put(L, boxG(0.035, hh * 1.9, 0.02), mat({ color: edge }), k * rad * 0.36, cy - hh * 0.95, 0.02, 0, null, g); }
    put(L, new THREE.TorusGeometry(rad + 0.06, 0.07, 4, 18), mat({ color: 0x2a1c10 }), 0, cy, 0.03, 0, null, g);
    put(L, new THREE.SphereGeometry(0.07, 6, 4), mat({ color: 0xd8b040, em: 0.5 }), -rad * 0.55, cy, 0.07, 0, null, g);
    return g;
  };
  const FRONT = -100, BACK = 100;
  roundDoor(FRONT, 0.95, "#1e2e16", 0x2e5a2a, { name: "Front door", exit: true, stand: P(FRONT, 3.9),
    run: () => { HOME_DOOR = "front"; goLevel("mushGarden", L.id); } });
  roundDoor(BACK, 0.88, "#3a2a1a", 0x6a4a2a, { name: "Back door to the garden", exit: true, stand: P(BACK, 3.9),
    run: () => { HOME_DOOR = "back"; goLevel("mushGarden", L.id); } });
  Object.defineProperty(L.entries, "mushGarden", { enumerable: true, get: () => P(HOME_DOOR === "back" ? BACK : FRONT, 3.55) });
  L.start = P(FRONT, 3.55);

  // ---- the hearth against the wall, and the mantel over it ----
  const HD = -44, [HX, HZ] = P(HD, 4.8);
  const hearth = byWall(HD, 4.8, 0, {
    name: "Hearth", stand: P(HD, 3.6),
    say: () => h().crops.turnip > 0 ? [{ choices: [
      ["Roast a turnip", () => [() => { h().crops.turnip--; save(); },
        ["", "The dwarf roasts a turnip on a stick. It tastes of smoke, and of not having to walk anywhere tomorrow."]]],
      ["Just warm your hands", () => [["", "A small fire, the right size for one dwarf and one pair of boots."]]]] }]
      : [["", "A small fire, the right size for one dwarf and one pair of boots."]],
  });
  const stone = mat({ map: T.stone, color: 0x9a9088 });
  put(L, boxG(1.5, 1.25, 0.5), stone, 0, 0, 0, 0, null, hearth);
  put(L, boxG(0.8, 0.7, 0.1), mat({ color: 0x0c0806 }), 0, 0.05, 0.22, 0, null, hearth);
  put(L, boxG(1.7, 0.08, 0.6), mat({ map: T.wood, color: 0x8a6a48 }), 0, 1.25, 0, 0, null, hearth);
  put(L, boxG(0.7, domeY(4.9) - 1.25, 0.4), stone, 0, 1.3, -0.08, 0, null, hearth);   // the flue, up into the cap
  const flames = [0, 1, 2].map((k) => put(L, new THREE.ConeGeometry(0.13 - k * 0.02, 0.4 - k * 0.06, 5).translate(0, 0.2, 0), mat({ color: [0xffb040, 0xff8030, 0xffe080][k], em: 1 }), (k - 1) * 0.16, 0.08, 0.3, 0, null, hearth));
  [0, 1].forEach((k) => put(L, boxG(0.6, 0.08, 0.08), mat({ map: T.wood, color: 0x3a2a1a }), 0, 0.05 + k * 0.03, 0.3, k * 0.6 - 0.3, null, hearth));
  solidCircle(L, ...P(HD, 4.85), 0.8);
  const mantel = group(L, 0, 1.33, 0.05, 0, { name: "Mantel", stand: P(HD, 3.6), say: () => choose("mantel") });
  hearth.add(mantel);
  put(L, boxG(1.6, 0.5, 0.3), mat({ alpha: 0 }), 0, 0, 0, 0, null, mantel);
  const hat = group(L, 0.58, 0, 0.12, 0, null); mantel.add(hat);
  put(L, new THREE.CylinderGeometry(0.2, 0.2, 0.03, 8), mat({ color: 0x32325e }), 0, 0.015, 0, 0, null, hat);
  put(L, new THREE.ConeGeometry(0.13, 0.42, 7).translate(0, 0.21, 0), mat({ color: 0x3a3a6a }), 0, 0.03, 0, 0, null, hat).rotation.z = -0.12;
  put(L, boxG(0.08, 0.05, 0.02), mat({ color: 0x14100c }), 0.03, 0.3, 0.09, 0, null, hat);   // the singe
  const horn = group(L, -0.68, 0, 0.12, 0, null); mantel.add(horn);
  [0, 1, 2, 3].forEach((k) => put(L, boxG(0.11 - k * 0.02, 0.12, 0.11 - k * 0.02), mat({ color: 0xd8c090 }), k * 0.09, 0.02 + k * k * 0.035, 0, 0, null, horn).rotation.z = -k * 0.3);

  // ---- the picture, the round windows ----
  const PIC_TEX = { map: T.homePicMap, gerald: T.homePicGerald, eye: T.homePicEye };
  const pic = byWall(-14, HOME_R - 0.05, 1.45, { name: "Picture nail", stand: P(-14, 3.9), say: () => choose("picture") });
  put(L, boxG(0.03, 0.03, 0.05), mat({ color: 0x2a2a2a }), 0, 0.72, 0, 0, null, pic);
  put(L, boxG(0.9, 0.9, 0.06), mat({ alpha: 0 }), 0, -0.05, 0, 0, null, pic);
  const frame = put(L, boxG(0.86, 0.7, 0.04), mat({ color: 0x5a4020 }), 0, 0, 0, 0, null, pic);
  const picMat = mat({ map: T.homePicMap });
  const canvas = put(L, planeG(0.74, 0.58), picMat, 0, 0.06, 0.045, 0, null, pic);
  const windowSay = [["", "Through the round window: the garden, the fence, and the frog pretending not to look in."]];
  [[8, 0.55], [80, 0.42]].forEach(([deg, rad], i) => {
    const w = byWall(deg, HOME_R - 0.06, 1.15, { name: "Round window", stand: P(deg, 3.9), say: windowSay });
    put(L, new THREE.CircleGeometry(rad, 14), mat({ map: T.homeWindow, em: 0.7 }), 0, rad, 0.03, 0, null, w);
    put(L, new THREE.TorusGeometry(rad, 0.06, 4, 16), mat({ color: 0x5a4630 }), 0, rad, 0.04, 0, null, w);
    put(L, new THREE.CylinderGeometry(0.06, 0.06, rad * 1.6, 6).rotateZ(Math.PI / 2), mat({ map: T.wood, color: 0x8a6a48 }), 0, -0.02, 0.08, 0, null, w);   // the sill
  });

  // ---- the bed, in its alcove ----
  const sleep = () => {
    busy = true; fade.style.opacity = 1;
    setTimeout(() => {
      const rain = homeSleep();
      fade.style.opacity = 0; busy = false; renderExits();
      say(rain ? HOME_RAIN : HOME_MORNINGS[h().day % HOME_MORNINGS.length]);
    }, 900);
  };
  { // the alcove: a little round recess in the wall, with a curtain either side
    const [cx, cz] = P(BED, HOME_R - 0.15), nook = group(L, cx, 0, cz, homeTurn(BED)), sx = 1.36, sz = 1.35;
    const back = wallM(5, 2.05);
    put(L, turnIn(new THREE.CylinderGeometry(1, 1, 2.05, 12, 1, true, Math.PI / 2, Math.PI).translate(0, 1.025, 0)).scale(sx, 1, sz), back, 0, 0, 0, 0, null, nook);
    put(L, new THREE.CircleGeometry(1, 12, Math.PI, Math.PI).rotateX(Math.PI / 2).scale(sx, 1, sz), mat({ map: T.homeStalk, color: 0xd8ccb0 }), 0, 2.05, 0, 0, null, nook);
    put(L, new THREE.CircleGeometry(1, 12, 0, Math.PI).rotateX(-Math.PI / 2).scale(sx, 1, sz), mat({ map: T.wood, color: 0xc8a888, rep: [2, 2] }), 0, 0.01, 0, 0, null, nook);
    const cloth = mat({ color: 0x8a3a2a, side: THREE.DoubleSide });
    [-1, 1].forEach((s) => put(L, planeG(0.42, 2.0), cloth, s * 1.2, 0.02, 0.1, s * 0.5, null, nook));
    put(L, boxG(2.7, 0.05, 0.05), mat({ color: 0x3a2a1a }), 0, 2.0, 0.12, 0, null, nook);
  }
  const bed = byWall(BED, HOME_R + 0.15, 0, {
    name: "Bed", stand: P(BED, 4.1),
    say: () => [...homeOnce("bed", [["Dwarf", "A bed. My own bed. It doesn't even have a knight snoring next to it."]]),
      { choices: [["Sleep till morning", () => [() => sleep()]], ["Change the quilt", () => choose("quilt")], ["Not yet", () => []]] }],
  });
  const bedIn = group(L, 0, 0, 0, Math.PI / 2); bed.add(bedIn);   // lengthways along the wall
  put(L, boxG(1.0, 0.35, 2.0), mat({ map: T.wood, color: 0x7a5a3a }), 0, 0, 0, 0, null, bedIn);
  put(L, boxG(1.0, 0.75, 0.1), mat({ map: T.wood, color: 0x6a4a2a }), 0, 0, -0.98, 0, null, bedIn);
  put(L, boxG(0.7, 0.1, 0.4), mat({ color: 0xe8e0d0 }), 0, 0.37, -0.68, 0, null, bedIn);
  const quiltMat = mat({ color: 0x6a4a32 });
  put(L, boxG(1.04, 0.1, 1.4), quiltMat, 0, 0.36, 0.26, 0, null, bedIn);
  solidCircle(L, ...P(BED, HOME_R + 0.1), 0.85);

  // ---- the table, round the stalk's core, and its stool ----
  const table = group(L, 0, 0, 0, 0, { name: "Table", stand: [0, 1.3], say: () => choose("table") });
  put(L, new THREE.CylinderGeometry(0.85, 0.85, 0.08, 16).translate(0, 0.04, 0), mat({ map: T.wood, color: 0xc89a6a }), 0, 0.66, 0, 0, null, table);
  [0.5, 2.6, 4.7].forEach((a) => put(L, boxG(0.07, 0.66, 0.07), mat({ color: 0x4a3420 }), Math.sin(a) * 0.65, 0, Math.cos(a) * 0.65, 0, null, table));
  solidCircle(L, 0, 0, 0.85);
  put(L, new THREE.CylinderGeometry(0.2, 0.2, 0.4, 7).translate(0, 0.2, 0), mat({ color: 0xc8b8a0 }), 1.2, 0, 0.45);
  put(L, new THREE.SphereGeometry(0.24, 7, 4, 0, 6.3, 0, 1.6).scale(1, 0.45, 1), mat({ color: 0xa83a30 }), 1.2, 0.38, 0.45);
  const onTable = { candle: group(L, -0.25, 0.74, 0.5), poppies: group(L, -0.25, 0.74, 0.5), chime: group(L, -0.25, 0.74, 0.5) };
  Object.values(onTable).forEach((g) => table.add(g));
  put(L, boxG(0.07, 0.12, 0.07), mat({ color: 0xe8e0c8 }), 0, 0, 0, 0, null, onTable.candle);
  const candleFlame = put(L, new THREE.ConeGeometry(0.03, 0.09, 4).translate(0, 0.045, 0), mat({ color: 0xffd060, em: 1 }), 0, 0.12, 0, 0, null, onTable.candle);
  put(L, new THREE.CylinderGeometry(0.09, 0.07, 0.2, 7).translate(0, 0.1, 0), mat({ color: 0x8a6a4a }), 0, 0, 0, 0, null, onTable.poppies);
  [[-0.07, 0.34, 0.02], [0.06, 0.4, -0.03], [0, 0.31, 0.06]].forEach(([px, py, pz]) => {
    put(L, boxG(0.015, py - 0.18, 0.015), mat({ color: 0x3e6a2c }), px, 0.18, pz, 0, null, onTable.poppies);
    put(L, new THREE.SphereGeometry(0.06, 6, 4).scale(1, 0.6, 1), mat({ color: 0xd82a20, em: 0.3 }), px, py, pz, 0, null, onTable.poppies);
  });
  const chime = put(L, new THREE.CylinderGeometry(0.06, 0.07, 0.34, 6).translate(0, 0.17, 0), mat({ color: 0xb0e0f0, em: 0.5, alpha: 0.7 }), 0, 0, 0, 0, null, onTable.chime);

  // ---- the rug (or the bare boards where one would go): round, under the table ----
  const RUG_TEX = { moss: T.homeRugMoss, poppy: T.homeRugPoppy, beetle: T.homeRugBeetle };
  const rugMat = mat({ map: T.homeRugMoss });
  const rug = put(L, new THREE.CircleGeometry(1.75, 20).rotateX(-Math.PI / 2), rugMat, 0, 0.05, 0.2);
  const chest = byWall(-80, 4.75, 0, { name: "Rug chest", stand: P(-80, 3.85), say: () => choose("rug") });
  put(L, boxG(0.8, 0.4, 0.45), mat({ map: T.wood, color: 0x7a5232 }), 0, 0, 0, 0, null, chest);
  put(L, boxG(0.84, 0.08, 0.49), mat({ map: T.wood, color: 0x5a3a22 }), 0, 0.4, 0, 0, null, chest);
  put(L, boxG(0.08, 0.1, 0.03), mat({ color: 0xd8b040 }), 0, 0.33, 0.24, 0, null, chest);
  solidCircle(L, ...P(-80, 4.75), 0.45);

  // ---- the lantern, hung from the stalk's core over the table ----
  const LANTERN_COL = { plain: 0xffd890, green: 0x80ff70, glow: 0x60c8ff };
  put(L, boxG(0.04, 0.04, 0.6), mat({ color: 0x2a2a2a }), 0, 2.62, 0.25);   // its bracket
  const lantern = group(L, 0, 2.2, 0.55, 0, { name: "Lantern", stand: [0.7, 1.35], say: () => choose("lantern") });
  put(L, boxG(0.02, 0.26, 0.02), mat({ color: 0x2a2a2a }), 0, 0.25, 0, 0, null, lantern);
  put(L, boxG(0.5, 0.9, 0.5), mat({ alpha: 0 }), 0, -0.2, 0, 0, null, lantern);
  const lampMat = mat({ color: 0xffd890, em: 1 });
  put(L, boxG(0.2, 0.26, 0.2), lampMat, 0, 0, 0, 0, null, lantern);
  put(L, boxG(0.26, 0.03, 0.26), mat({ color: 0x2a2a2a }), 0, 0.26, 0, 0, null, lantern);
  put(L, boxG(0.26, 0.03, 0.26), mat({ color: 0x2a2a2a }), 0, -0.03, 0, 0, null, lantern);

  // ---- pots of paint, for the walls ----
  const paint = byWall(-66, 4.7, 0, { name: "Pots of paint", stand: P(-66, 3.85),
    say: () => [...homeOnce("paint", [["", "Pots of paint and a stiff old brush, for the walls."]]), ...choose("walls")] });
  [[0, 0, 0xd8ccb0], [0.24, 0.08, 0xb03a2e], [0.1, 0.26, 0x3e6a34]].forEach(([px, pz, col]) => {
    put(L, new THREE.CylinderGeometry(0.1, 0.1, 0.2, 7).translate(0, 0.1, 0), mat({ color: 0x8a8a90 }), px - 0.12, 0, pz - 0.12, 0, null, paint);
    put(L, new THREE.CircleGeometry(0.085, 7).rotateX(-Math.PI / 2), mat({ color: col }), px - 0.12, 0.205, pz - 0.12, 0, null, paint);
  });
  solidCircle(L, ...P(-66, 4.7), 0.3);

  // ---- the Balefire Wireless ----
  const [RX, RZ] = P(24, 4.65);
  const radio = byWall(24, 4.65, 0, { name: "Balefire Wireless", stand: P(24, 3.7), say: radioMenu });
  put(L, boxG(0.7, 0.75, 0.5), mat({ map: T.wood, color: 0x6a4a2a }), 0, 0, 0, 0, null, radio);
  put(L, boxG(0.46, 0.3, 0.3), mat({ map: T.wood, color: 0x9a6a3a }), 0, 0.75, 0, 0, null, radio);
  const hornG = put(L, new THREE.ConeGeometry(0.2, 0.36, 8, 1, true).translate(0, 0.18, 0), mat({ color: 0xd8b040, em: 0.3, side: THREE.DoubleSide }), 0.12, 1.2, 0.05, 0, null, radio);
  hornG.rotation.z = Math.PI - 0.5;
  const crystal = put(L, new THREE.OctahedronGeometry(0.07, 0), mat({ color: 0x1a1a1a, em: 1 }), -0.12, 0.88, 0.16, 0, null, radio);
  put(L, boxG(0.05, 0.05, 0.03), mat({ color: 0x2a2018 }), 0.1, 0.85, 0.16, 0, null, radio);
  solidCircle(L, RX, RZ, 0.45);
  const noteTex = C(8, 10, (x) => { x.fillStyle = "#ffe890"; x.fillRect(5, 0, 1, 8); x.fillRect(2, 6, 4, 3); x.fillRect(5, 0, 3, 2); }, false);
  const notes = [0, 1, 2].map(() => put(L, planeG(0.2, 0.25), mat({ map: noteTex, em: 1, alpha: 0.9, side: THREE.DoubleSide }), RX, 1.4, RZ));

  // ---- Sir Wendeline, by the fire, with her errands ----
  const party = () => [["Sir Wendeline", "Look at this place. A rug, a lamp, a picture on the wall. It's a home, friend."],
    ["", "There is a knock at the round green door. Then several more knocks, at different heights."],
    ["", "Nevira, with a pie. The Green King and his bride, with a bigger pie. Old Moss, with a barrel. The frog, with his fiddle."],
    ["Dwarf", "I only have one stool."],
    ["Sir Wendeline", "Then we'll stand. Somebody put the wireless on."],
    () => { h().party = true; save(); },
    ["", "They stay until the lantern burns low, and nobody mentions a wizard once."],
    ...radioNext()];
  const errand = () => {
    const s = h();
    if (!s.party && homeAllFurnished()) return party();
    const o = HOME_ORDERS[s.order];
    if (!o) return [[["Sir Wendeline", "No errands today. Sit down, friend. You've earned a sit."]],
      [["Sir Wendeline", "I keep reaching for my sword, and there's nothing to point it at. It's lovely."]],
      [["Sir Wendeline", "Do you ever miss the road? No. Nor do I. Not before breakfast."]]][s.day % 3];
    if ((s.crops[o[0]] || 0) >= o[1]) return [() => { s.crops[o[0]] -= o[1]; s.acorns += o[2]; s.order++; save(); }, o[4]];
    return s.asked === s.order ? [o[3], ["Sir Wendeline", "No hurry. Things grow when they grow."]] : [() => { s.asked = s.order; save(); }, o[3]];
  };
  const knight = addChar(L, "knight", ...P(-60, 3.35), 1.2, { name: "Sir Wendeline", say: errand, stand: P(-56, 2.5) });
  // Bunting round the wall, after the housewarming.
  const bunting = group(L, 0, 0, 0);
  for (let d = -100; d <= 100; d += 10) {
    const [x, z] = P(d, HOME_R - 0.3), sag = Math.abs(Math.sin((d + 100) / 20 * Math.PI)) * 0.22;
    put(L, new THREE.ConeGeometry(0.1, 0.2, 3).rotateX(Math.PI), mat({ color: [0xb03a2e, 0xd8a040, 0x4a7a34, 0x3a5a8a][((d + 100) / 10) % 4], em: 0.3 }), x, HOME_H - 0.12 - sag, z, homeTurn(d), null, bunting);
  }

  L.update = (t, dt) => {
    const s = h(), set = (slot) => homeSet(slot);
    homeGrow(dt); radioTick();
    walls.forEach((m) => { m.uniforms.map.value = WALL_TEX[set("walls")] || T.homePlaster; });
    const r = set("rug"); rug.visible = r !== "none"; if (RUG_TEX[r]) rugMat.uniforms.map.value = RUG_TEX[r];
    const q = set("quilt");
    quiltMat.uniforms.map.value = q === "patch" ? T.homeQuiltPatch : WHITE;
    quiltMat.uniforms.uColor.value.setHex(q === "patch" ? 0xffffff : q === "royal" ? 0x6a3a9a : 0x6a4a32);
    Object.keys(onTable).forEach((k) => { onTable[k].visible = set("table") === k; });
    candleFlame.scale.y = 1 + Math.sin(t * 14) * 0.2;
    chime.material.uniforms.uEm.value = 0.5 + Math.sin(t * 2) * 0.15;
    const p = set("picture"); frame.visible = canvas.visible = p !== "nail"; if (PIC_TEX[p]) picMat.uniforms.map.value = PIC_TEX[p];
    hat.visible = set("mantel") === "hat"; horn.visible = set("mantel") === "horn";
    const lc = LANTERN_COL[set("lantern")] || LANTERN_COL.plain;
    lampMat.uniforms.uColor.value.setHex(lc);
    G.uPtCol.value[1].setHex(lc).multiplyScalar(0.9 + Math.sin(t * 5) * 0.05);
    G.uPtCol.value[0].setHex(0xff9040).multiplyScalar(0.85 + Math.sin(t * 9) * 0.1 + Math.sin(t * 23) * 0.05);
    flames.forEach((m, k) => m.scale.set(1, 1 + Math.sin(t * (9 + k * 3) + k) * 0.25, 1));
    bunting.visible = !!s.party;
    // The wireless: the crystal glows with the song, and notes drift out of the horn.
    const on = s.radio.on;
    crystal.material.uniforms.uColor.value.setHex(on ? 0x80ffc0 : 0x1a2a22).multiplyScalar(on ? 0.6 + SONG.energy * 0.6 : 1);
    crystal.rotation.y = t * (on ? 2 : 0.2);
    notes.forEach((m, k) => {
      const a = (t * 0.5 + k / 3) % 1;
      m.visible = on; m.position.set(RX - 0.2 - a * 0.9 + Math.sin(t * 2 + k) * 0.1, 1.35 + a * 0.9, RZ + 0.3 + a * 0.3);
      m.rotation.y = Math.atan2(curCam.position.x - m.position.x, curCam.position.z - m.position.z);
    });
    knight.face = L.player.pos.x < knight.pos.x ? -1 : 1;
  };
  if (location.hash.startsWith("#shot")) L.home = { choose, sleep, errand };
});
delete ROOM_CHAPTER.mushHome; CHECKPOINTS.pop();
sceneGoal("mushHome", homeGoal);
RETURNS.mushHome = () => [];

// ---------- the garden ----------
// The clearing round the house: the front door faces the path in from the Tangled Wood, and the garden
// (eight beds, the frog's cart) is round the side, by the back door. Coming in from the wood the fog is as
// thick as the wood's: the house is a great shape in it, and the garden can't be seen. The fog lifts as the
// dwarf walks in toward the house, and comes down again as he walks back out to the path.
// The first time (at the end of the story, the Green King's gift: S.flags.homeGiven) he walks up and
// knocks, and the house is his (S.flags.homeOwned). The garden's own story waits till then.
const GARDEN_INTRO = [["", "Behind the house, a patch of garden. Eight beds of dark earth, a water butt, and a scarecrow with nothing to scare."],
  ["", "By the fence stands a cart. Behind the cart sits the frog from the wedding, in a new and even smaller hat."],
  ["Frog", "Morning! Seeds, sundries, soft furnishings. I buy vegetables. I sell everything else."],
  ["Frog", "Turnip seed's in the box by the bench. First lot's free. After that you're a farmer, and I'm sorry."]];
chapterRoom("mushGarden", {
  ch: 0, name: "The Toadstool Garden", outdoor: true, w: 16, d: 11, floor: "grass", floorColor: 0x7f946a,
  light: { amb: 0xa8a890, dir: [0.4, -1, -0.3], dirCol: 0x807860, pts: [] },
  fog: [0xa8c8e0, 16, 44],
  onEnter: () => (S.flags.homeOwned ? [() => { S.flags.gardenHeard = true; save(); }, ...GARDEN_INTRO] : [() => { S.flags.walkedUp = true; save(); }]),
}, (L) => {
  frogSprite(); homeTextures();
  const h = homeState, f = S.flags;
  L.walk = [-7.3, 7.3, -4.9, 4.8]; L.walkSide = null;
  followCam(L, 3.2, 7.6, 3.6, [-3.6, 3.6]);

  // ---- the house, its two doors, the way back to the wood ----
  const HX = -4.8, HZ = -5.8, doorAt = (a, r) => [HX + Math.sin(a) * r, HZ + Math.cos(a) * r];
  const house = toadstoolHouse(L, HX, HZ, 0, 0.55, null);
  solidCircle(L, HX, HZ, HOUSE.foot + 0.05);
  const frontStand = doorAt(0, 6.45), backStand = doorAt(HOUSE.back, 6.65);
  const goIn = (door) => { HOME_DOOR = door; goLevel("mushHome", L.id); };
  const [fx, fz] = doorAt(0, 6.0), [bx, bz] = doorAt(HOUSE.back, 6.0);
  clickSpot(L, fx, 0, fz, 2.2, 2.2, 0.6, { name: "Front door", show: () => !f.homeOwned, stand: frontStand,
    say: () => [["", "The snail knocker gives a small, polite click. The door swings open."],
      () => { f.homeOwned = true; save(); renderExits(); setTimeout(() => goIn("front"), 0); }] });
  clickSpot(L, fx, 0, fz, 2.2, 2.2, 0.6, { name: "Front door", exit: true, show: () => !!f.homeOwned, stand: frontStand, run: () => goIn("front") });
  clickSpot(L, bx, 0, bz, 2.0, 2.0, 1.2, { name: "Back door of the house", exit: true, show: () => !!f.homeOwned, stand: backStand, run: () => goIn("back") });
  Object.defineProperty(L.entries, "mushHome", { enumerable: true, get: () => (HOME_DOOR === "back" ? doorAt(HOUSE.back, 6.95) : doorAt(0, 6.75)) });
  const ENTRY = [-6.3, 4.3];
  L.entries.weddingWood = ENTRY.slice(); L.start = doorAt(0, 6.75);
  exitPost(L, -7.4, 3.6, { name: "Path to the Tangled Wood", exit: true, stand: [-6.7, 4.0],
    run: () => { h().radio.on = false; playTrack(HOME_SONG); goLevelPlain("weddingWood", L.id); } }, "TANGLED WOOD");   // (no title card for stepping out)
  const dirt = mat({ map: T.dirt, color: 0xe0c8a0, rep: [1, 3] });
  const strip = (x0, z0, x1, z1, wd) => put(L, floorG(wd, Math.hypot(x1 - x0, z1 - z0)), dirt, (x0 + x1) / 2, 0.03, (z0 + z1) / 2, Math.atan2(x1 - x0, z1 - z0));
  strip(-7.2, 6.4, ...frontStand, 1.3);
  strip(frontStand[0], frontStand[1] + 0.2, 1.6, -0.2, 0.9);   // round to the garden
  // The fence round the garden, and the wood beyond.
  const wood = mat({ map: T.wood, color: 0x9a7a52 });
  for (let x = 1.6; x <= 7.6; x += 0.55) put(L, boxG(0.1, 0.8 + ((x * 7) % 1) * 0.08, 0.06), wood, x, 0, -5.2);
  [0.3, 0.6].forEach((y) => put(L, boxG(6.1, 0.07, 0.04), wood, 4.6, y, -5.24));
  [[7.8, -4.2], [7.8, -2.4], [7.8, -0.6], [7.8, 1.2], [7.8, 3.0]].forEach(([x, z]) => put(L, boxG(0.08, 0.85, 0.1), wood, x, 0, z));
  [0.35, 0.65].forEach((y) => put(L, boxG(0.04, 0.07, 7.2), wood, 7.8, y, -0.6));
  const bark = mat({ color: 0x3a3428 }), leaf = mat({ color: 0x3e6a34 }), leafDark = mat({ color: 0x2e5028 });
  [[2.6, -7.4], [5.2, -8.0], [7.6, -6.6], [9.8, -3.4], [10.0, 0.6], [9.6, 4.2], [-11.6, -2.0], [-11.0, 2.6], [-10.2, 6.0], [0.6, -12.5], [4.2, -11.2],
    [8.4, -10.2], [-12.4, -8.4], [-6.4, -14.6], [-1.6, -13.4], [12.2, -6.8], [-8.8, 8.6]]
    .forEach(([x, z], i) => crookedTree(L, x, z, 3.2 + (i % 3) * 0.8, { bark, leaf: i % 2 ? leaf : leafDark }));
  // The fog: as thick as the wood's at the way in, lifting as he walks in.
  const THICK = [0xb0bca4, 1.5, 11], CLEAR = [0xa8c8e0, 16, 44], cT = new THREE.Color(THICK[0]), cC = new THREE.Color(CLEAR[0]), fc = new THREE.Color();
  let lift = -1, puffT = 0;
  const smoke = riser(L, "smoke", 4, 0.5, [0xd8d8d0, 0xb8b8b0]), puffAt = new THREE.Vector3();
  const outside = (t, dt) => {
    const p = L.player.pos, k0 = Math.min(1, Math.max(0, (Math.hypot(p.x - ENTRY[0], p.y - ENTRY[1]) - 0.8) / 3.4)), k = k0 * k0 * (3 - 2 * k0);
    if (Math.abs(k - lift) > 0.003) {
      lift = k; fc.copy(cT).lerp(cC, k);
      L.fog = [fc.getHex(), THICK[1] + (CLEAR[1] - THICK[1]) * k, THICK[2] + (CLEAR[2] - THICK[2]) * k]; L.bg = L.fog[0]; applyLight(L);
    }
    house.wins.forEach((m) => m.uniforms.uColor.value.setHex(f.homeOwned ? 0xffc860 : 0x1a1612));
    if (f.homeOwned && (puffT -= dt) < 0) { puffT = 0.8; house.g.localToWorld(puffAt.copy(house.smoke)); smoke.spawn(puffAt.x, puffAt.y, puffAt.z); }
    smoke.tick(dt, t);
  };

  // ---- the beds ----
  const soilDry = mat({ map: T.dirt, color: 0xb89a78 }), soilWet = mat({ map: T.dirt, color: 0x6a5038 });
  const green = mat({ color: 0x4e8a34 }), greenDark = mat({ color: 0x35682a });
  const M = { turnip: mat({ color: 0xd8c8e0 }), turnipTop: mat({ color: 0x8a4a9a }), stem: mat({ color: 0x3e6a2c }), poppy: mat({ color: 0xd82a20, em: 0.3 }), bud: mat({ color: 0x5a8a3a }),
    pumpkin: mat({ color: 0xe07a20, em: 0.15 }), pumpkinGreen: mat({ color: 0x6a8a3a }), glowStalk: mat({ color: 0xc8e8e0, em: 0.4 }), glow: mat({ color: 0x60d8ff, em: 1 }), glowDim: mat({ color: 0x3a8aa0, em: 0.5 }) };
  const SPOTS = [[-0.28, -0.2], [0.28, -0.2], [-0.28, 0.2], [0.28, 0.2]];
  function drawPlant(g, crop, stage) {
    while (g.children.length) g.remove(g.children[0]);
    if (!crop) return;
    const k = [0.35, 0.6, 0.85, 1][stage];
    SPOTS.forEach(([x, z], i) => {
      const s = group(L, x, 0.12, z, i * 1.3); L.scene.remove(s); g.add(s);
      if (crop === "turnip") {
        [-0.5, 0, 0.5].forEach((a) => put(L, boxG(0.04, 0.3 * k, 0.02), a ? greenDark : green, 0, 0, 0, a, null, s).rotation.z = a * 0.7);
        if (stage >= 2) { put(L, new THREE.SphereGeometry(0.1 * k, 6, 5), M.turnip, 0, 0.02, 0, 0, null, s); put(L, new THREE.SphereGeometry(0.075 * k, 6, 4), M.turnipTop, 0, 0.07, 0, 0, null, s); }
      } else if (crop === "poppy") {
        put(L, boxG(0.025, 0.5 * k, 0.025), M.stem, 0, 0, 0, 0, null, s);
        put(L, boxG(0.12, 0.02, 0.05), green, 0, 0.12 * k, 0, 0.5, null, s);
        if (stage === 2) put(L, new THREE.SphereGeometry(0.04, 5, 4), M.bud, 0, 0.5 * k, 0, 0, null, s);
        if (stage === 3) put(L, new THREE.SphereGeometry(0.09, 7, 4).scale(1, 0.55, 1), M.poppy, 0, 0.5, 0, 0, null, s);
      } else if (crop === "pumpkin") {
        [0, 1.6, 3.2, 4.8].slice(0, 2 + stage).forEach((a) => put(L, boxG(0.16 * k + 0.04, 0.015, 0.1), a % 3 ? green : greenDark, Math.cos(a) * 0.1, 0.01, Math.sin(a) * 0.1, a, null, s));
        if (stage >= 2) put(L, new THREE.SphereGeometry(stage === 3 ? 0.15 : 0.08, 8, 5).scale(1, 0.75, 1), stage === 3 ? M.pumpkin : M.pumpkinGreen, 0, stage === 3 ? 0.1 : 0.05, 0, 0, null, s);
      } else {
        put(L, new THREE.CylinderGeometry(0.025, 0.035, 0.26 * k, 5).translate(0, 0.13 * k, 0), M.glowStalk, 0, 0, 0, 0, null, s);
        put(L, new THREE.SphereGeometry(0.12 * k, 7, 4, 0, 6.3, 0, 1.6).scale(1, 0.7, 1), stage === 3 ? M.glow : M.glowDim, 0, 0.24 * k, 0, 0, null, s);
      }
    });
  }
  const dropMat = mat({ color: 0x60b0ff, em: 1 }), ripeMat = mat({ color: 0xffd040, em: 1 });
  const stateOf = (i) => { const p = h().plots[i]; return !p ? "empty" : p.s >= 3 ? "ripe" : p.wet ? "growing" : "thirsty"; };
  // Doing one bed. With the right tool, the same job is done on every bed that needs it.
  const each = (i, state, tool, fn) => { (h().tools[tool] ? h().plots.map((_, j) => j) : [i]).forEach((j) => { if (j === i || stateOf(j) === state) fn(j); }); };
  // The seed kinds he owns, the one he planted last first.
  const owned = () => { const s = h(); return [s.seed, ...HOME_CROP_IDS.filter((c) => s.seeds[c] && c !== s.seed)]; };
  const cap = (t) => t[0].toUpperCase() + t.slice(1);
  function sow(i, c) {
    const s = h(); s.seed = c;
    each(i, "empty", "drill", (j) => { s.plots[j] = { c, s: 0, wet: false, t: 0 }; });
    save(); renderExits();
    return [...homeOnce("sow", [["Dwarf", "In you go. Grow legs and I'll be cross."], ["", "Water it, wait, and water it again. Three drinks and it's ready to pick."]]),
      ...(c === "turnip" ? [] : homeOnce("sow_" + c, [HOME_CROPS[c].sow]))];
  }
  // crop: plant this without asking (tests). Otherwise, with more than one kind of seed, he's asked which.
  function plotAct(i, crop) {
    const s = h(), st = stateOf(i);
    L.player.hopT = 0.3;
    if (st === "empty") {
      const kinds = owned();
      if (crop || kinds.length < 2) return homeTell(sow(i, crop || kinds[0]));
      return say([{ choices: [...kinds.map((c) => [cap(HOME_CROPS[c].name), () => sow(i, c)]), ["Leave it empty", () => []]] }]);
    }
    if (st === "thirsty") { each(i, "thirsty", "can", (j) => { s.plots[j].wet = true; }); save(); return; }
    if (st === "growing") return homeTell(homeOnce("wait", [["Dwarf", "It's had its drink. Now it wants leaving alone. Don't we all."]]));
    const lines = [];
    each(i, "ripe", "barrow", (j) => {
      const c = s.plots[j].c; s.plots[j] = null;
      if (c === "turnip" && ++s.picked % 5 === 0) {
        lines.push(["", "This one has legs. It looks at the dwarf, squeaks, and runs off under the fence."], ["Dwarf", "Every time."]);
        return;
      }
      s.crops[c] = (s.crops[c] || 0) + 1;
      lines.push(...homeOnce("pick_" + c, [HOME_CROPS[c].pick]));
    });
    save(); renderExits();
    homeTell(lines);
  }
  const beds = [];
  for (let i = 0; i < 8; i++) {
    const x = 2.4 + (i % 4) * 1.35, z = i < 4 ? -3.1 : -1.4;
    const g = group(L, x, 0, z, 0, {
      get name() {
        const p = h().plots[i], st = stateOf(i), c = p && HOME_CROPS[p.c].name;
        return st === "empty" ? (owned().length > 1 ? "Empty bed: choose what to plant" : "Empty bed: plant " + HOME_CROPS[h().seed].name) : st === "ripe" ? "Ripe " + c + ": pick them"
          : st === "thirsty" ? c[0].toUpperCase() + c.slice(1) + ": thirsty, water them" : c[0].toUpperCase() + c.slice(1) + ": growing";
      },
      run: () => plotAct(i), stand: [x, z + 0.72],
    });
    const dry = put(L, boxG(1.15, 0.12, 0.85), soilDry, 0, 0, 0, 0, null, g), wet = put(L, boxG(1.15, 0.12, 0.85), soilWet, 0, 0, 0, 0, null, g);
    put(L, boxG(1.25, 0.08, 0.06), wood, 0, 0, 0.44, 0, null, g); put(L, boxG(1.25, 0.08, 0.06), wood, 0, 0, -0.44, 0, null, g);
    const plant = new THREE.Group(); plant.scale.set(1.25, 1.6, 1.25); g.add(plant);
    const mark = put(L, new THREE.OctahedronGeometry(0.07, 0), dropMat, 0, 0.9, 0, 0, null, g);
    beds.push({ dry, wet, plant, mark, key: "" });
  }

  // ---- the seed box on its bench ----
  const bench = group(L, 0.6, 0, 0.2, 0, {
    name: "Seed box", stand: [0.6, 0.85],
    say: () => {
      const s = h(), mine = HOME_CROP_IDS.filter((c) => s.seeds[c]);
      if (mine.length < 2) return [["", "A box of turnip seed. The frog sells other sorts, when there are acorns to spare."]];
      return [{ choices: mine.map((c) => [HOME_CROPS[c].name[0].toUpperCase() + HOME_CROPS[c].name.slice(1), () => [() => { s.seed = c; save(); }, HOME_CROPS[c].sow]]) }];
    },
  });
  put(L, boxG(1.1, 0.08, 0.4), wood, 0, 0.42, 0, 0, null, bench);
  [-0.45, 0.45].forEach((x) => put(L, boxG(0.08, 0.42, 0.36), wood, x, 0, 0, 0, null, bench));
  put(L, boxG(0.4, 0.2, 0.28), mat({ map: T.crate || T.wood, color: 0xc8a878 }), 0, 0.5, 0, 0, null, bench);
  solidOf(L, bench);

  // ---- the water butt, the scarecrow, the tools ----
  const butt = group(L, 2.0, 0, -4.5, 0, { name: "Water butt", stand: [2.0, -3.85],
    say: [["", "A barrel of rainwater with a frog-sized ladder inside. The frog says it's for emergencies."]] });
  put(L, new THREE.CylinderGeometry(0.34, 0.3, 0.8, 9).translate(0, 0.4, 0), mat({ map: T.wood, color: 0x8a6a4a }), 0, 0, 0, 0, null, butt);
  put(L, new THREE.CircleGeometry(0.31, 9).rotateX(-Math.PI / 2), mat({ color: 0x3a6a9a, em: 0.3 }), 0, 0.76, 0, 0, null, butt);
  const crow = group(L, 5.0, 0, -4.45, 0, { name: "Scarecrow", stand: [5.0, -3.8],
    say: () => [[["", "A scarecrow in a long purple scarf. The crows sit on it. It doesn't seem to mind."]],
      [["Dwarf", "You're wearing his scarf. It suits you better."]]][h().day % 2] });
  put(L, boxG(0.07, 1.5, 0.07), wood, 0, 0, 0, 0, null, crow); put(L, boxG(1.0, 0.07, 0.07), wood, 0, 1.05, 0, 0, null, crow);
  put(L, new THREE.SphereGeometry(0.17, 7, 5), mat({ color: 0xd8c890 }), 0, 1.5, 0, 0, null, crow);
  put(L, boxG(0.3, 0.1, 0.22), mat({ color: 0x5a3a8a }), 0, 1.25, 0, 0, null, crow);
  const scarf = put(L, planeG(0.12, 0.5).translate(0, -0.5, 0), mat({ color: 0x5a3a8a, side: THREE.DoubleSide }), 0.12, 1.28, 0.1, 0, null, crow);
  const toolG = { can: group(L, 2.8, 0, -4.5), barrow: group(L, 6.6, 0, -4.3, 0.4), drill: group(L, 1.5, 0, 1.3, 0.6) };
  put(L, new THREE.CylinderGeometry(0.13, 0.13, 0.26, 7).translate(0, 0.13, 0), mat({ color: 0x8a9aa8 }), 0, 0, 0, 0, null, toolG.can);
  put(L, boxG(0.5, 0.03, 0.03), mat({ color: 0x8a9aa8 }), 0.25, 0.16, 0, 0, null, toolG.can).rotation.z = 0.4;
  put(L, boxG(0.7, 0.25, 0.45), wood, 0, 0.2, 0, 0, null, toolG.barrow);
  put(L, new THREE.CylinderGeometry(0.15, 0.15, 0.05, 8).rotateX(Math.PI / 2).translate(0, 0.15, 0), mat({ color: 0x3a2a1a }), 0.45, 0, 0, 0, null, toolG.barrow);
  put(L, boxG(0.5, 0.2, 0.3), wood, 0, 0.18, 0, 0, null, toolG.drill);
  [-0.2, 0.2].forEach((z) => put(L, new THREE.CylinderGeometry(0.14, 0.14, 0.04, 8).rotateX(Math.PI / 2).translate(0, 0.14, 0), mat({ color: 0x3a2a1a }), 0, 0, z, 0, null, toolG.drill));

  // ---- the frog and his cart ----
  const cart = group(L, 5.9, 0, 1.4, -0.25);
  put(L, boxG(1.3, 0.35, 0.8), wood, 0, 0.3, 0, 0, null, cart);
  [-0.42, 0.42].forEach((z) => put(L, new THREE.CylinderGeometry(0.3, 0.3, 0.06, 9).rotateX(Math.PI / 2).translate(0, 0.3, 0), mat({ color: 0x4a3420 }), 0.3, 0, z, 0, null, cart));
  [[-0.6, -0.36], [0.6, -0.36], [-0.6, 0.36], [0.6, 0.36]].forEach(([x, z]) => put(L, boxG(0.05, 1.0, 0.05), wood, x, 0.65, z, 0, null, cart));
  put(L, boxG(1.45, 0.05, 0.95), mat({ color: 0xb03a2e }), 0, 1.62, 0, 0, null, cart);
  put(L, boxG(1.45, 0.05, 0.3), mat({ color: 0xe8dcc0 }), 0, 1.63, 0, 0, null, cart);
  [[-0.35, 0xd82a20], [0, 0xe07a20], [0.35, 0x60d8ff]].forEach(([x, c]) => put(L, new THREE.SphereGeometry(0.09, 6, 4), mat({ color: c, em: 0.3 }), x, 0.72, 0.15, 0, null, cart));
  solid(L, 5.9, 1.4, 1.5, 1.0);
  const NO_ACORNS = ["Frog", "Not enough acorns, and I don't do credit. Not since the newt."];
  const SOLD = [["Frog", "Sold. I'll have it hopped up to the house."], ["Frog", "A fine choice. Mind the corners."], ["Frog", "Sold, to the dwarf with the beard."]];
  const buy = (price, done, line) => () => {
    const s = h();
    if (s.acorns < price) return [NO_ACORNS];
    s.acorns -= price; s.bought = (s.bought || 0) + 1; done(s); save(); renderExits();
    return [line || SOLD[s.bought % SOLD.length]];
  };
  const priced = (name, price) => name + " (" + price + " acorn" + (price === 1 ? "" : "s") + ")";
  const pages = (items, k = 0) => () => {
    if (!items.length) return [["Frog", "You've had the lot. I'd sell you the cart, but I'm sitting on it."]];
    const per = 5, n = Math.ceil(items.length / per);
    return [{ choices: [...items.slice(k * per, k * per + per), ...(n > 1 ? [["More", pages(items, (k + 1) % n)]] : []), ["Nothing else", () => []]] }];
  };
  // His purse: a tag on the top edge of the talk window that shows how many acorns he has, all the while he is at the cart.
  let purse = document.getElementById("homePurse"), purseT = 0;
  if (!purse) {
    const css = document.createElement("style");
    css.textContent = `#homePurse { position: absolute; right: calc(var(--u) * 10); top: 0; transform: translateY(-100%); padding: calc(var(--u) * 2) calc(var(--u) * 5);
      font-size: calc(var(--u) * 6.5); line-height: 1.5; white-space: nowrap; color: #2a1808; background: #ecd8a4; border: calc(var(--u) * 1.5) solid #9a6a1c; border-bottom: 0;
      box-shadow: inset calc(var(--u)) calc(var(--u)) 0 #fff4cc, 0 0 0 calc(var(--u)) #0c0812; cursor: default; }`;
    document.head.appendChild(css);
    purse = document.createElement("div"); purse.id = "homePurse"; purse.setAttribute("role", "status");
    document.getElementById("box").appendChild(purse);
  }
  purse.hidden = true;
  const shop = () => {
    const s = h();
    purseT = performance.now(); purse.hidden = false;
    const harvest = HOME_CROP_IDS.reduce((sum, c) => sum + (s.crops[c] || 0) * HOME_CROPS[c].sell, 0);
    const seeds = HOME_CROP_IDS.filter((c) => !s.seeds[c]).map((c) => [priced(HOME_CROPS[c].name[0].toUpperCase() + HOME_CROPS[c].name.slice(1) + " seed", HOME_CROPS[c].seed),
      buy(HOME_CROPS[c].seed, (q) => { q.seeds[c] = 1; q.seed = c; }, ["Frog", "Good seed, that. It's in your box. Plant it and stand back."])]);
    const tools = Object.keys(HOME_TOOLS).filter((k) => !s.tools[k]).map((k) => [priced(HOME_TOOLS[k][0], HOME_TOOLS[k][1]), buy(HOME_TOOLS[k][1], (q) => { q.tools[k] = 1; }, HOME_TOOLS[k][2])]);
    const things = [];
    HOME_SLOTS.forEach((slot) => HOME_DECOR[slot].opts.forEach((o) => { if (!homeOwns(slot, o[0])) things.push([priced(o[1], o[2]), buy(o[2], (q) => { q.own[slot + "_" + o[0]] = 1; q.set[slot] = o[0]; })]); }));
    return [...homeOnce("frog", [["Frog", "Fiddling doesn't pay. Trade pays. So here I am, in trade."]]), { choices: [
      ...(harvest ? [["Sell the harvest (" + harvest + " acorns)", () => [() => { HOME_CROP_IDS.forEach((c) => { s.crops[c] = 0; }); s.acorns += harvest; save(); renderExits(); },
        ["Frog", "Lovely. Lovely. Acorns on the barrel. Count them, I did."]]]] : []),
      ["Seeds and tools", pages([...seeds, ...tools])],
      ["Things for the house", pages(things)],
      ["Nothing today", () => [["Frog", "Suit yourself. I'll be here. I'm always here. It's the legs."]]],
    ] }];
  };
  const frog = addChar(L, "frog", 5.1, 2.2, 0.6, { name: "The frog's cart", say: shop, stand: [4.9, 3.05] }, "Frog");
  frog.face = -1;

  L.update = (t, dt) => {
    const s = h();
    homeGrow(dt); radioTick(); outside(t, dt);
    if (!purse.hidden) { // (the half second is for the moment between asking the frog and the window opening)
      if (!talking() && performance.now() - purseT > 500) purse.hidden = true;
      else { const text = "🌰 " + s.acorns + " acorn" + (s.acorns === 1 ? "" : "s"); if (purse.textContent !== text) purse.textContent = text; }
    }
    beds.forEach((b, i) => {
      const p = s.plots[i], st = stateOf(i), key = p ? p.c + p.s : "";
      if (key !== b.key) { b.key = key; drawPlant(b.plant, p && p.c, p ? p.s : 0); }
      b.wet.visible = !!(p && p.wet); b.dry.visible = !b.wet.visible;
      b.mark.visible = st === "thirsty" || st === "ripe";
      b.mark.material = st === "ripe" ? ripeMat : dropMat;
      b.mark.position.y = 0.85 + Math.sin(t * 3 + i) * 0.06; b.mark.rotation.y = t * 2;
      if (p && p.c === "glowcap" && p.s === 3) b.plant.children.forEach((c, k) => c.scale.setScalar(1 + Math.sin(t * 3 + k) * 0.05));
    });
    Object.keys(toolG).forEach((k) => { toolG[k].visible = !!s.tools[k]; });
    scarf.rotation.z = Math.sin(t * 1.7) * 0.25;
  };
  if (location.hash.startsWith("#shot")) L.garden = { plotAct, stateOf, shop };
});
delete ROOM_CHAPTER.mushGarden; CHECKPOINTS.pop();
sceneGoal("mushGarden", () => {
  if (!S.flags.homeOwned) return "Walk up to the toadstool house, and try the door.";
  const h = homeState();
  return h.plots.every((p) => !p) && !h.acorns && homeBasket() === "empty" ? "Plant something. Click an empty bed, then water it." : homeGoal();
});
// (the garden's own story, if the first time here was the walk up to the door, before the house was his)
RETURNS.mushGarden = () => (S.flags.homeOwned && S.flags.walkedUp && !S.flags.gardenHeard ? [() => { S.flags.gardenHeard = true; save(); }, ...GARDEN_INTRO] : []);

if (location.hash.startsWith("#shot")) { window.__homeGrow = homeGrow; window.__radioDue = () => { RADIO.due = true; }; }   // for tests

// ---------- checkpoints ----------
// (Each checkpoint builds on the ones before it, so these all come after the end of Chapter XVIII.
// To see the house while it is still to let, use "Ch XVI: back in the cleared wood".)
{
  const END = { mazeStep: 2, mazeDone: 1, back_weddingWood: 1, bloomOpen: 1, revealed: 1, beamBack: 1, knightFree: 1, orrinAsleep: 1, orrinGone: 1 };
  const bag = ["mallet", "husk"];
  checkpoint("Home: the door opens (after the end)", "weddingWood", END, bag);
  checkpoint("Home: inside, first day", "mushHome", { ...END, homeOwned: 1 }, bag);
  checkpoint("Home: the garden, first day", "mushGarden", { ...END, homeOwned: 1 }, bag);
  checkpoint("Home: garden growing, some acorns", "mushGarden", { ...END, homeOwned: 1, home: { acorns: 40, day: 4, seeds: { turnip: 1, poppy: 1, pumpkin: 1 }, seed: "poppy",
    plots: [{ c: "turnip", s: 3 }, { c: "turnip", s: 2, wet: true, t: 0 }, { c: "poppy", s: 1 }, { c: "poppy", s: 3 }, { c: "pumpkin", s: 2 }, null, null, null],
    crops: { turnip: 3 }, said: { sow: 1, wait: 1, frog: 1 } } }, bag);
  checkpoint("Home: nearly furnished", "mushHome", { ...END, homeOwned: 1, home: { acorns: 60, day: 12, order: 8, seeds: { turnip: 1, poppy: 1, pumpkin: 1, glowcap: 1 }, seed: "glowcap",
    tools: { drill: 1, can: 1, barrow: 1 }, said: { sow: 1, wait: 1, frog: 1, bed: 1, paint: 1, radio: 1 },
    own: Object.fromEntries(HOME_SLOTS.flatMap((s) => HOME_DECOR[s].opts.map((o) => [s + "_" + o[0], 1])).filter(([k]) => k !== "lantern_glow")),
    set: { rug: "poppy", walls: "night", quilt: "patch", table: "poppies", picture: "gerald", lantern: "green", mantel: "hat" } } }, bag);
}
