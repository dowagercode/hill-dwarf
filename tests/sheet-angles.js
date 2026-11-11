// Draws the dwarf in all eight walking directions, big, for checking by eye which hand holds the staff.
// Uses the engine's rule: a "_l" drawing when facing left (unmirrored), otherwise the right-facing one, mirrored for left.
// The staff is in his RIGHT hand: on the viewer's left in the front view, on the viewer's right in the back view.
(async () => { try {
  for (let i = 0; i < 100 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100));
  const SPR = window.__game.SPR, Z = 14, W = 14 * Z + 8, H = 15 * Z + 30;
  // [label, sprite name, face (1 = walking screen-right, -1 = screen-left)]
  const dirs = [["up", "dwarf_back", 1], ["up+right", "dwarf_qback", 1], ["right", "dwarf_side", 1], ["down+right", "dwarf_q", 1],
    ["down", "dwarf", 1], ["down+left", "dwarf_q", -1], ["left", "dwarf_side", -1], ["up+left", "dwarf_qback", -1]];
  const c = document.createElement("canvas"); c.width = dirs.length * W + 8; c.height = H + 8;
  const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.fillStyle = "#5a7a8a"; x.fillRect(0, 0, c.width, c.height);
  x.font = "bold 16px sans-serif"; x.fillStyle = "#fff";
  dirs.forEach(([label, n, face], i) => {
    const l = face < 0 && SPR[n + "_l"], s = l || SPR[n], flip = l ? 1 : face;
    x.save(); x.translate(8 + i * W + (flip < 0 ? 14 * Z : 0), 28); x.scale(flip, 1);
    x.drawImage(s.canvas, 0, 0, 14 * Z, 15 * Z); x.restore();
    x.fillText(label + (l ? " (_l)" : flip < 0 ? " (mirrored)" : ""), 8 + i * W, 20);
  });
  c.style.cssText = "position:fixed;left:0;top:0;z-index:99999;border:2px solid #fff;transform-origin:0 0;transform:scale(" + (880 / c.width) + ")";
  document.body.appendChild(c); return "sheet";
} catch (e) { return "ERR " + e; } })()
