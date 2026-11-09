// 017-scene-helpers.js: small helpers the chapter scenes share.

// A goal line that follows a chapter's puzzle: sceneGoal("roomId", () => "text").
function sceneGoal(id, fn) {
  Object.defineProperty(ROOM_GOALS, id, { enumerable: true, configurable: true, get: fn });
}

// A debug-menu checkpoint (Shift+D) for a step inside a chapter.
function checkpoint(name, room, flags = {}, items = []) { CHECKPOINTS.push([name, room, flags, items]); }

// The way on, locked until the puzzle is done.
// open(): true when the player may leave. locked(): what the dwarf hears when it's still shut.
// Outdoors it's a signpost at the right edge; indoors a door on the right wall.
function gatedExit(L, R, outdoor, to, place, open, locked) {
  const w = R[0], x = w / 2 - (outdoor ? 0.6 : 0), stand = [w / 2 - 0.8, 1.2];
  const go = { name: (outdoor ? "Path to the " : "Door to the ") + place, go: to, show: open, stand };
  const shut = { name: (outdoor ? "Path to the " : "Door to the ") + place, show: () => !open(), say: locked, stand };
  if (outdoor) { exitPost(L, x, 1.0, go, place.toUpperCase()); exitPost(L, x, 1.0, shut, place.toUpperCase()); }
  else { onWall(L, "right", R, doorTex("#16120e", "#3e3226"), 1.1, 2.0, 1.2, 0, go); onWall(L, "right", R, doorTex("#16120e", "#3e3226"), 1.1, 2.0, 1.2, 0, shut); }
  L.entries[to] = [Math.min(w / 2 - 1.3, 3.4), 1.4];
}

// Sir Wendeline and Orrin, who travel with the dwarf.
// o: { w: [x, z], o: [x, z], wSay, oSay (lines or functions), wUse, oUse (item uses) }.
// Orrin is the one who gives hints, so oSay is usually the chapter's hint function.
function company(L, o) {
  const lines = (v, d) => () => (typeof v === "function" ? v() : v) || d;
  const knight = addChar(L, "knight", o.w[0], o.w[1], 1.2, {
    name: "Sir Wendeline", say: lines(o.wSay, [["Sir Wendeline", "I'm right behind you, friend."]]),
    use: o.wUse || {}, stand: [o.w[0] + 0.8, o.w[1] + 0.5],
  });
  const wizard = addChar(L, "wizard", o.o[0], o.o[1], 1.25, {
    name: "Orrin", say: lines(o.oSay, [["Orrin", "Hm? Carry on. I'm thinking."]]),
    use: o.oUse || {}, stand: [o.o[0] - 0.8, o.o[1] + 0.5],
  });
  wizard.face = -1;
  return { knight, wizard };
}

// Floating "z z z" over a sleeping character.
function snoreTex() { return C(32, 10, (x) => { x.fillStyle = "#e8e8ff"; x.font = FONT; x.textBaseline = "top"; x.fillText("z z z", 1, 1); }, false); }

// ---- coming back to a solved room ----
// solvedRoom("id", () => puzzleDone, firstBack, later): once the dwarf walks out of a room with its
// puzzle done, S.flags.back_<id> is set, so the room can look different when he comes back (read it
// in L.update, or in a show()). The first time back he hears firstBack; after that, later.
const SOLVED = {};
{
  const plainGoLevel = goLevel;
  goLevel = function (id, from) {
    if (L && id !== L.id && SOLVED[L.id] && SOLVED[L.id]()) S.flags["back_" + L.id] = true;
    return plainGoLevel(id, from);
  };
}
function solvedRoom(id, solved, firstBack, later) {
  SOLVED[id] = solved;
  const before = RETURNS[id];
  RETURNS[id] = (n) => {
    const f = S.flags;
    if (f["back_" + id]) {
      if (f["backSaw_" + id]) return later;
      f["backSaw_" + id] = true; save();
      return firstBack;
    }
    if (typeof before === "function") return before(n);
    return (before && before[n - 1]) || [];
  };
}
