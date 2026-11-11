// Tab / Shift+Tab pick a door; the action key goes through it. One script, ends with a door highlighted (for the screenshot):
//   CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/tab "$(cat tests/tab-doors.js)"
(async () => { try {
  const w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  for (let i = 0; i < 100 && !window.__game; i++) await w(100);
  const M = window.__game;
  const ok = (c, m) => log.push((c ? "ok   " : "FAIL ") + m);
  M.setVoices(false);
  const $ = (id) => document.getElementById(id);
  const tab = (shift) => { const e = new KeyboardEvent("keydown", { key: "Tab", shiftKey: !!shift, bubbles: true, cancelable: true }); window.dispatchEvent(e); return e.defaultPrevented; };
  const key = (k) => { const e = new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true }); window.dispatchEvent(e); return e; };
  const btns = () => [...$("exits").children];
  const hiBtn = () => btns().findIndex((b) => b.classList.contains("hi"));
  const hiTags = () => [...document.querySelectorAll("#tags .tag.hi")].map((t) => t.dataset.name);
  const settle = async () => { for (let i = 0; i < 60 && (M.busy || M.talking()); i++) { if (M.talking()) M.advance(); await w(100); } await w(300); };
  const prompt = () => ($("actBtn").hidden ? "" : $("actBtn").textContent);
  for (let i = 0; i < 60 && !(M.L && M.L.player); i++) await w(250);
  await w(800);
  // Title screen: Tab is left to the browser.
  const wasHidden = $("title").hidden; $("title").hidden = false;   // #shot= skips the title, so bring it up by hand
  ok(tab() === false, "Tab on the title screen is not prevented");
  $("title").hidden = wasHidden;
  await settle();
  // Find a room with two or more doors showing.
  let found = null;
  for (const pt of M.DEBUG_POINTS) {
    M.debugJump(pt.room, pt.flags, pt.items); await w(900); await settle();
    if (btns().length >= 2 && !(M.L.ownsAction && M.L.ownsAction())) { found = pt; break; }
  }
  ok(!!found, "found a room with 2+ doors: " + (found && found.name) + " / " + M.L.id + " " + JSON.stringify(btns().map((b) => b.textContent)));
  const n = btns().length, names = btns().map((b) => b.textContent);
  M.S.sel = null;
  ok(hiBtn() === -1, "nothing highlighted at first");
  ok(tab() === true, "Tab in play is prevented (focus stays put)");
  ok(hiBtn() === 0, "first Tab highlights the first button (" + hiBtn() + ")");
  for (let i = 1; i < n; i++) { tab(); ok(hiBtn() === i, "Tab " + (i + 1) + " highlights button " + i); }
  tab(); ok(hiBtn() === 0, "Tab wraps round to the first");
  tab(true); ok(hiBtn() === n - 1, "Shift+Tab from the first wraps to the last");
  tab(true); ok(hiBtn() === n - 2, "Shift+Tab steps back");
  ok(btns().filter((b) => b.classList.contains("hi")).length === 1, "exactly one button is highlighted");
  const tg = hiTags(); ok(tg.length <= 1 && (tg.length === 0 || tg[0] === names[hiBtn()]), "the tag, if any, matches: " + JSON.stringify(tg));
  ok(prompt() === "Space: " + M.L.hots.find((o) => o.userData.hot.name && (btns()[hiBtn()]._o === o)).userData.hot.name, "action button names the door: " + JSON.stringify(prompt()));
  // Escape clears.
  key("Escape"); ok(hiBtn() === -1 && hiTags().length === 0 && prompt() === "", "Escape clears the highlight");
  tab(true); ok(hiBtn() === n - 1, "Shift+Tab from nothing starts at the last");
  // Walking keys clear it.
  key("ArrowLeft"); window.dispatchEvent(new KeyboardEvent("keyup", { key: "ArrowLeft" })); ok(hiBtn() === -1, "walking key clears the highlight");
  await w(300);
  // Action key goes through the highlighted door, like its button.
  const room0 = M.L.id; tab(); const target = btns()[hiBtn()]._o.userData.hot;
  const want = target.go; key(" "); await w(400);
  for (let i = 0; i < 80 && M.L.id === room0 && !M.talking(); i++) await w(150);
  const via = M.L.id !== room0 ? M.L.id : (M.talking() ? "talk" : "none");
  ok(want ? via === want || via === "talk" : via !== "none", "action key took the highlighted door '" + target.name + "' (go " + want + ", result " + via + ")");
  await settle();
  ok(hiBtn() === -1, "highlight cleared after using it / changing room");
  // Not while talking.
  M.debugJump(found.room, found.flags, found.items); await w(900); await settle();
  M.say([["", "Talking."], ["", "Still talking."]]); await w(300);
  ok(M.talking() && tab() === false && hiBtn() === -1, "Tab while talking does nothing");
  await settle();
  // Highlight, then a dialogue starts: cleared.
  tab(); ok(hiBtn() === 0, "highlighted again"); M.say([["", "Hello."]]); await w(400);
  ok(hiBtn() === -1, "a dialogue starting clears the highlight"); await settle();
  tab(); // leave one highlighted for the screenshot
  ok(hiBtn() === 0, "left door 1 highlighted for the screenshot");
  return log.join("\n");
} catch (e) { return "ERROR " + e.stack; } })()
