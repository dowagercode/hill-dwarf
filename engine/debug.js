// debug.js: the debug panel (Shift+D, or #debug in the address): jump to a story checkpoint,
// go to any room, add any item. Checkpoints come from CHECKPOINTS in game/settings.js.

// Each checkpoint adds to the flags of the ones before it, so later ones carry the whole story so far.
const DEBUG_POINTS = (() => {
  let flags = { started: 1 };
  return CHECKPOINTS.map(([name, room, addFlags, items]) => {
    flags = { ...flags, ...addFlags };
    return { name, room, flags: { ...flags }, items: items || [] };
  });
})();
const LV_SKIP_ENTER = new Set();
function debugJump(room, flags, items) {
  stopSpeaking(); dq = []; box.hidden = true; choosing = false;
  if (flags) {
    S.flags = {}; Object.entries(flags).forEach(([k, v]) => (S.flags[k] = v === 1 ? true : v));
    S.items = items.slice(); S.sel = null;
    Object.keys(built).forEach((k) => delete built[k]);   // rebuild rooms so they match the new story point
  }
  if (built[room]) built[room].entered = true; else LV_SKIP_ENTER.add(room);   // don't replay arrival speeches
  $("title").hidden = true; save();
  goLevel(room);
}
function initDebug() {
  const pts = $("dbgPoints");
  DEBUG_POINTS.forEach((c) => {
    const b = document.createElement("button"); b.textContent = c.name;
    b.onclick = () => debugJump(c.room, c.flags, c.items);
    pts.appendChild(b);
  });
  Object.keys(LV).forEach((id) => { const o = document.createElement("option"); o.value = id; o.textContent = id; $("dbgRoom").appendChild(o); });
  Object.entries(ITEMS).forEach(([id, [ico, n]]) => { const o = document.createElement("option"); o.value = id; o.textContent = ico + " " + n; $("dbgItem").appendChild(o); });
  $("dbgGo").onclick = () => debugJump($("dbgRoom").value);
  $("dbgGive").onclick = () => add($("dbgItem").value, "got_" + $("dbgItem").value);
  $("dbgClose").onclick = () => ($("debug").hidden = true);
  window.addEventListener("keydown", (e) => { if (e.shiftKey && (e.key === "D" || e.key === "d")) { e.preventDefault(); $("debug").hidden = !$("debug").hidden; } });
  if (/debug/.test(location.hash + location.search)) $("debug").hidden = false;
}
