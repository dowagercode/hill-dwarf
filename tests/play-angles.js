// Walks the 2D dwarf in 8 directions by keyboard (held at the end of each step, so the screenshot shows
// him mid-walk), then 4 click-walks. Pass one copy of this script per step with STEP=n:
//   S="$(cat tests/play-angles.js)"; python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/ang $S x13  (13 copies of "$S")
// The step number is counted in window.__angStep, one per copy.
(async () => {
  for (let n = 0; n < 100 && !(window.__game && window.__game.L && window.__game.L.player); n++) await new Promise((r) => setTimeout(r, 100));
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms));
  const key = (type, k) => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true }));
  const DIRS = [["up", ["ArrowUp"]], ["up+right", ["ArrowUp", "ArrowRight"]], ["right", ["ArrowRight"]], ["down+right", ["ArrowDown", "ArrowRight"]],
    ["down", ["ArrowDown"]], ["down+left", ["ArrowDown", "ArrowLeft"]], ["left", ["ArrowLeft"]], ["up+left", ["ArrowUp", "ArrowLeft"]]];
  const i = window.__angStep = (window.__angStep ?? -1) + 1;
  ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].forEach((k) => key("keyup", k));
  M.setVoices(false);
  for (let n = 0; n < 40 && M.talking(); n++) { M.advance(); await w(50); }
  for (let n = 0; n < 80 && (M.busy || M.talking()); n++) await w(100);
  const p = M.L.player;
  if (i === 0) return "ready";
  if (i < 9) {
    p.pos.set(-1.4, 0.6); p.target = null; await w(100);
    DIRS[i - 1][1].forEach((k) => key("keydown", k));
    await w(280);
    return DIRS[i - 1][0] + " -> view=" + JSON.stringify(p.view) + " face=" + p.face;
  }
  const spots = [[-1.4, -1.2], [0.2, -1.2], [0.4, 0.6], [-3, 1.8]];
  const j = i - 9; const t = spots[j];
  p.pos.set(-1.4, 0.6); p.target = null; await w(100);
  p.target = p.pos.clone().set(t[0], t[1]);
  await w(300);
  return "click-walk to " + t + " -> view=" + JSON.stringify(p.view) + " face=" + p.face;
})()
