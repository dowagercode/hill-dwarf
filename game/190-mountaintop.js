// 190-mountaintop.js: Chapter XVIII, Bloominglightmatter Phenomenon at Mountaintop.
// The end of the road. The Eye looks like it does on the EP cover: a jagged red sunburst of flame
// around a golden eye, on a crown of grey rock, with mist circling the peak.
// Clicking it makes it bloom: the flames fold back and unfold as petals of red-gold light.

chapterRoom("mountaintop", {
  ch: 18, name: "The Mountaintop", outdoor: true, w: 10, d: 7,
  floor: "stone", floorColor: 0x6a6070,
  back: ["hornedMountain", "horned mountain"],
  light: { amb: 0x504868, dir: [0, -1, -0.2], dirCol: 0x302840, pts: [[[0, 2.4, -1.8], 0xff8a40, 9]] },
  fog: [0x0e0a10, 8, 26],
  goal: "Witness the phenomenon at the mountaintop.",
  onEnter: [["", "At the top of Horned Mountain, between the two horns, the Eye. Up close, it isn't an eye at all."],
    ["", "It is a bud, wrapped in red flame. And it is waiting for the dwarf."],
    ["Dwarf", "...Oh."]],
}, (L) => {
  const f = S.flags;

  // ---- pictures for the Eye, drawn small for the PS1 look ----
  // A ring of wavy flame spikes, like the painted sun on the cover.
  const flameTex = (seed, spikes, fill, edge) => C(96, 96, (x) => {
    let s = seed; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    x.beginPath();
    for (let i = 0; i <= spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2, out = i % 2 === 0;
      const rad = out ? 38 + r() * 9 : 24 + r() * 3;
      const px = 48 + Math.cos(a) * rad, py = 48 + Math.sin(a) * rad;
      if (i === 0) x.moveTo(px, py);
      else { const ca = a - Math.PI / (spikes * 2) * (out ? 0.6 : 1.4), cr = out ? rad * 0.82 : 30;
        x.quadraticCurveTo(48 + Math.cos(ca) * cr, 48 + Math.sin(ca) * cr, px, py); }
    }
    x.closePath(); x.fillStyle = fill; x.fill(); x.lineWidth = 2; x.strokeStyle = edge; x.stroke();
  }, false);
  // The eye itself: pale gold almond, ochre iris, blue-grey pupil, dark lids.
  const eyeTex = C(64, 40, (x) => {
    x.fillStyle = "#3a0e08"; x.beginPath(); x.ellipse(32, 20, 31, 19, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#f0dca0"; x.beginPath(); x.ellipse(32, 20, 28, 15, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#c88a28"; x.beginPath(); x.arc(32, 20, 12, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#e8b040"; x.beginPath(); x.arc(30, 18, 8, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#3a4a5a"; x.beginPath(); x.ellipse(32, 20, 4, 9, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(28, 13, 3, 3);
    x.strokeStyle = "#e86a20"; x.lineWidth = 1;
    for (let k = -3; k <= 3; k++) { x.beginPath(); x.moveTo(32 + k * 7, 5 - Math.abs(k)); x.lineTo(32 + k * 8, 1 - Math.abs(k) * 0.5); x.stroke(); }
  }, false);

  // ---- the crown of rock and the two horns ----
  const rock = mat({ map: T.stone, color: 0x9aa0b0 }), rockDark = mat({ map: T.stone, color: 0x6a7080 });
  [[-0.9, 1.6, 0.4], [-0.3, 2.1, 0.45], [0.4, 1.9, 0.42], [1.0, 1.5, 0.38], [-1.5, 1.1, 0.35], [1.6, 1.2, 0.36], [0.05, 1.3, 0.5]].forEach(([x, h, r], i) =>
    put(L, new THREE.ConeGeometry(r, h, 4).translate(0, h / 2, 0), i % 2 ? rockDark : rock, x, 0, -2.9 - (i % 3) * 0.2, i * 0.7));
  [[-4.2, 4.6], [4.4, 5.2]].forEach(([x, h]) => put(L, new THREE.ConeGeometry(0.9, h, 5).translate(0, h / 2, 0).rotateZ(x < 0 ? 0.18 : -0.18), rockDark, x, 0, -4.5));
  // Stars in a dark sky, as on the cover.
  const star = mat({ color: 0xffe0a0, em: 1, fog: 0 });
  scatter(L, 50, [-20, 20, -24, -18], (x, z) => put(L, boxG(0.1, 0.1, 0.1), star, x, 6 + rnd() * 10, z));

  // ---- the Eye ----
  const bloom = group(L, 0, 2.7, -2.9, 0, {
    name: "Bloominglightmatter",
    say: () => [["", "The dwarf steps closer. The red flames fold back, like petals, and the eye beneath them opens wide."],
      () => { f.bloomOpen = true; save(); },
      ["", "Petals of light unfold, and unfold, and keep unfolding, more than there could ever be room for."],
      ["", "In each one, the dwarf sees a place from the road: the tavern, the glass columns, the poppies, the spring."],
      ["Dwarf", "It wasn't watching us. It was remembering us."],
      () => showCredits()],   // the end, for now
    stand: [0, -0.6],
  });
  const layer = (tex, size, z, alpha) => put(L, planeG(size, size).translate(0, -size / 2, 0), mat({ map: tex, em: 1, alpha, side: THREE.DoubleSide }), 0, 0, z, 0, null, bloom);
  const outer = layer(flameTex(7, 13, "#b8281a", "#f08a2a"), 3.2, -0.06, 0.95);
  const inner = layer(flameTex(31, 11, "#e0501e", "#ffc048"), 2.3, -0.03, 0.95);
  const eye = put(L, planeG(1.3, 0.8).translate(0, -0.4, 0), mat({ map: eyeTex, em: 1, side: THREE.DoubleSide }), 0, 0, 0, 0, null, bloom);

  // The bloom: rings of petals, red at the edge and gold to white in the middle, hidden until it opens.
  const rings = [[9, 1.0, 0xffe8b0], [11, 1.5, 0xffa040], [13, 2.0, 0xd8381a]].map(([n, r, col], ri) => {
    const ring = new THREE.Group(); bloom.add(ring);
    for (let k = 0; k < n; k++) {
      const p = new THREE.Group(); p.rotation.z = (k / n) * Math.PI * 2; ring.add(p);
      put(L, new THREE.CircleGeometry(0.35, 6).scale(0.55, 1.7, 1).translate(0, r * 0.55, 0), mat({ color: col, em: 1, alpha: 0.6, side: THREE.DoubleSide }), 0, 0, 0.05 + ri * 0.02, 0, null, p);
    }
    ring.scale.setScalar(0.01);
    return ring;
  });
  const core = put(L, new THREE.SphereGeometry(0.35, 8, 6), mat({ color: 0xfff4d8, em: 1 }), 0, 0, 0.1, 0, null, bloom);
  core.scale.setScalar(0.01);

  // Mist circling the peak, below the Eye.
  const mist = [0, 1, 2].map((i) => {
    const m = put(L, new THREE.TorusGeometry(2.2 + i * 0.5, 0.18 + i * 0.05, 4, 18), mat({ color: 0xe8e4dc, em: 0.6, alpha: 0.22 - i * 0.04 }), 0, 1.0 + i * 0.35, -2.9);
    m.rotation.x = Math.PI / 2 - 0.25; return m;
  });

  // Rising motes of light.
  const motes = [];
  scatter(L, 40, [-4.5, 4.5, -3, 1], (x, z) => motes.push(put(L, boxG(0.05, 0.05, 0.05), mat({ color: 0xffd890, em: 1 }), x, rnd() * 4, z)));

  // ---- every frame ----
  // Shut: the flames turn slowly and swell with the song. Open: they fold back and the petals grow out.
  let open = f.bloomOpen ? 1 : 0, rush = 0;
  L.onRise = () => { rush = 1; };
  L.update = (t, dt) => {
    rush = Math.max(0, rush - dt * 0.4);
    open += ((f.bloomOpen ? 1 : 0) - open) * Math.min(1, dt * 0.6);
    const swell = 0.92 + SONG.energy * 0.16 + Math.sin(t * 1.3) * 0.02;
    outer.rotation.z = t * 0.08; inner.rotation.z = -t * 0.12;
    outer.scale.setScalar(swell * (1 + open * 0.5)); inner.scale.setScalar(swell * (1 + open * 0.3));
    outer.material.uniforms.uAlpha.value = 0.95 - open * 0.55; inner.material.uniforms.uAlpha.value = 0.95 - open * 0.4;
    eye.scale.set(1, Math.max(0.15, 1 - open * 0.85 + Math.abs(Math.sin(t * 0.7)) * 0.02 * (1 - open)), 1);
    rings.forEach((r, i) => { r.rotation.z = t * (0.1 + i * 0.05) * (i % 2 ? -1 : 1); r.scale.setScalar(Math.max(0.01, open * (0.6 + SONG.energy * 0.6 + Math.sin(t + i) * 0.04))); });
    core.scale.setScalar(Math.max(0.01, open * (1 + Math.sin(t * 3) * 0.08)));
    mist.forEach((m, i) => { m.rotation.z = t * (0.05 + i * 0.03) * (i % 2 ? -1 : 1); });
    motes.forEach((m) => { m.position.y += dt * (0.3 + open * 0.4 + rush * 2.5); if (m.position.y > 4.5) m.position.y = 0; });
  };
});
