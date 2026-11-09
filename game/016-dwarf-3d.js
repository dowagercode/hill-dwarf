// 016-dwarf-3d.js: a low-poly 3D hill dwarf, switched on with the "Dwarf: 3D" button in the menu.
// Modelled on the album-cover dwarf: dark hooded cloak, white beard, striped tunic, pale trousers,
// belt, boots and a tall staff, with a pencil-hatch texture to match the drawing.
// Unlike the flat drawing, it turns to face the way it walks.

const DWARF3D = { on: false, spin: null };   // spin: a fixed angle, for looking at the model (tests)
try { DWARF3D.on = localStorage.getItem(SAVE_KEY + "-dwarf3d") === "1"; } catch {}

// Builds the model. Feet at y = 0, about 1.3 tall (the drawing's height), facing +z.
function buildDwarf3D() {
  const hatch = (base, line) => C(16, 16, (x) => {
    x.fillStyle = base; x.fillRect(0, 0, 16, 16);
    x.fillStyle = line; for (let i = -16; i < 16; i += 4) for (let k = 0; k < 16; k++) x.fillRect(i + k, k, 1, 1);
  });
  const stripes = C(8, 8, (x) => { x.fillStyle = "#9a9a96"; x.fillRect(0, 0, 8, 8); x.fillStyle = "#4a4a48"; [1, 4, 7].forEach((y) => x.fillRect(0, y, 8, 1)); });
  const M = {
    cloak: mat({ map: hatch("#26262a", "#121214"), side: THREE.DoubleSide }),
    hood: mat({ map: hatch("#202024", "#0e0e10"), side: THREE.DoubleSide }),
    tunic: mat({ map: stripes }),
    trousers: mat({ map: hatch("#b8b8b0", "#8a8a84") }),
    boots: mat({ color: 0x1a1410 }), belt: mat({ color: 0x141210 }), buckle: mat({ color: 0xb8b0a0, em: 0.2 }),
    skin: mat({ color: 0xc8b4a0 }), beard: mat({ color: 0xe8e8e0 }), eye: mat({ color: 0x101010 }),
    staff: mat({ color: 0x3a2a1a }),
  };
  Object.values(M).forEach((m) => { m.uniforms.uEm.value = Math.max(m.uniforms.uEm.value, 0.3); });
  const g = new THREE.Group();
  const add = (geo, m, x, y, z, parent = g) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); parent.add(me); return me; };

  // Legs hang from hip pivots so they can swing.
  const legs = [-1, 1].map((s) => {
    const hip = new THREE.Group(); hip.position.set(s * 0.085, 0.36, 0); g.add(hip);
    add(new THREE.BoxGeometry(0.12, 0.26, 0.13), M.trousers, 0, -0.15, 0, hip);
    add(new THREE.BoxGeometry(0.14, 0.11, 0.21), M.boots, 0, -0.31, 0.03, hip);
    return hip;
  });
  add(new THREE.BoxGeometry(0.34, 0.36, 0.22), M.tunic, 0, 0.53, 0);               // body
  add(new THREE.BoxGeometry(0.36, 0.05, 0.24), M.belt, 0, 0.4, 0);
  add(new THREE.BoxGeometry(0.06, 0.05, 0.02), M.buckle, 0, 0.4, 0.125);

  // The cloak: an open cone round the back and sides, from the shoulders to the shins.
  const cloak = new THREE.CylinderGeometry(0.2, 0.36, 0.86, 9, 1, true, Math.PI * 0.3, Math.PI * 1.4).translate(0, 0.43, 0);
  add(cloak, M.cloak, 0, 0.18, -0.02);

  // Head, face and beard.
  const head = new THREE.Group(); head.position.set(0, 0.84, 0.01); g.add(head);
  add(new THREE.BoxGeometry(0.2, 0.2, 0.19), M.skin, 0, 0.05, 0, head);
  [-0.045, 0.045].forEach((x) => add(new THREE.BoxGeometry(0.03, 0.025, 0.01), M.eye, x, 0.08, 0.1, head));
  add(new THREE.BoxGeometry(0.04, 0.05, 0.04), M.skin, 0, 0.03, 0.11, head);       // nose
  add(new THREE.ConeGeometry(0.12, 0.34, 6).rotateX(Math.PI).translate(0, -0.12, 0.07), M.beard, 0, 0, 0.03, head);
  add(new THREE.BoxGeometry(0.2, 0.05, 0.05), M.beard, 0, 0.0, 0.1, head);        // moustache
  // The hood: a dome over the head, open at the front, with a point falling back.
  add(new THREE.SphereGeometry(0.15, 8, 6, Math.PI * 0.8, Math.PI * 1.4, 0, Math.PI * 0.62), M.hood, 0, 0.07, -0.005, head);
  add(new THREE.ConeGeometry(0.1, 0.24, 6).rotateX(-0.9).translate(0, 0.15, -0.13), M.hood, 0, 0.0, 0, head);

  // Right arm forward, gripping the staff; left arm down under the cloak.
  const arm = new THREE.Group(); arm.position.set(0.2, 0.68, 0.02); g.add(arm);
  add(new THREE.BoxGeometry(0.09, 0.24, 0.09).translate(0, -0.1, 0), M.cloak, 0, 0, 0, arm).rotation.x = -0.7;
  add(new THREE.SphereGeometry(0.05, 6, 5), M.skin, 0.02, -0.17, 0.15, arm);
  const staff = new THREE.Group(); staff.position.set(0.26, 0, 0.17); g.add(staff);
  add(new THREE.CylinderGeometry(0.022, 0.028, 1.5, 6).translate(0, 0.75, 0), M.staff, 0, 0, 0, staff);
  add(new THREE.SphereGeometry(0.04, 6, 5), M.staff, 0, 1.5, 0, staff);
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
        m.scale.setScalar(0.8);   // about the drawing's size: staff tip near 1.2, head near 0.9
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
  $("ps1Btn").after(b);
}
if (location.hash.startsWith("#shot")) window.__dwarf3d = DWARF3D;
