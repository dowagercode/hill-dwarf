// Draws every dwarf frame (and its mirror) big, for checking the pixel art by eye.
(async () => { try {
  for (let i = 0; i < 100 && !window.__game; i++) await new Promise((r) => setTimeout(r, 100));
  const names = ["dwarf", "dwarf_q", "dwarf_side", "dwarf_qback", "dwarf_back"], Z = 12;
  const c = document.createElement("canvas"); c.width = names.length * (14 * Z + 5) + 10; c.height = 2 * (15 * Z + 5) + 10;
  const x = c.getContext("2d"); x.imageSmoothingEnabled = false; x.fillStyle = "#5a7a8a"; x.fillRect(0, 0, c.width, c.height);
  names.forEach((n, i) => [1, -1].forEach((f, r) => {
    const s = window.__game.SPR[n]; x.save(); x.translate(10 + i * (14 * Z + 5) + (f < 0 ? 14 * Z : 0), 10 + r * (15 * Z + 5)); x.scale(f, 1);
    x.drawImage(s.canvas, 0, 0, 14 * Z, 15 * Z); x.restore();
  }));
  c.style.cssText = "position:fixed;left:0;top:0;z-index:99999;border:2px solid #fff";
  document.body.appendChild(c); return "sheet";
} catch (e) { return "ERR " + e; } })()
