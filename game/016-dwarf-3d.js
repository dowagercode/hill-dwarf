// 016-dwarf-3d.js: the dwarf is always the flat 2D drawing now (the "Dwarf: 2D / 3D" button is gone).
// What's left: forget a "3D" choice an older visit saved, and keep his old height.
// (The low-poly model, game/017-dwarf-model.js, is no longer used by anything.)

try { localStorage.removeItem(SAVE_KEY + "-dwarf3d"); } catch {}

{
  const tick = () => {
    const p = L && L.player;
    if (p) {
      p.body.visible = true;
      // The drawing is trimmed to the figure, so it would stand taller than before: keep his old height.
      if (p.scaleMul == null) p.scaleMul = 0.85;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
