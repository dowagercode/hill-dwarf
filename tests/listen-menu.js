// Checks the title screen's Listen button: it opens a menu of places to hear Hill Dwarf, every link
// opens a new tab, and nothing in it starts the game. Escape and a click elsewhere close it.
// Run: python3 build.py && python3 tests/cdp.py "file://$PWD/game.html" tests/out/listen-menu "$(cat tests/listen-menu.js)" "$(cat tests/listen-menu.js | sed 's/OPEN_ONLY = false/OPEN_ONLY = true/')"
// (the second step leaves the menu open, so its screenshot shows it)
(async () => { try {
  const OPEN_ONLY = false;
  const w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [], ok = (what, cond) => log.push((cond ? "ok   " : "FAIL ") + what);
  const $ = (id) => document.getElementById(id);
  for (let i = 0; i < 60 && !$("listenBtn"); i++) await w(150);
  const btn = $("listenBtn"), menu = $("listenMenu"), title = $("title");
  if (OPEN_ONLY) { btn.click(); await w(200); return "menu open=" + !menu.hidden; }
  ok("Listen button sits with Play", btn && btn.closest(".row") === $("playBtn").parentElement);
  ok("menu starts closed", menu.hidden && btn.getAttribute("aria-expanded") === "false");
  btn.click(); await w(150);
  ok("click opens it, focus on the first link", !menu.hidden && document.activeElement === menu.querySelector("a"));
  ok("title screen still up", !title.hidden);
  const as = [...menu.querySelectorAll("a")];
  log.push("links: " + as.map((a) => a.textContent).join(", "));
  ok("one link per LISTEN entry", as.length === LISTEN.length && as.length >= 9);
  ok("all https, new tab, noopener", as.every((a) => /^https:\/\//.test(a.href) && a.target === "_blank" && a.rel === "noopener"));
  // The menu fits on screen.
  const r = menu.getBoundingClientRect();
  ok("menu inside the window (" + [r.left, r.top, r.right, r.bottom].map(Math.round) + ")", r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight);
  // Arrow keys move between links; Escape closes and gives focus back to the button.
  menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
  ok("ArrowDown moves to the second link", document.activeElement === as[1]);
  menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
  menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }));
  ok("ArrowUp wraps to the last", document.activeElement === as[as.length - 1]);
  menu.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await w(50);
  ok("Escape closes it", menu.hidden && document.activeElement === btn && btn.getAttribute("aria-expanded") === "false");
  // A click anywhere else closes it.
  btn.click(); await w(50);
  $("coverWrap").dispatchEvent(new PointerEvent("pointerdown", { bubbles: true }));
  ok("click elsewhere closes it", menu.hidden);
  ok("still on the title screen", !title.hidden);
  ok("old Listen row is gone", !$("listen"));
  return log.join("\n");
} catch (e) { return "ERROR " + e.message + "\n" + e.stack; } })()
