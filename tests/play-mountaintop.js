// Plays the final battle on the mountaintop (Chapter XVIII) twice:
//   1. with the Greenwood eye (the Green King's boon): Orrin's spell reaches for the dwarf too, the eye opens
//      and glows green on him, and the spell slides off. Then the three memories win the battle as before.
//   2. from a save without the eye: the battle plays as it always did (no eye lines, no glow), and still works.
// Ends with "RESULT: PASS" or "RESULT: FAIL (n)".
// Run (always on a random port, other sessions may be testing):
//   python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=mountaintop" tests/out/top-$RANDOM "$(cat tests/play-mountaintop.js)"
(async () => { const log = []; try {
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await w(100);
  const M = window.__game; M.setVoices(false);
  let fails = 0;
  const check = (ok, what) => { log.push((ok ? "  ok   " : "  FAIL ") + what); if (!ok) fails++; return ok; };
  const until = async (cond, ms) => { for (let t = 0; t < ms; t += 100) { if (cond()) return true; await w(100); } return cond(); };
  const card = () => { const c = document.getElementById("card"); if (c && !c.hidden) c.click(); };
  const arrive = async (room) => { for (let i = 0; i < 250 && (M.L.id !== room || M.busy); i++) { card(); await w(100); } return M.L.id === room; };
  let heard = [];
  const drain = async () => { for (let i = 0; i < 200 && M.talking(); i++) {
    const ch = [...document.querySelectorAll(".choice")];
    const t = document.getElementById("boxText").textContent; if (t && !ch.length) heard.push(t);
    if (ch.length) ch[0].click(); else M.advance();
    await w(40); } };
  const hot = (name) => M.L.hots.find((o) => o.userData.hot.name === name && (!o.userData.hot.show || o.userData.hot.show()))?.userData.hot;
  const jump = async (name) => {
    const p = M.DEBUG_POINTS.find((c) => c.name === name); if (!check(!!p, "checkpoint: " + name)) return false;
    for (const k in M.S.flags) delete M.S.flags[k];
    M.debugJump(p.room, p.flags, p.items); await arrive(p.room); await drain(); await w(300); return true;
  };
  const click = async (name) => { const h = hot(name); if (!check(!!h, `"${name}" is here`)) return; heard = []; M.act(h); await w(100); await drain(); await w(200); };
  const said = (s) => heard.some((t) => t.includes(s));
  const F = () => M.S.flags;
  const battle = async (tag) => {
    await click("Memory: the cave of ice mirrors");
    check(!!F().beamBack, tag + ": the ice mirror turns the beam back");
    await click("Memory: the glass columns");
    check(!!F().knightFree, tag + ": the glass columns wake Sir Wendeline");
    await click("Memory: the poppies on the hill");
    check(!!F().orrinGone, tag + ": the poppies, and Orrin crumbles");
  };

  // A checkpoint mid-battle with the eye: the recap mentions it.
  heard = [];
  if (await jump("Ch XVIII: Orrin shows himself")) {
    await until(() => M.talking() || said("slid off him"), 4000); await drain();
    check(said("slid off him"), "mid-battle recap (with the eye) says why the spell missed him");
    if (!said("slid off him")) log.push("       heard: " + heard.join(" // "));
  }


  // ---- 1. with the Greenwood eye ----
  if (await jump("Ch XVIII: at the Eye, with the Greenwood eye")) {
    check(M.S.items.includes("greenEye"), "the dwarf has the Greenwood eye");
    await click("Bloominglightmatter");
    check(!!F().revealed, "Orrin shows himself");
    check(said("reaches for the dwarf too") && said("the Greenwood eye opens"), "his spell reaches for the dwarf, and the eye opens");
    check(said("Those never work") && said("It sees you"), "Orrin and the dwarf have words about it");
    check(said("Stand very still"), "...then the battle goes on as before (the beam)");
    check(!!F().eyeOpened, "flag: the eye opened");
    const g = M.L.eyeGlow && M.L.eyeGlow();
    check(!!g && g.visible, "the eye glows green on the dwarf");
    await battle("with the eye");
    check(!!g && !g.visible, "the glow goes once Orrin is gone");
  }

  // ---- 2. an old save, without the eye ----
  // (The chapter's own checkpoint carries the story so far, eye and all. An old save is that, without it.)
  const top = M.DEBUG_POINTS.find((c) => c.name === "Ch XVIII: The Mountaintop");
  if (check(!!top, "checkpoint: Ch XVIII: The Mountaintop")) {
    const old = { ...top.flags };
    ["got_greenEye", "songDone", "songVerse", "songAsked", "back_greenHall"].forEach((k) => delete old[k]);
    M.debugJump("mountaintop", old, ["mallet", "husk"]); await arrive("mountaintop"); await drain(); await w(300);
    check(!M.S.items.includes("greenEye") && !F().got_greenEye, "no Greenwood eye this time (an old save)");
    await click("Bloominglightmatter");
    check(!!F().revealed && said("Her eyes go blank") && said("Stand very still"), "Orrin shows himself and bewitches Sir Wendeline");
    check(!said("Greenwood eye") && !said("reaches for the dwarf too") && !F().eyeOpened, "no eye lines without the eye");
    const g = M.L.eyeGlow && M.L.eyeGlow();
    check(!g || !g.visible, "no green glow");
    await battle("without the eye");
  }
  log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
  return log.join("\n");
} catch (e) { return log.join("\n") + "\nERROR " + e.stack; } })()
