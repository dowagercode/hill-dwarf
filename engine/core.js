// core.js: save data (S), the item drawer, the goal line, and putting items together.
// The story's own lists (ITEMS, COMBOS, goal, ...) live in game/settings.js.

// S.items: what's in the drawer. S.flags: everything that has happened. S.room: where you are.
const S = { items: [], flags: {}, room: null, sel: null };
function loadSave() {
  try { const d = JSON.parse(localStorage.getItem(SAVE_KEY) || "null"); if (d) Object.assign(S, d, { sel: null }); } catch {}
}
const has = (id) => S.items.includes(id);
function save() {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ items: S.items, flags: S.flags, room: S.room })); } catch {}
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

function renderHud() {
  $("goal").textContent = goal();
  const sg = typeof sideGoal === "function" ? sideGoal() : "";
  $("side").textContent = sg; $("side").hidden = !sg;
  const d = $("drawer"); d.textContent = "";
  if (!S.items.length) { const e = document.createElement("span"); e.className = "empty"; e.textContent = "Empty. Things you find go here."; d.appendChild(e); }
  S.items.forEach((id) => {
    const b = document.createElement("button"); b.className = "item"; b.setAttribute("aria-pressed", S.sel === id);
    b.innerHTML = `<span class="ico">${ITEMS[id][0]}</span><span>${ITEMS[id][1]}</span>`;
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
