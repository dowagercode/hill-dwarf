// 016-dwarf-3d.js: a low-poly 3D hill dwarf, switched on with the "Dwarf: 3D" button in the menu.
// A hooded traveller: brown wool cloak and shoulder cape, orange beard with red hair peeking out
// of the hood, green tunic, satchel and belt pouch, cuffed boots and a knotted walking stick,
// with a pencil-hatch texture to match the drawing.
// Unlike the flat drawing, it turns to face the way it walks.

const DWARF3D = { on: false, spin: null, size: 0.8 };   // size: about the drawing's height   // spin: a fixed angle, for looking at the model (tests)
try { DWARF3D.on = localStorage.getItem(SAVE_KEY + "-dwarf3d") === "1"; } catch {}

// Builds the model: the one made in Blender (game/017-dwarf-model.js, from art-src/dwarf.blend)
// if it's there, otherwise the simple one below. Feet at y = 0, facing +z. Either way the parts
// that move (legs, head, arm, staff) sit in groups at their pivots, listed in userData.
function buildDwarf3D() {
  return typeof DWARF_MODEL !== "undefined" ? buildDwarfFromBlender(DWARF_MODEL) : buildDwarfSimple();
}
function buildDwarfFromBlender(model) {
  const g = new THREE.Group(), m = mat({ vc: true, em: 0.45, side: THREE.DoubleSide }), parts = {};
  for (const [name, p] of Object.entries(model)) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(p.pos, 3));
    geo.setAttribute("color", new THREE.Float32BufferAttribute(p.col, 3));
    geo.computeVertexNormals();   // separate triangles, so this gives flat shading
    const holder = new THREE.Group(); holder.position.set(...p.pivot);
    holder.add(new THREE.Mesh(geo, m));
    g.add(holder); parts[name] = holder;
  }
  const none = new THREE.Group();
  g.userData = { legs: [parts.legL || none, parts.legR || none], head: parts.head || none, staff: parts.staff || none, arm: parts.arm || none };
  return g;
}
function buildDwarfSimple() {
  const hatch = (base, line) => C(16, 16, (x) => {
    x.fillStyle = base; x.fillRect(0, 0, 16, 16);
    x.fillStyle = line; for (let i = -16; i < 16; i += 4) for (let k = 0; k < 16; k++) x.fillRect(i + k, k, 1, 1);
  });
  const M = {
    cloak: mat({ map: hatch("#5a4632", "#46362a"), side: THREE.DoubleSide }),     // brown travelling wool
    hood: mat({ map: hatch("#54412e", "#3e3024"), side: THREE.DoubleSide }),
    tunic: mat({ map: hatch("#56603e", "#464e32") }),                             // muted green
    trousers: mat({ map: hatch("#6a5a46", "#5a4c3a") }),
    boots: mat({ color: 0x4a3222 }), cuff: mat({ color: 0x5e4430 }),
    belt: mat({ color: 0x2a1c12 }), buckle: mat({ color: 0xc8a050, em: 0.2 }),
    leather: mat({ color: 0x7a5232 }), strap: mat({ color: 0x3a2618 }),
    skin: mat({ color: 0xd0a888 }), eye: mat({ color: 0x101010 }),
    beard: mat({ color: 0xd8742a }), beardDark: mat({ color: 0xb85a20 }),     // orange
    hair: mat({ color: 0xb03a22 }),                                              // red hair under the hood
    staff: mat({ color: 0x5a3e24 }),
  };
  Object.values(M).forEach((m) => { m.uniforms.uEm.value = Math.max(m.uniforms.uEm.value, 0.3); });
  const g = new THREE.Group();
  const add = (geo, m, x, y, z, parent = g) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); parent.add(me); return me; };

  // Legs hang from hip pivots so they can swing. Boots with turned-down cuffs.
  const legs = [-1, 1].map((s) => {
    const hip = new THREE.Group(); hip.position.set(s * 0.085, 0.36, 0); g.add(hip);
    add(new THREE.BoxGeometry(0.12, 0.24, 0.13), M.trousers, 0, -0.13, 0, hip);
    add(new THREE.BoxGeometry(0.14, 0.13, 0.21), M.boots, 0, -0.3, 0.03, hip);
    add(new THREE.BoxGeometry(0.15, 0.04, 0.15), M.cuff, 0, -0.22, 0, hip);
    return hip;
  });
  add(new THREE.BoxGeometry(0.34, 0.36, 0.22), M.tunic, 0, 0.53, 0);               // body
  add(new THREE.BoxGeometry(0.36, 0.05, 0.24), M.belt, 0, 0.4, 0);
  add(new THREE.BoxGeometry(0.06, 0.05, 0.02), M.buckle, 0, 0.4, 0.125);
  add(new THREE.BoxGeometry(0.09, 0.1, 0.06), M.leather, -0.14, 0.33, 0.1);        // belt pouch
  // A satchel on a strap across the chest, hanging at the left hip.
  add(new THREE.BoxGeometry(0.04, 0.5, 0.02).rotateZ(0.62), M.strap, 0.0, 0.56, 0.115);
  add(new THREE.BoxGeometry(0.16, 0.13, 0.08), M.leather, -0.2, 0.4, 0.04);

  // The cloak: knee-length, open at the front, with a short shoulder cape over it.
  const cloak = new THREE.CylinderGeometry(0.2, 0.33, 0.62, 9, 1, true, Math.PI * 0.3, Math.PI * 1.4).translate(0, 0.31, 0);
  add(cloak, M.cloak, 0, 0.18 + 0.12, -0.02);
  add(new THREE.CylinderGeometry(0.17, 0.27, 0.16, 10, 1, true).translate(0, 0.08, 0), M.hood, 0, 0.64, 0);

  // Head and face (slightly narrower than the hood, so no corners poke through).
  const head = new THREE.Group(); head.position.set(0, 0.84, 0.01); g.add(head);
  add(new THREE.BoxGeometry(0.17, 0.18, 0.16), M.skin, 0, 0.04, 0.01, head);
  [-0.04, 0.04].forEach((x) => add(new THREE.BoxGeometry(0.03, 0.025, 0.01), M.eye, x, 0.06, 0.095, head));
  add(new THREE.BoxGeometry(0.045, 0.05, 0.04), M.skin, 0, 0.02, 0.105, head);     // nose
  // A long orange beard, from the cheeks down over the chest to the belt.
  add(new THREE.BoxGeometry(0.19, 0.1, 0.07), M.beard, 0, -0.04, 0.075, head);
  add(new THREE.ConeGeometry(0.11, 0.46, 6).rotateX(Math.PI).translate(0, -0.3, 0.1), M.beard, 0, 0, 0, head);
  add(new THREE.ConeGeometry(0.05, 0.3, 5).rotateX(Math.PI).translate(0.04, -0.27, 0.13), M.beardDark, 0, 0, 0, head);
  add(new THREE.BoxGeometry(0.15, 0.035, 0.04), M.beardDark, 0, -0.005, 0.105, head);     // moustache
  // Red hair peeking out from under the hood: tufts at the temples and a fringe under the brim.
  [-1, 1].forEach((sd) => add(new THREE.BoxGeometry(0.04, 0.1, 0.06), M.hair, sd * 0.09, 0.04, 0.06, head));
  add(new THREE.BoxGeometry(0.15, 0.035, 0.03), M.hair, -0.01, 0.115, 0.085, head);
  // The hood covers the whole head: a closed crown over the top and forehead, and sides that
  // come round to frame the face, with a soft point falling back.
  add(new THREE.SphereGeometry(0.17, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.36), M.hood, 0, 0.06, -0.01, head);
  add(new THREE.SphereGeometry(0.17, 10, 6, Math.PI * 0.72, Math.PI * 1.56, Math.PI * 0.36, Math.PI * 0.4), M.hood, 0, 0.06, -0.01, head);
  add(new THREE.TorusGeometry(0.11, 0.025, 4, 10, Math.PI * 1.15).rotateZ(-Math.PI * 0.075), M.hood, 0, 0.06, 0.1, head);   // the brim round the face
  add(new THREE.ConeGeometry(0.09, 0.2, 6).rotateX(-1.2).translate(0, 0.1, -0.17), M.hood, 0, 0.0, 0, head);

  // Right arm forward, gripping a knotted walking stick; left arm down by the satchel.
  const arm = new THREE.Group(); arm.position.set(0.2, 0.68, 0.02); g.add(arm);
  add(new THREE.BoxGeometry(0.09, 0.24, 0.09).translate(0, -0.1, 0), M.cloak, 0, 0, 0, arm).rotation.x = -0.7;
  add(new THREE.SphereGeometry(0.05, 6, 5), M.skin, 0.02, -0.17, 0.15, arm);
  const staff = new THREE.Group(); staff.position.set(0.26, 0, 0.17); g.add(staff);
  add(new THREE.CylinderGeometry(0.022, 0.03, 1.4, 6).translate(0, 0.7, 0), M.staff, 0, 0, 0, staff);
  [0.45, 0.95].forEach((y) => add(new THREE.SphereGeometry(0.034, 5, 4), M.staff, 0.01, y, 0, staff));   // knots
  add(new THREE.CylinderGeometry(0.035, 0.05, 0.12, 6).rotateZ(0.5), M.staff, 0.03, 1.42, 0, staff);       // bent top
  add(new THREE.BoxGeometry(0.08, 0.24, 0.08), M.cloak, -0.2, 0.56, 0);

  g.userData = { legs, head, staff, arm };
  return g;
}

// Every frame: give the player the model when 3D is on, and animate it.
{
  let lastL = null, yaw = 0, still = 0, lastT = performance.now();
  const last = new THREE.Vector2();
  const tick = (now) => {
    const dt = Math.min(0.1, (now - lastT) / 1000); lastT = now;
    const p = L && L.player;
    if (p) {
      if (!p.model3d && DWARF3D.on) { p.model3d = buildDwarf3D(); p.root.add(p.model3d); }
      if (p.model3d) p.model3d.visible = DWARF3D.on;
      p.body.visible = !DWARF3D.on;
      // The drawing is now trimmed to the figure, so it would stand taller than before: keep his old height.
      if (p.scaleMul == null) p.scaleMul = 0.85;
      if (DWARF3D.on) {
        const m = p.model3d, u = m.userData;
        if (L !== lastL) { lastL = L; last.copy(p.pos); yaw = 0; }
        const dx = p.pos.x - last.x, dz = p.pos.y - last.y;
        // Walking: turn toward the way he's going. Standing still a moment: turn back to the camera.
        const walking = dx * dx + dz * dz > 1e-6;
        still = walking ? 0 : still + dt;
        const want = walking ? Math.atan2(dx, dz) : still > 0.8 && curCam ? Math.atan2(curCam.position.x - p.pos.x, curCam.position.z - p.pos.y) : null;
        if (want != null) {
          let d = want - yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
          yaw += d * (walking ? 0.25 : 0.06);
        }
        if (DWARF3D.spin != null) yaw = DWARF3D.spin;
        last.copy(p.pos);
        m.rotation.y = yaw;
        // Hop when talking like the drawing does, but no walking bounce (that made him look like he
        // was floating): the swinging legs carry the walk.
        const moving = !!p.target, w = p.walkT * 11;
        m.position.y = moving ? 0 : p.body.position.y;
        m.scale.setScalar(DWARF3D.size);
        u.legs[0].rotation.x = moving ? Math.sin(w) * 0.6 : 0;
        u.legs[1].rotation.x = moving ? -Math.sin(w) * 0.6 : 0;
        u.staff.rotation.x = moving ? Math.sin(w) * 0.12 : 0;
        u.head.rotation.y = moving ? 0 : Math.sin(performance.now() / 1400 + p.phase) * 0.15;
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);

  // The menu button.
  const b = document.createElement("button"); b.id = "dwarf3dBtn";
  const label = () => { b.textContent = "Dwarf: " + (DWARF3D.on ? "3D" : "2D"); b.setAttribute("aria-pressed", DWARF3D.on); };
  b.onclick = (e) => {
    e.stopPropagation(); DWARF3D.on = !DWARF3D.on; label();
    try { localStorage.setItem(SAVE_KEY + "-dwarf3d", DWARF3D.on ? "1" : "0"); } catch {}
  };
  label();
  $("fullBtn").after(b);
}
if (location.hash.startsWith("#shot")) window.__dwarf3d = DWARF3D;
