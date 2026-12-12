// debug.js: the debug panel (Shift+D, or #debug in the address): jump to a story checkpoint,
// go to a chapter or any room
// (with the items he would have by then), add any item. Checkpoints come from CHECKPOINTS in game/settings.js.

// Each checkpoint adds to the flags of the ones before it, so later ones carry the whole story so far.
const DEBUG_POINTS = (() => {
  let flags = { started: 1 };
  return CHECKPOINTS.map(([name, room, addFlags, items]) => {
    flags = { ...flags, ...addFlags };
    return { name, room, flags: { ...flags }, items: items || [] };
  });
})();
const LV_SKIP_ENTER = new Set();
// What he would be carrying on arriving in a room: a chapter's room has its list in chapterKit
// (game/015-chapters.js), any other room uses its first checkpoint. On top of that come the things he keeps from
// early on: his sharpened dagger, unless it's stuck in the tavern table, and the damp scarf.
function arrivalKit(room) {
  const ch = (r) => (typeof ROOM_CHAPTER !== "undefined" && ROOM_CHAPTER[r]) || 0;
  const c = CHECKPOINTS.find((p) => p[1] === room);
  const kit = ch(room) && typeof chapterKit === "function" ? chapterKit(room, ch(room)) : c ? (c[3] || []).slice() : [];
  if (ch(room) >= 2 && !S.flags.daggerInTable && ITEMS.sharpKnife) kit.push("sharpKnife");
  if (ch(room) >= 4 && !S.flags.scarfOn && ITEMS.wetScarf) kit.push("wetScarf");
  return kit;
}
function debugJump(room, flags, items) {
  stopSpeaking(); dq = []; box.hidden = true; choosing = false;
  if (flags) {
    S.flags = {}; Object.entries(flags).forEach(([k, v]) => (S.flags[k] = v === 1 ? true : v));
    S.items = items.slice(); S.sel = null;
    Object.keys(built).forEach((k) => delete built[k]);   // rebuild rooms so they match the new story point
  } else {
    // Going by chapter or by room: the story flags stay as they are, but he gets the things he'd have by then.
    arrivalKit(room).forEach((id) => { if (!S.items.includes(id)) add(id, "got_" + id); });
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
