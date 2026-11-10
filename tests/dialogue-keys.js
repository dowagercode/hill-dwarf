// Dialogue controls: Next button, choice highlight keys, Enter/Space to pick. Ends with a choice open for the screenshot.
// Run: python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/dk "$(cat tests/dialogue-keys.js)"
(async () => { try {
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  const ok = (c, m) => log.push((c ? "ok   " : "FAIL ") + m);
  M.setVoices(false);
  M.S.items.length = 0; for (const k in M.S.flags) delete M.S.flags[k];
  const key = (k, extra) => window.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }));
  const up = (k) => window.dispatchEvent(new KeyboardEvent("keyup", { key: k, bubbles: true }));
  const sel = () => [...document.querySelectorAll(".choice")].findIndex((b) => b.classList.contains("sel"));
  const aria = () => [...document.querySelectorAll(".choice")].map((b) => b.getAttribute("aria-selected")).join(",");
  const text = () => document.getElementById("boxText").textContent;
  const hot = (name) => M.L.hots.find((o) => o.userData.hot.name === name)?.userData.hot;
  const toChoices = async () => {
    M.act(hot("Sir Wendeline")); await w(100);
    for (let i = 0; i < 20 && !document.querySelector(".choice"); i++) { M.advance(); await w(60); }
  };
  for (let i = 0; i < 60 && !(M.L && M.L.player); i++) await w(250);
  await w(800);
  for (let i = 0; i < 30 && M.talking(); i++) { M.advance(); await w(50); }
  const p0 = M.L.player.pos.clone();
  // Next button
  M.act(hot("Sir Wendeline")); await w(100);
  const more = document.getElementById("boxMore");
  ok(more.tagName === "BUTTON", "next control is a button");
  M.advance();   // finish typing
  ok(!more.hidden, "next button visible once the line is complete");
  const l1 = text(); more.click(); await w(50);
  ok(text() !== l1 && M.talking(), "clicking Next advanced to the next line");
  ok(M.L.player.pos.distanceTo(p0) < 1e-6, "Next click did not walk");
  // keys while plain text is showing must not walk
  key("ArrowUp"); key("k"); await w(300); up("ArrowUp"); up("k");
  ok(M.L.player.pos.distanceTo(p0) < 1e-6 && !M.L.player.target, "arrows during text do not walk the dwarf");
  // choices
  for (let i = 0; i < 20 && !document.querySelector(".choice"); i++) { M.advance(); await w(60); }
  ok(document.querySelectorAll(".choice").length === 2, "two choices shown");
  ok(sel() === 0 && aria() === "true,false", "first choice highlighted at start (" + aria() + ")");
  for (const [k, want] of [["ArrowDown", 1], ["j", 0], ["k", 1], ["ArrowUp", 0], ["ArrowRight", 1], ["l", 0], ["ArrowLeft", 1], ["h", 0], ["k", 1]])
    { key(k); ok(sel() === want, k + " -> highlight " + want + " (got " + sel() + ")"); }
  await w(300);
  ok(M.L.player.pos.distanceTo(p0) < 1e-6 && !M.L.player.target, "choice keys did not walk the dwarf");
  key("Enter"); await w(900);
  ok(/red one/.test(text()) || /eye/i.test(text()) || M.talking(), "Enter picked: " + text());
  const picked = text();
  ok(!document.querySelector(".choice") && /red one/.test(picked), "second choice (What eye?) was taken");
  for (let i = 0; i < 20 && M.talking(); i++) { key("Escape"); await w(60); }
  // Space picks too, first choice
  for (const k in M.S.flags) delete M.S.flags[k];
  await toChoices();
  key(" "); await w(900);
  ok(/clean it|old things/i.test(text()) || /Dwarves are good/.test(text()), "Space picked first choice: " + text());
  for (let i = 0; i < 20 && M.talking(); i++) { M.advance(); await w(60); }
  // Esc still skips
  for (const k in M.S.flags) delete M.S.flags[k];
  M.act(hot("Sir Wendeline")); await w(100); key("Escape"); await w(100);
  ok(!!document.querySelector(".choice"), "Escape skipped ahead to the choices");
  key("Escape"); 
  // mouse hover moves highlight
  const bs = [...document.querySelectorAll(".choice")];
  bs[1].dispatchEvent(new MouseEvent("mouseenter")); ok(sel() === 1, "hover moves highlight");
  // leave open with second highlighted for the screenshot
  log.push("");
  return log.join("\n");
} catch (e) { return "ERROR " + e.stack; } })()
