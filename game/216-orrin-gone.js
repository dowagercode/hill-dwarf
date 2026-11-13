// 216-orrin-gone.js: once Orrin is defeated (S.flags.orrinGone, end of Chapter XVIII) he is gone from every room.
//
// company() already hides him, but some rooms set their own show() on him afterwards (the castle rooms in
// Chapter VIII, the horned mountain), and the tavern and the glass hall make him by hand. So this wraps
// addChar: every "wizard" gets a show() that is false once he's gone, on top of whatever the room asks for.
// His lines are dropped from any conversation too, so nobody hears him from an empty corner.
// The mountaintop is left alone: it fades him out itself, as part of the ending.
{
  const gone = () => !!S.flags.orrinGone && S.room !== "mountaintop";
  const guard = (obj) => {
    let own = obj.show;
    Object.defineProperty(obj, "show", {
      configurable: true,
      get: () => () => !gone() && (!own || !!own()),
      set: (fn) => { own = fn; },
    });
  };
  const plainAddChar = addChar;
  addChar = function (L, key, x, z, h, hot, speaker) {
    const c = plainAddChar(L, key, x, z, h, hot, speaker);
    if (key === "wizard") { guard(c); if (hot) guard(hot); }
    return c;
  };

  const plainSay = say;
  say = function (list) {
    if (!gone()) return plainSay(list);
    return plainSay(list.filter((l) => !(Array.isArray(l) && l[0] === "Orrin")));
  };
}
