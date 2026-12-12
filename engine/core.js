// core.js: save data (S), the item drawer, the goal line, and putting items together.
// The story's own lists (ITEMS, COMBOS, goal, ...) live in game/settings.js.
// The item drawer is a small treasure chest in the top-left corner of the picture (#chestBtn); tapping it opens
// a column of items down the left edge (#drawer). The goal line and "Using: ..." hint stay in the HUD.

// S.items: what's in the drawer. S.flags: everything that has happened. S.room: where you are.
const S = { items: [], flags: {}, room: null, sel: null };
// Players: several people can share one device, each with their own save. The list is kept under
// SAVE_KEY + "-players". Player 1 keeps the plain SAVE_KEY, so a save from before there were players is theirs.
// (Sound levels and the other switches are for the device, not the player.)
const PLAYERS = { list: [{ id: 1, name: "Player 1" }], cur: 1, next: 2 };
const playerKey = (id = PLAYERS.cur) => (id === 1 ? SAVE_KEY : SAVE_KEY + "-p" + id);
const curPlayer = () => PLAYERS.list.find((p) => p.id === PLAYERS.cur) || PLAYERS.list[0];
function loadPlayers() {
  try {
    const p = JSON.parse(localStorage.getItem(SAVE_KEY + "-players") || "null");
    if (p && Array.isArray(p.list) && p.list.length) Object.assign(PLAYERS, p);
  } catch {}
  PLAYERS.cur = curPlayer().id;
}
function savePlayers() { try { localStorage.setItem(SAVE_KEY + "-players", JSON.stringify(PLAYERS)); } catch {} }
// Has this player started a game? (Read straight from their save, without loading it.)
function playerStarted(id) {
  try { return !!(JSON.parse(localStorage.getItem(playerKey(id)) || "null") || {}).flags?.started; } catch { return false; }
}
function pickPlayer(id) {
  if (!PLAYERS.list.some((p) => p.id === id)) return;
  PLAYERS.cur = id; savePlayers(); loadSave(); renderHud();
}
function addPlayer(name) {
  const id = PLAYERS.next++;
  PLAYERS.list.push({ id, name: (name || "").trim().slice(0, 14) || "Player " + (PLAYERS.list.length + 1) });
  pickPlayer(id);
  return id;
}
// Takes a player off the list and wipes their save. There is always at least one player.
function removePlayer(id) {
  if (!PLAYERS.list.some((p) => p.id === id)) return;
  try { localStorage.removeItem(playerKey(id)); } catch {}
  PLAYERS.list = PLAYERS.list.filter((p) => p.id !== id);
  if (!PLAYERS.list.length) PLAYERS.list.push({ id: PLAYERS.next++, name: "Player 1" });
  pickPlayer(curPlayer().id);
}

function loadSave() {
  S.items = []; S.flags = {}; S.room = null; S.sel = null;
  try { const d = JSON.parse(localStorage.getItem(playerKey()) || "null"); if (d) Object.assign(S, d, { sel: null }); } catch {}
}
const has = (id) => S.items.includes(id);
function save() {
  try { localStorage.setItem(playerKey(), JSON.stringify({ items: S.items, flags: S.flags, room: S.room })); } catch {}
  renderHud();
}
// Put an item in the drawer (and set a flag, so it stays taken).
function add(id, flag) {
  if (!has(id)) { S.items.push(id); itemCue(); chestHop(); }
  if (flag) S.flags[flag] = true;
  save();
}
function remove(id) { S.items = S.items.filter((i) => i !== id); if (S.sel === id) S.sel = null; save(); }
// For dialogue lists: flag("x") sets S.flags.x when that point in the talk is reached.
const flag = (f) => () => { S.flags[f] = true; save(); };
// For dialogue lists: ...take("key") puts the key in the drawer and says so.
const take = (id) => [() => add(id, "got_" + id), ["", ITEMS[id][1] + "! It goes in your item drawer."]];

// Pixel art as rows of characters plus a palette (a character not in the palette is see-through) -> a data URL.
function rowsToDataURL(rows, pal) {
  const c = document.createElement("canvas"); c.width = rows[0].length; c.height = rows.length;
  const g = c.getContext("2d");
  rows.forEach((row, y) => [...row].forEach((ch, x) => { if (pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
  return c.toDataURL();
}
// Item icon markup: the pixel sprite from ITEM_ART (game/011-item-art.js) if there is one, else the emoji.
const itemSprites = {};
function itemIcon(id) {
  const art = typeof ITEM_ART !== "undefined" && ITEM_ART[id];
  if (!art) return ITEMS[id][0];
  if (!itemSprites[id]) itemSprites[id] = rowsToDataURL(art.rows, art.pal);
  return `<img src="${itemSprites[id]}" alt="">`;
}

// ---------- the item chest ----------
// 16x16, two frames: the lid shut, and the lid up (while the column is open).
const CHEST_ART = {
  pal: { k: "#1a1008", h: "#c8843c", l: "#9a5c2c", w: "#6a3c1c", d: "#4a2810", g: "#d8a838", y: "#fce890", s: "#1c100a" },
  shut: [
    "................",
    "................",
    "................",
    "..kkkkkkkkkkkk..",
    ".khhyhhhhhhyhhk.",
    ".kllgllllllgllk.",
    ".kwwgwwwwwwgwwk.",
    ".kkkkkkyykkkkkk.",
    ".kllgllyyllgllk.",
    ".kllgllkkllgllk.",
    ".kwwgwwyywwgwwk.",
    ".kwwgwwwwwwgwwk.",
    ".kddgddddddgddk.",
    ".kkkkkkkkkkkkkk.",
    "................",
    "................",
  ],
  open: [
    "................",
    "..kkkkkkkkkkkk..",
    "..kwgwwwwwwgwk..",
    "..kdgddddddgdk..",
    ".kkkkkkkkkkkkkk.",
    ".ksyyysgyyysgsk.",
    ".kgyygyygyygygk.",
    ".kkkkkkyykkkkkk.",
    ".kllgllyyllgllk.",
    ".kllgllkkllgllk.",
    ".kwwgwwyywwgwwk.",
    ".kwwgwwwwwwgwwk.",
    ".kddgddddddgddk.",
    ".kkkkkkkkkkkkkk.",
    "................",
    "................",
  ],
};
const chestSprites = {};
const chestIcon = (open) => chestSprites[open] || (chestSprites[open] = rowsToDataURL(CHEST_ART[open ? "open" : "shut"], CHEST_ART.pal));
// Open or shut. Not saved: every visit starts with it shut. (runtime.js closes it on a click on the picture or Escape.)
let drawerOpen = false;
function setDrawer(open) {
  drawerOpen = !!open;
  $("drawer").hidden = !drawerOpen;
  $("chestBtn").setAttribute("aria-expanded", drawerOpen);
  $("stage").classList.toggle("drawer-open", drawerOpen);   // the action prompt moves over, clear of the column
  renderChest();
}
// The chest shows the item in hand, if there is one (so you can see it with the column shut), and how many you carry.
function renderChest() {
  const b = $("chestBtn"), n = S.items.length;
  b.querySelector(".ico").innerHTML = S.sel ? itemIcon(S.sel) : `<img src="${chestIcon(drawerOpen)}" alt="">`;
  b.classList.toggle("sel", !!S.sel);
  $("chestN").textContent = n ? n : "";
  b.setAttribute("aria-label", "Item drawer, " + (n === 1 ? "1 item" : n + " items") + (S.sel ? ", using " + ITEMS[S.sel][1] : ""));
}
// A new item: the chest hops (the CSS turns this off for reduced motion).
function chestHop() {
  const b = $("chestBtn");
  b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop");
  clearTimeout(chestHop.t); chestHop.t = setTimeout(() => b.classList.remove("hop"), 600);
}

function renderHud() {
  $("goal").textContent = goal();
  const sg = typeof sideGoal === "function" ? sideGoal() : "";
  $("side").textContent = sg; $("side").hidden = !sg;
  renderChest();
  const d = $("drawer"); d.textContent = "";
  if (!S.items.length) { const e = document.createElement("span"); e.className = "empty"; e.textContent = "Empty. Things you find go here."; d.appendChild(e); }
  S.items.forEach((id) => {
    const b = document.createElement("button"); b.className = "item"; b.setAttribute("aria-pressed", S.sel === id);
    b.innerHTML = `<span class="ico">${itemIcon(id)}</span><span>${ITEMS[id][1]}</span>`;
    b.onclick = () => {
      if (talking() || busy) return;
      if (S.sel && S.sel !== id) { const a = S.sel; S.sel = null; if (!combine(a, id)) say([["", "Those don't go together."]]); renderHud(); return; }
      S.sel = S.sel === id ? null : id; renderHud();
    };
    d.appendChild(b);
  });
  $("selHint").textContent = S.sel ? `Using: ${ITEMS[S.sel][1]}. Click something to use it on, or click it again to put it back.` : "";
}
// Two items clicked together: look them up in COMBOS (either order).
function combine(a, b) {
  const fn = COMBOS[a + "+" + b] || COMBOS[b + "+" + a];
  if (!fn) return false;
  say(fn() || []);
  return true;
}
