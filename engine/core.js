// core.js: save data (S), the item drawer, the goal line, and putting items together.
// The story's own lists (ITEMS, COMBOS, goal, ...) live in game/settings.js.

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
  if (!has(id)) { S.items.push(id); itemCue(); }
  if (flag) S.flags[flag] = true;
  save();
}
function remove(id) { S.items = S.items.filter((i) => i !== id); if (S.sel === id) S.sel = null; save(); }
// For dialogue lists: flag("x") sets S.flags.x when that point in the talk is reached.
const flag = (f) => () => { S.flags[f] = true; save(); };
// For dialogue lists: ...take("key") puts the key in the drawer and says so.
const take = (id) => [() => add(id, "got_" + id), ["", ITEMS[id][1] + "! It goes in your item drawer."]];

// Item icon markup: the pixel sprite from ITEM_ART (game/011-item-art.js) if there is one, else the emoji.
const itemSprites = {};
function itemIcon(id) {
  const art = typeof ITEM_ART !== "undefined" && ITEM_ART[id];
  if (!art) return ITEMS[id][0];
  if (!itemSprites[id]) {
    const c = document.createElement("canvas"); c.width = c.height = art.rows.length;
    const g = c.getContext("2d");
    art.rows.forEach((row, y) => [...row].forEach((ch, x) => { if (art.pal[ch]) { g.fillStyle = art.pal[ch]; g.fillRect(x, y, 1, 1); } }));
    itemSprites[id] = c.toDataURL();
  }
  return `<img src="${itemSprites[id]}" alt="">`;
}
function renderHud() {
  $("goal").textContent = goal();
  const sg = typeof sideGoal === "function" ? sideGoal() : "";
  $("side").textContent = sg; $("side").hidden = !sg;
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
