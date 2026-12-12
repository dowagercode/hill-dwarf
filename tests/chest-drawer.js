// The item chest in the corner of the picture: it opens into a column of items and shuts again.
// Four steps, a screenshot after each: 1 shut (six items carried), 2 open, 3 open with one item picked,
// 4 the checks (prints "RESULT: PASS" or "RESULT: FAIL (n)"). Split at the //// STEP lines:
//   python3 build.py && T=tests/chest-drawer.js && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/chest \
//     "$(sed -n '1,/^\/\/\/\/ STEP 2/p' $T)" "$(sed -n '/^\/\/\/\/ STEP 2/,/^\/\/\/\/ STEP 3/p' $T)" "$(sed -n '/^\/\/\/\/ STEP 3/,/^\/\/\/\/ STEP 4/p' $T)" "$(sed -n '/^\/\/\/\/ STEP 4/,$p' $T)"
// Phone sizes: put CDP_MOBILE=1 CDP_SIZE=667,375 (sideways) or CDP_SIZE=375,667 (upright) in front.
(async () => {
  for (let i = 0; i < 300 && !(window.__game && window.__game.L && !window.__game.busy); i++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms));
  M.setVoices(false);
  for (let i = 0; i < 60 && (M.busy || M.talking()); i++) { if (M.talking()) M.advance(); await w(100); }
  await w(400);
  M.S.items.length = 0; M.S.items.push("whetstone", "oldKnife", "map", "mallet", "glassLight", "gorse"); M.S.sel = null; M.save();
  return "shut, " + M.S.items.length + " items";
})()
//// STEP 2
;(async () => { document.getElementById("chestBtn").click(); await new Promise((r) => setTimeout(r, 300)); return "open: " + !document.getElementById("drawer").hidden; })()
//// STEP 3
;(async () => { document.querySelectorAll("#drawer .item")[1].click(); await new Promise((r) => setTimeout(r, 300)); return "picked: " + window.__game.S.sel; })()
//// STEP 4
;(async () => { const log = []; let fails = 0; try {
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms)), $ = (id) => document.getElementById(id);
  const ok = (c, m) => { log.push((c ? "  ok   " : "  FAIL ") + m); if (!c) fails++; return c; };
  const shown = (el) => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== "hidden";
  // A click the way a finger or mouse makes one: on whatever is on top at that point of the screen.
  const tapAt = (x, y) => { const el = document.elementFromPoint(x, y); el.dispatchEvent(new MouseEvent("click", { clientX: x, clientY: y, bubbles: true, cancelable: true, view: window })); return el; };
  const mid = (el) => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const wrap = $("drawerWrap"), chest = $("chestBtn"), drawer = $("drawer"), P = () => M.L.player;
  const what = (t) => (t ? t.id || t.className || t.tagName : "nothing");
  const onTop = (el) => { const [x, y] = mid(el); const t = document.elementFromPoint(x, y); return [!!t && el.contains(t), what(t)]; };

  ok(M.S.sel === "oldKnife" && chest.classList.contains("sel"), "the chest shows the picked item in gold");
  ok(chest.querySelector(".ico").innerHTML === document.querySelectorAll("#drawer .item .ico")[1].innerHTML, "...with that item's own icon");
  ok($("chestN").textContent === "6", "the chest counts six items");
  ok(!drawer.hidden && chest.getAttribute("aria-expanded") === "true", "the column stayed open after picking");

  // The column fits inside the picture, and scrolls if it's too long.
  const sr = $("stage").getBoundingClientRect(), dr = drawer.getBoundingClientRect();
  ok(dr.top >= sr.top && dr.bottom <= sr.bottom + 0.5 && dr.left >= sr.left, `the column is inside the picture (${Math.round(dr.top - sr.top)}..${Math.round(dr.bottom - sr.top)} of ${Math.round(sr.height)})`);
  const fs = Math.min(...[...drawer.querySelectorAll(".item span:last-child")].map((s) => parseFloat(getComputedStyle(s).fontSize)));
  ok(fs >= 8, "item names are at least 8px (" + fs + "px)");
  const cb = chest.getBoundingClientRect();
  ok(cb.width >= (matchMedia("(pointer: coarse)").matches ? 44 : 34) - 0.5, "the chest is big enough to tap (" + Math.round(cb.width) + "px)");
  const hv = $("hover").getBoundingClientRect();
  ok(hv.left >= cb.right, "the hover label starts right of the chest");

  // A click on an item in the column: no walking.
  P().target = null; await w(200);
  const p0 = P().pos.clone(), item = drawer.querySelectorAll(".item")[3];
  item.scrollIntoView({ block: "nearest" }); await w(100);
  const [top, topEl] = onTop(item);
  ok(top, "the item is on top where it's drawn (" + topEl + ")");
  const hit = tapAt(...mid(item));
  await w(600);
  ok(item.contains(hit), "the tap landed on the item (" + what(hit) + ")");
  ok(!P().target && P().pos.distanceTo(p0) < 1e-6, "a tap on an item in the column doesn't move the dwarf");
  ok(M.S.sel === null, "a second item is tried with the first (and nothing is held after)");
  for (let i = 0; i < 40 && M.talking(); i++) { M.advance(); await w(100); }
  ok(!drawer.hidden, "the column is still open after that");
  // The empty bit of the column wrapper lets taps through to the picture; the column's own blank space doesn't.
  const dr2 = drawer.getBoundingClientRect(), blank = [dr2.left + dr2.width / 2, dr2.bottom - 1];
  ok(wrap.contains(document.elementFromPoint(...blank)), "the column itself catches taps, right to its bottom edge (" + what(document.elementFromPoint(...blank)) + ")");
  P().target = null; await w(200);
  tapAt(...blank); await w(400);
  ok(!P().target && P().pos.distanceTo(p0) < 1e-6, "a tap on the column's own space doesn't walk either");

  // A click on the picture: the column shuts and the dwarf walks there.
  const [fx, fy] = [[0.62, 0.86], [0.75, 0.75], [0.5, 0.7], [0.85, 0.6]].map(([x, y]) => [sr.left + sr.width * x, sr.top + sr.height * y])
    .find(([x, y]) => document.elementFromPoint(x, y) === $("c")) || [sr.left + sr.width * 0.62, sr.top + sr.height * 0.86];
  ok(document.elementFromPoint(fx, fy) === $("c"), "the floor point is on the picture (" + what(document.elementFromPoint(fx, fy)) + ")");
  tapAt(fx, fy); await w(300);
  ok(drawer.hidden && chest.getAttribute("aria-expanded") === "false", "a tap on the picture shuts the column");
  ok(!!P().target, "...and the tap still walks the dwarf");
  P().target = null; P().onArrive = null;
  for (let i = 0; i < 40 && M.talking(); i++) { M.advance(); await w(100); }

  // Escape shuts it too; the chest toggles.
  chest.click(); await w(100);
  ok(!drawer.hidden, "tapping the chest opens it");
  window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await w(100);
  ok(drawer.hidden, "Escape shuts it");
  chest.click(); await w(100); chest.click(); await w(100);
  ok(drawer.hidden, "tapping the chest again shuts it");

  // While someone talks the column hides (the chest stays); a full-window picture hides the chest as well.
  chest.click(); await w(100);
  M.say([["", "Test line."]]); await w(200);
  ok(shown(chest) && !shown(drawer), "talking: the chest stays, the column hides");
  chest.click(); await w(100);
  ok(M.talking(), "tapping the chest while talking doesn't skip the talk");
  for (let i = 0; i < 40 && M.talking(); i++) { M.advance(); await w(100); }
  ok(shown(drawer), "the column is back when the talk ends");
  $("peek").hidden = false; await w(50);
  ok(!shown(chest) && !shown(drawer), "full-window picture: no chest");
  $("peek").hidden = true;

  // Things that cover the picture cover the chest: it can't be seen or tapped through them.
  const covers = [["title", (on) => ($("title").hidden = !on)], ["card", (on) => ($("card").hidden = !on, $("card").classList.toggle("show", on))],
    ["msg", (on) => ($("msg").hidden = !on, on && ($("msg").textContent = "test"))]];
  if ($("cabinet")) covers.push(["cabinet", (on) => ($("cabinet").hidden = !on)]);
  if ($("credits")) covers.push(["credits", (on) => ($("credits").hidden = !on)]);
  if ($("mapView")) covers.push(["map", (on) => ($("mapView").hidden = !on)]);
  for (const [name, set] of covers) {
    set(true); await w(60);
    const [x, y] = mid(chest), t = document.elementFromPoint(x, y);
    ok(!wrap.contains(t), name + " covers the chest (on top: " + (t && (t.id || t.className || t.tagName)) + ")");
    set(false);
  }
  $("fade").style.transition = "none"; $("fade").style.opacity = 1; await w(50);
  const fz = +getComputedStyle($("fade")).zIndex || 0, wz = +getComputedStyle(wrap).zIndex || 0;
  ok(fz >= wz && $("fade").compareDocumentPosition(wrap) & Node.DOCUMENT_POSITION_PRECEDING, "the black fade is drawn over the chest");
  $("fade").style.opacity = 0; $("fade").style.transition = "";
  chest.click(); await w(100); if (!drawer.hidden) chest.click();

  // A new item makes the chest hop.
  M.add("sharpKnife"); await w(50);
  ok(chest.classList.contains("hop"), "a new item: the chest hops");
  await w(700);
  ok(!chest.classList.contains("hop"), "...and stops");
} catch (e) { log.push("ERROR " + e.stack); fails++; }
log.push(fails ? `RESULT: FAIL (${fails})` : "RESULT: PASS");
return log.join("\n"); })()
