// Plays Chapter VII (the beetle road) with real mouse clicks, the way a player would: it finds things
// by hovering over the picture and reading the hover label, then clicks there.
// Checks: the shell can be picked up, holding it out to a soldier gets the dwarf shoved back, wearing
// it on the dwarf works, the mallet knock gets the company across, the shell comes off and stays in the
// drawer, and it's still there in Chapter VIII. Then the same from "across the road", leaving with it on.
// Prints a line per step and ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=beetleRoad" tests/out/ch7c-$RANDOM "$(cat tests/play-ch7-clicks.js)"
(async () => { const log = []; let fails = 0; try {
  for (let i = 0; i < 100 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms));
  M.setVoices(false);
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const f = () => M.S.flags, has = (id) => M.S.items.includes(id);
  const walking = () => !!(M.L && M.L.player.target);
  // Let talk, walking and room changes finish. Picks the first choice if one comes up.
  const settle = async (calm = 4) => {
    for (let quiet = 0, i = 0; quiet < calm && i < 400; i++) {
      const ch = document.querySelector(".choice");
      if (ch) { ch.click(); quiet = 0; } else if (M.talking()) { M.advance(); quiet = 0; } else if (walking() || M.busy) quiet = 0; else quiet++;
      await w(120);
    }
  };
  const jump = async (name) => {
    const cp = M.DEBUG_POINTS.find((c) => c.name === name);
    M.debugJump(cp.room, cp.flags, cp.items);
    await w(6500);   // the chapter card plays before the room loads
    await settle(25);   // and the arrival talk can start a moment after
    for (let i = 0; i < 50 && M.L.id !== cp.room; i++) await w(200);
  };
  const cv = document.querySelector("canvas");
  const at = (x, y) => { const r = cv.getBoundingClientRect(); return { clientX: r.left + r.width * x, clientY: r.top + r.height * y, bubbles: true }; };
  const hoverAt = (x, y) => { cv.dispatchEvent(new PointerEvent("pointermove", at(x, y))); return document.getElementById("hover").textContent; };
  // The middle of everything the label covers, not its edge: sprites bob and soldiers march.
  const find = (label) => {
    const pts = [];
    for (let y = 0.04; y < 0.97; y += 0.02) for (let x = 0.03; x < 0.97; x += 0.02) if (hoverAt(x, y).endsWith(label)) pts.push([x, y]);
    if (!pts.length) return null;
    const mid = (k) => pts.map((q) => q[k]).sort((m, n) => m - n)[pts.length >> 1];
    const c = [mid(0), mid(1)];
    return pts.reduce((best, q) => (Math.hypot(q[0] - c[0], q[1] - c[1]) < Math.hypot(best[0] - c[0], best[1] - c[1]) ? q : best));
  };
  const pickItem = (id) => {
    const icon = { husk: "🪲", mallet: "🔨" }[id];
    const b = [...document.querySelectorAll("button.item")].find((b) => b.innerText.includes(icon));
    if (check(!!b, `${id} is in the drawer`)) b.click();
  };
  const click = async (label, item) => {
    if (item) pickItem(item);
    let p = find(label);
    for (let i = 0; i < 5 && p && !hoverAt(...p).endsWith(label); i++) { await w(150); p = find(label); }   // something walked in front
    if (!check(!!p, `can point at "${label}"${item ? " holding the " + item : ""}`)) { if (item) pickItem(item); return; }
    cv.dispatchEvent(new MouseEvent("click", at(...p)));
    await w(200); await settle();
  };
  const leave = async (to) => {
    const o = M.L.hots.find((x) => x.userData.hot.go === to && (!x.userData.hot.show || x.userData.hot.show()));
    if (!check(!!o, `the way to ${to} is open`)) return;
    M.act(o.userData.hot);
    for (let i = 0; i < 100 && M.L.id !== to; i++) await w(150);
    await w(1500); await settle();
    check(M.L.id === to, `arrived in ${to}`);
  };

  // ---- the whole chapter ----
  await jump("Ch VII: at the road, with the mallet");
  check(M.L.id === "beetleRoad", "at the beetle road");
  await click("The old road");
  check(f().triedRoad, "stepping into the road gets the dwarf swept back");
  await click("Soldier on its back");
  check(f().triedFlip, "the dwarf can't turn the soldier alone");
  await click("Sir Wendeline");
  check(f().beetleRighted && f().saw_knock, "with Wendeline the soldier is turned and shows the knock");
  await click("Empty shell");
  check(has("husk"), "the empty shell can be picked up");

  await click("Beetle-shelled soldier", "husk");
  check(!f().huskOn && has("husk"), "shell held out to a soldier: not worn, still in the drawer");
  check(M.L.player.pos.x < -0.3, `the soldier shoved the dwarf back from the verge (x ${M.L.player.pos.x.toFixed(2)})`);

  await click("The dwarf", "husk");
  check(f().huskOn && !has("husk"), "shell used on the dwarf: he wears it");
  await click("The dwarf", "mallet");
  check(f().beetlesPassed, "knocking on the shell with the mallet gets the company across");
  check(f().huskOn, "still wearing the shell on the far side");
  await click("The dwarf");
  check(!f().huskOn && has("husk"), "clicking the dwarf takes the shell off, back into the drawer");
  check(!find("The dwarf"), "nothing more to click on the dwarf after that");
  await leave("princessRoom");
  check(has("husk") && has("mallet"), "Chapter VIII: shell and mallet still in the drawer");

  // ---- leaving with the shell still on ----
  await jump("Ch VII: across the road");
  check(f().huskOn && !has("husk"), "checkpoint: across, wearing the shell");
  await leave("princessRoom");
  check(!f().huskOn && has("husk"), "leaving with it on takes it off, into the drawer");

  // ---- coming back, and the later checkpoints ----
  await jump("Ch VII: back on the empty road");
  await click("The empty road");
  check(f().knockedBack, "back on the empty road: knock the old shell, the army answers");
  const later = M.DEBUG_POINTS.find((c) => c.name.startsWith("Ch VIII"));
  check(later && later.items.includes("husk"), "Chapter VIII checkpoint carries the shell");
} catch (e) { log.push("ERROR " + e.stack); fails++; }
  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
})()
