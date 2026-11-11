// 019-stormy-wood.js: the prologue, before Chapter I.
// A stormy night in the wood. Rain, lightning, a waxing moon behind racing clouds. The trees part on
// the Mossy Tavern, dug into its hill, and the Hill Dwarf comes in out of the rain. Clicking the
// tavern door takes him inside.
// It has no chapter, but it has its own music (game/music/intro.mp3, INTRO_TRACK in 015-chapters.js),
// under the storm, which is made with Web Audio. The Chapter I card and song start at the tavern door. The game's opening narration (once INTRO in 010-settings.js) plays here.
// Click while nothing is being said to hurry the scene along.

sceneGoal("stormWood", () => "Get out of the rain.");

{
  const N1 = ["", "Far beneath the hills, the dwarves keep their halls of stone."];
  const N2 = ["", "But one of them has come up into the rain, following a letter sealed with green wax."];

  // Its own random numbers, so building this scene doesn't shift the shared rnd() other rooms use.
  const mkRand = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
  const lerp = (a, b, s) => a + (b - a) * s;
  const smooth = (s) => { s = Math.min(1, Math.max(0, s)); return s * s * (3 - 2 * s); };
  // Sharp-edged blobs: canvas circles anti-alias, so snap every pixel to fully on or off.
  const hardEdges = (x, w, h) => {
    const d = x.getImageData(0, 0, w, h);
    for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0;
    x.putImageData(d, 0, 0);
  };

  // ---------- the storm's sound: rain, and thunder after the flashes ----------
  // Follows the music switch and volume slider. Stops by itself once the dwarf has left the wood.
  const SFX = { ac: null, out: null, brown: null, white: null, watch: 0 };
  const sfxLevel = () => (MUSIC.on ? Math.min(1.6, musicLevel()) * 0.7 : 0);
  function noiseBuf(ac, secs, brown) {
    const n = ac.sampleRate * secs, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < n; i++) {
      const w = Math.random() * 2 - 1;
      if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
    }
    return b;
  }
  function sfxStart() {
    if (SFX.ac) { SFX.ac.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    let ac; try { ac = new AC(); } catch { return; }
    SFX.ac = ac; SFX.lvl = -1;
    const out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination); SFX.out = out;
    SFX.white = noiseBuf(ac, 2, false); SFX.brown = noiseBuf(ac, 5, true);
    // Rain: hiss on the leaves, and a softer patter underneath.
    const layer = (buf, type, f, q, gain) => {
      const s = ac.createBufferSource(); s.buffer = buf; s.loop = true;
      const fl = ac.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
      const g = ac.createGain(); g.gain.value = gain;
      s.connect(fl).connect(g).connect(out); s.start();
    };
    layer(SFX.white, "bandpass", 2400, 0.4, 0.16);
    layer(SFX.white, "highpass", 6000, 0.7, 0.05);
    layer(SFX.brown, "lowpass", 500, 0.7, 0.35);
    SFX.watch = setInterval(() => { if (!L || L.id !== "stormWood") sfxStop(); }, 400);
  }
  function sfxStop() {
    const ac = SFX.ac; if (!ac) return;
    clearInterval(SFX.watch); SFX.ac = null;
    SFX.out.gain.setTargetAtTime(0, ac.currentTime, 0.35);
    setTimeout(() => ac.close().catch(() => {}), 2000);
  }
  function thunder(delay, big) {
    const ac = SFX.ac; if (!ac) return;
    const t0 = ac.currentTime + delay, dur = big ? 5 : 4;
    const s = ac.createBufferSource(); s.buffer = SFX.brown;
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = big ? 420 : 260;
    const g = ac.createGain(), v = big ? 1.4 : 0.8;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + 0.06);
    g.gain.exponentialRampToValueAtTime(v * 0.35, t0 + 0.7);
    g.gain.linearRampToValueAtTime(v * 0.55, t0 + 1.3);   // the roll
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(lp).connect(g).connect(SFX.out); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.1);
    if (big) {   // the crack, close by
      const c = ac.createBufferSource(); c.buffer = SFX.white;
      const bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 1400; bp.Q.value = 0.6;
      const cg = ac.createGain();
      cg.gain.setValueAtTime(0.0001, t0 - 0.05); cg.gain.exponentialRampToValueAtTime(0.5, t0); cg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
      c.connect(bp).connect(cg).connect(SFX.out); c.start(t0 - 0.05); c.stop(t0 + 0.6);
    }
  }
  // Browsers may hold sound back until a click; any click in the wood wakes it.
  window.addEventListener("pointerdown", () => { if (SFX.ac && SFX.ac.state === "suspended") SFX.ac.resume().catch(() => {}); }, true);

  // Click while nobody is talking: hurry the scene on to its next line.
  window.addEventListener("click", (e) => {
    const cine = L && L.id === "stormWood" && L.cine;
    if (!cine || cine.done() || busy || talking() || peekOpen || !$("title").hidden || !stage.contains(e.target)) return;
    e.stopPropagation(); cine.hurry();
  }, true);

  // While the scene plays it walks the dwarf itself: walking keys must not fight it.
  window.addEventListener("keydown", (e) => {
    const cine = L && L.id === "stormWood" && L.cine;
    if (cine && !cine.done() && !e.ctrlKey && !e.metaKey && !e.altKey && ["arrowup", "arrowdown", "arrowleft", "arrowright", "h", "j", "k", "l"].includes(e.key.toLowerCase())
      && !(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) && !talking()) e.stopImmediatePropagation();
  }, true);

  LV.stormWood = () => {
    const L = newLevel("stormWood", "The Stormy Wood");
    const rn = mkRand(1913);
    const speck = (x, w, h, cols, n) => { for (let i = 0; i < n; i++) { x.fillStyle = cols[i % cols.length]; x.fillRect(rn() * w | 0, rn() * h | 0, 1, 1); } };
    const f = S.flags;

    // ---------- textures ----------
    const tx = {
      sky: C(4, 64, (x) => {
        // Banded, like a PS1 sky: storm-blue at the horizon (the bottom), near black overhead.
        const bands = ["#06080e", "#070a11", "#090c14", "#0b0f18", "#0e131d", "#111723", "#151c2a", "#1a2232", "#1f283a", "#232e42"];
        bands.forEach((c, i) => { x.fillStyle = c; x.fillRect(0, Math.round(i * 64 / bands.length), 4, 7); });
      }, false),
      ground: C(32, 32, (x) => { x.fillStyle = "#192015"; x.fillRect(0, 0, 32, 32); speck(x, 32, 32, ["#212a1b", "#12180e", "#28321f", "#1d1a13", "#2f3b25"], 340); }),
      mud: C(16, 16, (x) => { x.fillStyle = "#2a241b"; x.fillRect(0, 0, 16, 16); speck(x, 16, 16, ["#221c15", "#342c21", "#1b1711", "#44464c"], 90); }),
      moon: C(32, 32, (x) => {
        // Waxing gibbous: the right side lit and a little more, the terminator bulging into the dark left.
        const r = 13, e = 0.56;
        for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) {
          const dx = (i + 0.5 - 16) / r, dy = (j + 0.5 - 16) / r, d2 = dx * dx + dy * dy;
          if (d2 > 1) continue;
          const edge = e * Math.sqrt(1 - dy * dy), lit = dx >= -edge;
          let c = lit ? "#f2eedc" : "#1c2232";
          if (lit && dx < -edge + 0.12) c = "#b8b4a2";                  // soft terminator
          else if (lit && d2 > 0.86) c = "#dcd8c4";                     // limb
          x.fillStyle = c; x.fillRect(i, j, 1, 1);
        }
        // Seas.
        x.fillStyle = "#c4c0ae"; [[18, 10, 3, 2], [21, 14, 4, 3], [17, 17, 3, 3], [22, 20, 2, 2], [12, 13, 2, 2]].forEach((a) => x.fillRect(...a));
        x.fillStyle = "#d4d0be"; [[24, 11, 1, 1], [19, 22, 2, 1], [14, 19, 1, 1]].forEach((a) => x.fillRect(...a));
      }, false),
      bough: C(96, 40, (x) => {
        // A fir bough: a drooping twig with side shoots, every one bristling with needles.
        const shoot = (x0, y0, ang, len, n) => {
          for (let i = 0; i < len; i++) {
            const px = x0 + Math.cos(ang) * i, py = y0 + Math.sin(ang) * i, nl = Math.max(1, n * (1 - i / (len + 4)));
            for (let k = 1; k <= nl; k++) {
              x.fillStyle = ["#0a110c", "#101b13", "#17251a"][(i + k) % 3];
              x.fillRect(px + Math.cos(ang + 0.9) * k | 0, py + Math.sin(ang + 0.9) * k | 0, 1, 1);
              x.fillRect(px + Math.cos(ang - 0.9) * k | 0, py + Math.sin(ang - 0.9) * k | 0, 1, 1);
            }
            x.fillStyle = "#1a1410"; x.fillRect(px | 0, py | 0, 1, 1);
          }
        };
        shoot(1, 14, 0.12, 92, 6);
        for (let i = 10; i < 80; i += 11) { shoot(1 + i, 14 + i * 0.12, 0.7 + rn() * 0.3, 22 - i / 6, 4); shoot(1 + i, 14 + i * 0.12, -0.5 - rn() * 0.3, 16 - i / 8, 4); }
      }, false),
      fern: C(16, 16, (x) => {
        for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 7; k++) {
          x.fillStyle = k % 2 ? "#1e3020" : "#16241a";
          const y = 15 - k * 2; x.fillRect(8, y, 1, 2);
          for (let q = 1; q < 7 - k; q++) x.fillRect(8 + s * q, y - (q >> 1), 1, 1);
        }
      }, false),
      mossBlob: C(16, 12, (x) => {
        for (let i = 0; i < 9; i++) { x.fillStyle = "#3f5a2c"; x.beginPath(); x.arc(3 + rn() * 10, 3 + rn() * 6, 1.5 + rn() * 2.5, 0, Math.PI * 2); x.fill(); }
        hardEdges(x, 16, 12);
        x.globalCompositeOperation = "source-atop"; speck(x, 16, 12, ["#2f4a22", "#5a7a38", "#4d6a32", "#6a8a40"], 90);
      }, false),
      strands: C(16, 16, (x) => {
        for (let i = 0; i < 16; i++) {
          const len = 3 + (rn() * 13 | 0);
          for (let k = 0; k < len; k++) { x.fillStyle = ["#3f5a2c", "#2f4a22", "#4d6a32"][(i + k) % 3]; x.fillRect(i, k, 1, 1); }
        }
      }, false),
      window: C(12, 14, (x) => {
        x.fillStyle = "#1a120c"; x.fillRect(0, 0, 12, 14);
        x.fillStyle = "#ffb04a"; x.fillRect(1, 1, 10, 12);
        x.fillStyle = "#ffd88a"; x.fillRect(3, 4, 6, 6);
        x.fillStyle = "#ffeec0"; x.fillRect(4, 6, 3, 2);
        x.fillStyle = "#c0601e"; x.fillRect(1, 11, 10, 2); x.fillRect(8, 8, 2, 3);   // a jug on the sill
        x.fillStyle = "#1a120c"; x.fillRect(5, 1, 2, 12); x.fillRect(1, 6, 10, 1);
      }, false),
      oculus: C(12, 12, (x) => {
        x.fillStyle = "#1a120c"; x.beginPath(); x.arc(6, 6, 6, 0, Math.PI * 2); x.fill();
        x.fillStyle = "#ffc060"; x.beginPath(); x.arc(6, 6, 4.5, 0, Math.PI * 2); x.fill();
        hardEdges(x, 12, 12);
        x.fillStyle = "#1a120c"; x.fillRect(5, 1, 2, 10); x.fillRect(1, 5, 10, 2);
      }, false),
      door: C(24, 40, (x, w, h) => {
        arch(x, w, h, "#4a3220", "#4a3220");
        x.globalCompositeOperation = "source-atop";
        for (let i = 0; i < 4; i++) { x.fillStyle = i % 2 ? "#3e2a1a" : "#4e3624"; x.fillRect(i * 6, 0, 6, h); x.fillStyle = "#24170e"; x.fillRect(i * 6, 0, 1, h); }
        speck(x, w, h, ["#5a4230", "#36241a"], 60);
        x.fillStyle = "#1e1c1c"; [12, 30].forEach((y) => { x.fillRect(0, y, w, 2); for (let k = 2; k < w; k += 5) { x.fillStyle = "#56524e"; x.fillRect(k, y, 1, 1); x.fillStyle = "#1e1c1c"; } });
        x.fillStyle = "#6a625a"; x.fillRect(17, 21, 3, 3); x.fillStyle = "#1e1c1c"; x.fillRect(18, 22, 1, 1);   // ring pull
      }, false),
      surround: C(32, 48, (x, w, h) => {
        arch(x, w, h, "#6a6460", "#6a6460");
        x.globalCompositeOperation = "source-atop";
        x.fillStyle = "#3a3632"; for (let y = 0; y < h; y += 6) { x.fillRect(0, y, w, 1); x.fillRect((y * 7) % w, y, 1, 6); }
        speck(x, w, h, ["#7a746e", "#56504c", "#4d6a32"], 120);
      }, false),
      glow: C(24, 40, (x, w, h) => { arch(x, w, h, "#ffc070", "#ff9a40"); }, false),
      sign: label(["THE MOSSY", "TAVERN"], 84, 30, "#3a2818", "#e8d49a", "#1e140c", (x) => {
        x.fillStyle = "#4d6a32"; x.fillRect(2, 2, 7, 3); x.fillRect(66, 24, 14, 3); x.fillRect(2, 22, 4, 5);   // moss on the board
      }),
    };
    // Cloud shapes: lumpy tops lit by the moon, dark flat-ish bellies.
    const cloudTex = (seed) => {
      const cr = mkRand(seed);
      return C(64, 32, (x) => {
        // Big rounded heads in the middle, smaller ones toward the ends.
        const blobs = Array.from({ length: 11 }, (_, i) => {
          const u = i / 10, bulk = Math.sin(u * Math.PI);
          return [6 + u * 52 + (cr() - 0.5) * 4, 24 - bulk * 8 - cr() * 3, 3 + bulk * 7 + cr() * 2.5];
        });
        x.fillStyle = "#56607a"; blobs.forEach(([a, b, r]) => { x.beginPath(); x.arc(a, b, r, 0, Math.PI * 2); x.fill(); });
        x.fillStyle = "#383f52"; blobs.forEach(([a, b, r]) => { x.beginPath(); x.arc(a + 0.5, b + 1.5, r - 0.6, 0, Math.PI * 2); x.fill(); });
        x.fillStyle = "#262b38"; blobs.forEach(([a, b, r]) => { x.beginPath(); x.arc(a + 1, b + 3.5, r - 1, 0, Math.PI * 2); x.fill(); });
        x.clearRect(0, 28, 64, 4);
        hardEdges(x, 64, 32);
        x.globalCompositeOperation = "source-atop"; x.fillStyle = "#1c202b"; x.fillRect(0, 26, 64, 2);
      }, false);
    };

    // ---------- materials ----------
    const stoneM = (w, h) => mat({ map: T.cellarStone, color: 0x9a9aa4, rep: [w / 1.3, h / 1.3] });
    const turfM = mat({ map: T.mossyMap, color: 0x9ab08a, rep: [4, 3] });
    const firM = mat({ map: T.leaves, color: 0x6a8a78, rep: [2, 1] }), firM2 = mat({ map: T.leaves, color: 0x587866, rep: [2, 1] });
    const barkM = mat({ color: 0x2a2018 });
    const rockM = mat({ map: T.stone, color: 0x6a6c74 });

    // ---------- sky, moon, clouds ----------
    const skyM = put(L, planeG(150, 80), mat({ map: tx.sky, em: 1, fog: 0 }), 0, -12, -34).material;
    const MOON = new THREE.Vector3(7.5, 11.0, -28);
    const moon = put(L, new THREE.PlaneGeometry(3.4, 3.4), mat({ map: tx.moon, em: 1, fog: 0 }), MOON.x, MOON.y, MOON.z);
    const halos = [[2.6, 0.2], [3.7, 0.11], [5.2, 0.06]].map(([r, a], i) =>
      ({ m: put(L, new THREE.CircleGeometry(r, 16), mat({ color: 0x8a9ac0, em: 1, alpha: a, fog: 0 }), MOON.x, MOON.y, MOON.z - 0.3 - i * 0.1), a }));
    const cloudTexs = [11, 23, 37, 41].map(cloudTex);
    // [x, y, width, speed, layer z]
    // Timed so the moon is clear at the start, hidden while the narrator speaks, and out again as the
    // trees part (the first ~30 seconds); after that clouds cross it every so often.
    const clouds = [
      [-0.9, 11.2, 8, 1.4, -25], [-30, 10.6, 10, 1.15, -25], [-58, 11.6, 9, 1.3, -25],
      [-14, 16.8, 13, 1.0, -25], [10, 18.5, 14, 0.9, -25], [30, 16.0, 12, 1.05, -25], [-34, 19.5, 15, 0.85, -25],
      [-4, 21.5, 16, 0.8, -25], [22, 22.5, 16, 0.8, -25],
      [16, 7.4, 9, 1.2, -25], [-12, 7.0, 10, 1.1, -25], [-30, 8.0, 9, 1.25, -25],
      [-6, 9.0, 6, 2.0, -21], [14, 8.2, 5, 2.2, -21], [-22, 8.6, 7, 1.9, -21],
    ].map(([x, y, w, v, z], i) => {
      const h = w * 0.5;
      const m = put(L, new THREE.PlaneGeometry(w, h), mat({ map: cloudTexs[i % 4], em: 1, fog: 0, color: 0x9098a8 }), x, y, z);
      return { m, w, h, v, x0: x };
    });
    // Lightning bolts: a jagged ribbon, rebuilt for each strike.
    const boltM = mat({ color: 0xeef4ff, em: 1, fog: 0, side: THREE.DoubleSide });
    const bolt = put(L, new THREE.BufferGeometry(), boltM, 0, 0, -26);
    bolt.visible = false;
    function makeBolt() {
      const pos = [], seg = (ax, ay, bx, by, w) => {
        const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w;
        pos.push(ax - nx, ay - ny, 0, bx - nx, by - ny, 0, bx + nx, by + ny, 0, ax - nx, ay - ny, 0, bx + nx, by + ny, 0, ax + nx, ay + ny, 0);
      };
      let x = (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 16), y = 21;
      if (Math.abs(x - MOON.x) < 6) x = -x;
      const fork = 3 + (Math.random() * 4 | 0);
      for (let i = 0; y > 4; i++) {
        const nx = x + (Math.random() - 0.5) * 2.6, ny = y - 0.9 - Math.random() * 1.6;
        seg(x, y, nx, ny, 0.14);
        if (i === fork) { let fx = nx, fy = ny; for (let k = 0; k < 4; k++) { const gx = fx + 0.6 + Math.random() * 1.4, gy = fy - 0.7 - Math.random(); seg(fx, fy, gx, gy, 0.08); fx = gx; fy = gy; } }
        x = nx; y = ny;
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute("normal", new THREE.Float32BufferAttribute(pos.map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
      g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0.5), 2));
      bolt.geometry.dispose(); bolt.geometry = g;
    }

    // ---------- ground ----------
    put(L, floorG(80, 80), mat({ map: tx.ground, rep: [40, 40] }));
    const mudM = mat({ map: tx.mud, rep: [2, 2] });
    // A muddy path from the trees to the door, then flat stones at the step.
    [[-4.6, 0.6, 1.3], [-3.6, 0.1, 1.2], [-2.6, -0.5, 1.25], [-1.6, -1.2, 1.2], [-0.6, -1.9, 1.2], [0.3, -2.6, 1.25], [1.0, -3.3, 1.3], [-1.0, 1.4, 1.0], [0.4, 2.4, 0.9]]
      .forEach(([x, z, r]) => put(L, new THREE.CircleGeometry(r, 7).rotateX(-Math.PI / 2).scale(1, 1, 0.6), mudM, x, 0.012, z, rn() * 3));
    const puddleM = mat({ color: 0x23324a, em: 0.15 });
    [[-2.2, -0.6, 0.55], [0.0, -2.2, 0.4], [-3.4, 0.4, 0.35], [1.6, -1.6, 0.3]].forEach(([x, z, r]) =>
      put(L, new THREE.CircleGeometry(r, 9).rotateX(-Math.PI / 2).scale(1.4, 1, 0.7), puddleM, x, 0.02, z));
    [[0.6, -3.75], [1.4, -3.9], [1.0, -3.2]].forEach(([x, z]) => put(L, boxG(0.6, 0.06, 0.42), rockM, x, 0, z, rn() * 0.6));
    // Rocks and grass tufts.
    const rockG = new THREE.DodecahedronGeometry(0.4, 0);
    [[-3.4, -3.0, 1.2], [4.2, -2.8, 1.5], [-1.8, 1.8, 0.6], [3.0, 1.2, 0.8], [-5.6, -2.0, 1.4], [5.6, 0.8, 1.0], [2.6, -3.4, 0.7]]
      .forEach(([x, z, s]) => { const m = put(L, rockG, rockM, x, 0.12 * s, z, rn() * 3); m.scale.set(s, s * 0.7, s); m.rotation.x = rn(); });
    const tuftM = mat({ color: 0x2a3a22 }), tuftG = new THREE.ConeGeometry(0.06, 0.35, 3).translate(0, 0.17, 0);
    for (let i = 0; i < 90; i++) {
      const x = -7 + rn() * 14, z = -4 + rn() * 7;
      if (Math.abs(x - (-1.6 - z * 0.75)) < 0.9) continue;   // keep the path clear
      put(L, tuftG, tuftM, x, 0, z, rn() * 3).scale.set(1, 0.6 + rn(), 1);
    }

    // ---------- trees ----------
    const trees = [];
    const coneGs = [[1.45, 2.1, 0.7], [1.15, 1.9, 1.8], [0.85, 1.7, 2.8], [0.5, 1.4, 3.75]].map(([r, h, y]) => new THREE.ConeGeometry(r, h, 7).translate(0, h / 2 + y, 0));
    const trunkG = boxG(0.24, 1.0, 0.24);
    const nearM = mat({ map: T.leaves, color: 0x40584a, rep: [2, 1] }), nearM2 = mat({ map: T.leaves, color: 0x34493c, rep: [2, 1] });
    function fir(x, z, s, parent, near) {
      const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); (parent || L.scene).add(g);
      put(L, trunkG, barkM, 0, 0, 0, 0, null, g);
      coneGs.forEach((cg, i) => { const m = put(L, cg, near ? (i % 2 ? nearM : nearM2) : (i % 2 ? firM : firM2), 0, 0, 0, rn() * 2, null, g); m.scale.set(0.85 + rn() * 0.3, 1, 0.85 + rn() * 0.3); });
      g.userData.ph = rn() * 6; trees.push(g);
      return g;
    }
    function deadTree(x, z, s, turn) {
      const g = group(L, x, 0, z, turn); g.scale.setScalar(s);
      const b = put(L, boxG(0.3, 3.4, 0.3), barkM, 0, 0, 0, 0, null, g); b.rotation.z = 0.06;
      [[0.5, 2.4, 1.6, 0.7], [-0.4, 2.0, 1.3, -0.8], [0.3, 3.0, 1.1, 0.5], [-0.2, 3.2, 0.9, -0.4], [0.9, 2.9, 0.7, 1.2]].forEach(([bx, by, len, rz]) => {
        const m = put(L, boxG(0.1, len, 0.1), barkM, bx * 0.5, by, 0, 0, null, g); m.rotation.z = -rz;
      });
      g.userData.ph = rn() * 6; trees.push(g);
      return g;
    }
    // The forest on the hill behind, a dark saw-edge against the sky.
    for (let i = 0; i < 34; i++) { const x = -22 + i * 1.35 + rn() * 0.8, z = -14 - rn() * 8; fir(x, z, 1.0 + rn() * 0.7); }
    for (let i = 0; i < 12; i++) { const x = -7 + i * 1.3 + rn(); fir(x, -10.5 - rn() * 2, 0.7 + rn() * 0.4); }
    // Either side of the clearing.
    [[-6.2, -1.8, 1.25], [-7.4, 0.5, 1.4], [-5.8, -5.5, 1.1], [-8.4, -3.6, 1.3], [-9.6, 2.4, 1.5], [-6.6, 3.6, 1.2],
     [6.8, -4.6, 1.3], [7.8, -1.2, 1.4], [8.2, 2.6, 1.5], [9.8, -3.0, 1.2], [6.6, 4.4, 1.1], [-11, -1, 1.5], [11.4, 0.6, 1.4]]
      .forEach(([x, z, s]) => fir(x, z, s));
    deadTree(5.1, -0.6, 1.05, 0.4);
    deadTree(-10, 6.5, 1.2, 1.2);
    // The trees the dwarf comes out from behind.
    fir(-3.9, -1.1, 0.85); fir(-4.9, 0.4, 1.0); fir(-4.6, 2.0, 1.1);
    // Solid: the clearing's trunks, the dead tree and the big rocks (the dwarf walks round them).
    [[-3.9, -1.1, 0.25], [-4.9, 0.4, 0.3], [-4.6, 2.0, 0.3], [5.1, -0.6, 0.25], [-3.4, -3.0, 0.5], [4.2, -2.8, 0.6], [3.0, 1.2, 0.35], [2.6, -3.4, 0.3]]
      .forEach(([x, z, r]) => solidCircle(L, x, z, r));
    // Trees around where the camera starts, framing the sky.
    [[-3.8, 9.8, 1.2], [-2.8, 11.6, 1.3], [4.4, 10.2, 1.2], [5.2, 8.0, 1.3], [-5.4, 8.0, 1.25], [6.8, 12.2, 1.2]].forEach(([x, z, s]) => fir(x, z, s, null, true));

    // The curtain: two stands of fir right in front of the camera, which lean aside and let it through.
    const curtain = [-1, 1].map((side) => {
      const g = group(L, 0, 0, 0);
      g.userData.side = side;
      // The right-hand stand is low where the moon shows over it at the start.
      if (side < 0) { fir(-1.05, 6.7, 1.15, g, true); fir(-2.5, 7.3, 1.25, g, true); fir(-0.2, 7.9, 0.55, g, true); fir(0.25, 5.0, 0.5, g, true); }
      else { fir(1.0, 6.5, 0.62, g, true); fir(3.4, 7.2, 1.25, g, true); fir(0.95, 4.6, 0.46, g, true); fir(2.2, 5.6, 0.5, g, true); }
      // ferns at their feet
      for (let k = 0; k < 6; k++) {
        const fx = side * (0.3 + rn() * 2.4), fz = 6.0 + rn() * 1.6, s = 0.5 + rn() * 0.4;
        [0, Math.PI / 2].forEach((a) => put(L, planeG(s * 1.2, s), mat({ map: tx.fern, side: THREE.DoubleSide }), fx, 0, fz, a + rn(), null, g));
      }
      return g;
    });
    // Boughs hanging across the very front of the view.
    const boughs = [[-2.2, 3.4, 9.0, -0.25, 3.0], [-1.0, 4.2, 9.4, 0.1, 2.6], [2.4, 3.6, 9.2, 0.35, 2.8]].map(([x, y, z, rz, w]) => {
      const pivot = group(L, x - Math.sign(x) * w * 0.4, y + 0.3, z);
      const m = put(L, new THREE.PlaneGeometry(w, w * 0.42), mat({ map: tx.bough, side: THREE.DoubleSide }), Math.sign(x) * w * 0.4, -0.3, 0, 0, null, pivot);
      m.scale.x = Math.sign(x) || 1;
      pivot.rotation.z = rz; pivot.userData = { rz, side: Math.sign(x) || 1, y: y + 0.3 };
      return pivot;
    });

    // ---------- the hill and the Mossy Tavern ----------
    const CX = 0.6, FZ = -4.4, WH = 2.3, R = 3.3, LEN = 3.6;   // facade centre, front face, wall height, vault radius
    const hillM = mat({ map: tx.ground, color: 0xc0d0b0, rep: [10, 6] });
    const mound = (x, y, z, r, sx, sy, sz, m = hillM) => { const me = put(L, new THREE.SphereGeometry(r, 12, 7), m, x, y, z); me.scale.set(sx, sy, sz); return me; };
    mound(CX, -1.4, -12.5, 9, 1.45, 0.62, 0.8);
    mound(CX - 4.6, -0.5, -5.9, 2.7, 1.0, 0.95, 1.1);
    mound(CX + 4.8, -0.5, -6.0, 2.8, 1.0, 0.9, 1.1);
    mound(-9, -1, -9, 4, 1.2, 0.6, 1);
    mound(10, -1, -9.5, 4.5, 1.1, 0.55, 1);
    // Turf over the vault, like the cellar's barrel vault inside, with moss spilling over its edge.
    put(L, boxG(2 * R, WH, 1.4), stoneM(2 * R, WH), CX, 0, FZ - 0.7);
    const vault = new THREE.CylinderGeometry(R + 0.12, R + 0.12, LEN, 14, 1, false, Math.PI / 2, Math.PI).rotateX(Math.PI / 2).scale(1, 0.4, 1);
    put(L, vault, turfM, CX, WH, FZ - LEN / 2 + 0.1);
    put(L, new THREE.CircleGeometry(R, 14, 0, Math.PI).scale(1, 0.4, 1), stoneM(2 * R, R * 0.4), CX, WH, FZ + 0.01);
    put(L, new THREE.TorusGeometry(R + 0.04, 0.2, 4, 14, Math.PI).scale(1, 0.4, 1), mat({ map: T.mossyMap, color: 0x88a078 }), CX, WH, FZ + 0.12);
    // Corner stones, a little proud of the wall.
    [-1, 1].forEach((s) => { for (let y = 0; y < WH; y += 0.42) put(L, boxG(0.5, 0.36, 0.12), mat({ map: T.stone, color: 0x8a8a92 }), CX + s * (R - 0.25), y + 0.02, FZ + 0.06); });
    // Moss: blobs on the stones, and long strands hanging from the eave.
    const blobM = mat({ map: tx.mossBlob, color: 0xa0b890 });
    [[-2.3, 0.3, 0.9], [-1.9, 1.9, 0.7], [-0.4, 2.0, 0.6], [2.3, 0.2, 0.8], [3.4, 1.7, 0.9], [3.0, 2.0, 0.5], [-2.6, 1.2, 0.5], [1.9, 2.4, 0.7], [-0.9, 2.9, 0.8], [3.0, 2.8, 0.6], [0.2, 0.15, 0.5]]
      .forEach(([x, y, s]) => put(L, planeG(s, s * 0.75), blobM, x, y, FZ + 0.03));
    const strandM = mat({ map: tx.strands, color: 0xa8c098, side: THREE.DoubleSide });
    const strands = [];
    for (let i = 0; i < 18; i++) {
      const a = 0.12 + (i / 17) * (Math.PI - 0.24), len = 0.3 + rn() * 0.55;
      const x = CX + Math.cos(a) * (R + 0.05), y = WH + Math.sin(a) * R * 0.4;
      const g = group(L, x, y, FZ + 0.2);
      put(L, planeG(0.32 + rn() * 0.2, len), strandM, 0, -len, 0, 0, null, g);
      g.userData.ph = rn() * 6; strands.push(g);
    }
    // Chimney, with smoke torn sideways by the wind.
    put(L, boxG(0.7, 1.7, 0.7), stoneM(0.7, 1.7), CX - 1.6, 2.9, FZ - 2.4);
    put(L, boxG(0.85, 0.15, 0.85), mat({ map: T.stone, color: 0x7a7a82 }), CX - 1.6, 4.6, FZ - 2.4);
    const smoke = Array.from({ length: 7 }, (_, i) => ({ m: put(L, boxG(0.5, 0.5, 0.5), mat({ color: 0x5a5e66, alpha: 0.4 }), 0, 0, 0), ph: i / 7 }));
    // Windows, and the round window in the gable.
    const winM = mat({ map: tx.window, em: 1 }), ocuM = mat({ map: tx.oculus, em: 1 });
    [[CX - 1.7, 0.8, 0.62, 0.72], [CX + 2.2, 0.85, 0.52, 0.62]].forEach(([x, y, w, h]) => {
      put(L, planeG(w, h), winM, x, y, FZ + 0.02);
      put(L, boxG(w + 0.24, 0.12, 0.2), mat({ map: T.stone, color: 0x8a8a92 }), x, y + h, FZ + 0.05);
      put(L, boxG(w + 0.16, 0.08, 0.24), mat({ map: T.stone, color: 0x7a7a82 }), x, y - 0.08, FZ + 0.05);
    });
    put(L, new THREE.PlaneGeometry(0.62, 0.62), ocuM, CX, WH + 0.62, FZ + 0.03);
    // Warm light spilling onto the wet ground.
    const spillM = mat({ color: 0xff9a40, em: 1, alpha: 0.13 });
    [[CX - 1.7, 1.1], [CX + 2.2, 0.9]].forEach(([x, w]) => put(L, floorG(w, 1.4), spillM, x, 0.03, FZ + 0.8));
    // The heavy door, in a stone arch. It swings in when the dwarf pushes it.
    const DX = CX + 0.35, DW = 1.0, DH = 1.75;
    put(L, planeG(DW + 0.45, DH + 0.42), mat({ map: tx.surround }), DX, 0, FZ + 0.02);
    const glowM = mat({ map: tx.glow, em: 1 });
    put(L, planeG(DW, DH), glowM, DX, 0, FZ + 0.035);
    const hinge = group(L, DX - DW / 2, 0, FZ + 0.05);
    put(L, planeG(DW, DH), mat({ map: tx.door }), DW / 2, 0, 0, 0, null, hinge);
    const doorSpillM = mat({ color: 0xffa850, em: 1, alpha: 0.01 });
    put(L, floorG(DW * 1.3, 2.2), doorSpillM, DX, 0.035, FZ + 1.1);
    put(L, boxG(DW + 0.6, 0.12, 0.5), mat({ map: T.stone, color: 0x7a7a82 }), DX, 0, FZ + 0.25);
    // A lantern on an iron arm beside the door.
    put(L, boxG(0.05, 0.05, 0.45), mat({ color: 0x1e1c1c }), DX - DW / 2 - 0.35, 1.95, FZ + 0.22);
    put(L, boxG(0.02, 0.18, 0.02), mat({ color: 0x1e1c1c }), DX - DW / 2 - 0.35, 1.78, FZ + 0.42);
    const lamp = put(L, boxG(0.2, 0.26, 0.2), mat({ color: 0xffc060, em: 1 }), DX - DW / 2 - 0.35, 1.52, FZ + 0.42);
    put(L, new THREE.ConeGeometry(0.17, 0.14, 4).translate(0, 0.07, 0), mat({ color: 0x1e1c1c }), DX - DW / 2 - 0.35, 1.78, FZ + 0.42, Math.PI / 4);
    // The sign, swinging from a bracket under the eave.
    put(L, boxG(1.7, 0.06, 0.06), mat({ color: 0x1e1c1c }), DX, 2.72, FZ + 0.32);
    [-0.85, 0.85].forEach((x) => put(L, boxG(0.06, 0.06, 0.34), mat({ color: 0x1e1c1c }), DX + x, 2.72, FZ + 0.15));
    const signG = group(L, DX, 2.72, FZ + 0.32);
    [-0.5, 0.5].forEach((x) => put(L, boxG(0.02, 0.2, 0.02), mat({ color: 0x1e1c1c }), x, -0.2, 0, 0, null, signG));
    put(L, boxG(1.5, 0.54, 0.05), mat({ map: tx.sign }), 0, -0.74, 0, 0, null, signG);
    // A barrel catching the rain, and a stack of peat.
    put(L, new THREE.CylinderGeometry(0.34, 0.3, 0.8, 8).translate(0, 0.4, 0), mat({ map: T.wood, color: 0x6a4a30, rep: [2, 1] }), CX + 3.0, 0, FZ + 0.5);
    put(L, new THREE.CircleGeometry(0.3, 8).rotateX(-Math.PI / 2), mat({ color: 0x2a3a52, em: 0.2 }), CX + 3.0, 0.78, FZ + 0.5);
    [[0, 0], [0.32, 0], [0.16, 0.2], [0.64, 0], [0.48, 0.2]].forEach(([x, y]) => put(L, boxG(0.3, 0.2, 0.5), mat({ color: 0x3a2a1c }), CX - 2.7 + x, y, FZ + 0.4));
    // Grass on the roof.
    for (let i = 0; i < 26; i++) {
      const a = 0.25 + rn() * (Math.PI - 0.5), z = FZ - 0.2 - rn() * (LEN - 0.4);
      put(L, tuftG, mat({ color: 0x4a6a36 }), CX + Math.cos(a) * (R + 0.1), WH + Math.sin(a) * (R + 0.1) * 0.4 - 0.05, z, rn() * 3).scale.set(1.4, 1 + rn(), 1.4);
    }

    // ---------- rain and splashes ----------
    const RN = 620, rpos = new Float32Array(RN * 6), RX = [-11, 11], RY = 10, RZ = [-6, 13];
    for (let i = 0; i < RN; i++) {
      const x = lerp(...RX, Math.random()), y = Math.random() * RY, z = lerp(...RZ, Math.random());
      rpos.set([x, y, z, x + 0.07, y + 0.42, z], i * 6);
    }
    const rgeo = new THREE.BufferGeometry(); rgeo.setAttribute("position", new THREE.BufferAttribute(rpos, 3));
    const rainM = new THREE.LineBasicMaterial({ color: 0x7a8aa4, transparent: true, opacity: 0.5 });
    const rain = new THREE.LineSegments(rgeo, rainM); rain.frustumCulled = false; L.scene.add(rain);
    const splashM = mat({ color: 0x6a7a96, em: 1 }), splashG = boxG(0.05, 0.02, 0.05);
    const splashes = Array.from({ length: 28 }, () => ({ m: put(L, splashG, splashM, 0, 0, 0), t: Math.random() }));

    // ---------- the dwarf ----------
    const P = L.player = addChar(L, PLAYER, -4.6, -2.0, 1.3);
    let dwarfIn = false;
    P.show = () => dwarfIn;
    const walk = (x, z) => { P.target = new THREE.Vector2(x, z); P.onArrive = null; };

    // ---------- clickable things (once the scene has played) ----------
    let done = !!f.woodDone, entering = false;
    const ready = () => done && !entering;
    const doorHot = group(L, DX, 0, FZ + 0.1, 0, {
      name: "Tavern door", exit: true, show: ready, stand: [DX, FZ + 0.85],
      run: () => enterTavern(),
    });
    put(L, boxG(DW, DH, 0.1), mat({ color: 0x000000, alpha: 0.0 }), 0, 0, 0, 0, null, doorHot);
    const hotBox = (name, x, y, z, w, h, say, stand) => {
      const g = group(L, x, y, z, 0, { name, show: ready, say, stand });
      put(L, boxG(w, h, 0.2), mat({ color: 0x000000, alpha: 0.0 }), 0, 0, 0, 0, null, g);
      return g;
    };
    hotBox("Sign", DX, 1.8, FZ + 0.4, 1.4, 0.7, [["", "THE MOSSY TAVERN, says the sign. It creaks in the wind like an old door."]], [DX - 0.2, FZ + 1.2]);
    hotBox("Window", CX - 1.7, 0.7, FZ + 0.1, 0.8, 0.9, [["Dwarf", "Firelight, and peat smoke. And somebody singing, badly."]], [CX - 1.7, FZ + 1.0]);
    const moonHot = hotBox("Moon", MOON.x, MOON.y - 1.7, MOON.z + 0.5, 3.4, 3.4, [["Dwarf", "The moon's more than half full, and growing. Like my thirst."]]);
    Object.defineProperty(moonHot.userData.hot, "stand", { get: () => [P.pos.x, P.pos.y] });   // look up from where he stands
    hotBox("Trees", -3.9, 0, -1.1, 1.6, 4, [["Dwarf", "They let me through. Polite, for trees."]], [-2.8, -0.7]);

    let doorOpen = 0;
    function enterTavern() {
      if (entering) return;
      entering = true; renderExits();
      sfxStop();
      const t0 = performance.now();
      const tick = () => {
        doorOpen = Math.min(1, (performance.now() - t0) / 900);
        if (doorOpen < 1) requestAnimationFrame(tick);
      };
      tick();
      setTimeout(() => walk(DX, FZ + 0.25), 450);
      setTimeout(() => goLevel("tavern", "stormWood"), 1250);
    }

    // ---------- light ----------
    const LANT = [DX - DW / 2 - 0.35, 1.55, FZ + 0.7];
    L.light = { amb: 0x1e2536, dir: [-0.35, -1, -0.4], dirCol: 0x5a6a94,
      pts: [[LANT, 0xffa050, 4.2], [[CX - 1.7, 0.9, FZ + 0.8], 0xff9040, 3.2], [[CX + 2.2, 0.9, FZ + 0.8], 0xff9040, 2.8]] };
    L.fog = [0x0c1119, 9, 34]; L.bg = 0x0c1119;
    const baseAmb = new THREE.Color(L.light.amb), baseDir = new THREE.Color(L.light.dirCol), baseFog = new THREE.Color(L.fog[0]);
    const flashCol = new THREE.Color(0x9aaad0), tmp = new THREE.Color();
    L.walk = [-4.4, 4.4, FZ + 0.75, 2.4];
    const END = [DX - 1.0, FZ + 1.5];
    L.start = done ? END : [-4.6, -2.0];
    L.entries = {};

    // ---------- the camera: one shot that moves through the scene ----------
    // [scene time, position, look-at, zoom]
    const SHOTS = [
      [0, [0.7, 1.2, 12.6], [6.0, 7.2, -28], 50],
      [4.8, [0.4, 1.3, 12.1], [5.0, 6.0, -28], 50],
      [7.6, [0, 1.6, 11.6], [0.1, 1.8, 0], 50],
      [11.6, [0, 2.6, 5.4], [0.5, 1.6, -3.6], 50],
    ];
    const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
    let k = done ? 99 : 0, tau = 0, sway = 0;
    function camAt(kk, t) {
      let i = 0; while (i < SHOTS.length - 2 && kk > SHOTS[i + 1][0]) i++;
      const a = SHOTS[i], b = SHOTS[i + 1], s = smooth((kk - a[0]) / (b[0] - a[0]));
      camPos.set(...a[1].map((v, j) => lerp(v, b[1][j], s)));
      camLook.set(...a[2].map((v, j) => lerp(v, b[2][j], s)));
      // a slow, hand-held drift
      camPos.x += Math.sin(t * 0.6) * 0.04; camPos.y += Math.sin(t * 0.83) * 0.03;
      return lerp(a[3], b[3], s);
    }
    cam(L, SHOTS[0][1], SHOTS[0][2], 50, null, 70, (c) => {
      const fov = camAt(k, tau);
      c.position.copy(camPos); c.lookAt(camLook);
      if (c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); }
    });

    // ---------- lightning ----------
    let strikeT = -1, strikeBig = false, nextStrike = 9 + Math.random() * 5;
    function strike(big) {
      strikeT = 0; strikeBig = big; makeBolt();
      thunder(big ? 0.25 : 0.9 + Math.random() * 1.2, big);
      nextStrike = tau + 8 + Math.random() * 7;
    }
    const flashAt = (s) => s < 0 ? 0 : s < 0.07 ? 1 : s < 0.13 ? 0.2 : s < 0.24 ? 0.9 : 0.9 * Math.exp(-(s - 0.24) * 6);
    const darkAt = (s) => s < 0.45 || s > 2.4 ? 1 : 1 - 0.5 * Math.sin(Math.PI * (s - 0.45) / 1.95);   // the beat of dark after

    // ---------- the scene's script ----------
    // [scene time, what happens]. Gates hold the scene until nobody is talking and the close-up is shut.
    const parting = () => smooth((k - 8.0) / 3.2);
    const EVENTS = [
      [0.9, () => strike(false)],
      [1.7, () => say([N1])],
      [8.4, () => strike(true)],
      [11.0, () => { dwarfIn = true; P.pos.set(-4.6, -2.0); walk(-2.5, -0.9); }],
      [12.6, () => say([() => showPeek(IMAGES["dwarf-closeup"], "The Hill Dwarf"), N2])],
      [12.9, () => walk(...END)],
      [15.0, () => say([["Dwarf", "Candlelight, and a roof of good thick moss. That'll do."],
        () => { done = true; f.woodDone = true; save(); }])],
    ].map(([t, fn]) => ({ t, fn, fired: done }));
    const GATES = [5.0, 12.7, 15.1];
    let hold = false, hurry = 0;
    const nextGate = () => GATES.find((g) => g > k + 1e-6) ?? Infinity;
    L.noMap = () => !done;   // no map button or action key while the scene plays
    L.cine = {
      done: () => done,
      hurry: () => { hurry = 1; },   // fast-forward to the next gate
    };
    if (done) { dwarfIn = true; }

    // For tests: L.dbg.seek(k) shows any moment of the scene; freeze stops it there.
    let frozen = false, flashHold = false;
    L.dbg = {
      seek(v, dwarf) {
        k = v; tau = Math.min(v, 60); EVENTS.forEach((e) => (e.fired = e.t <= v));
        if (dwarf) { dwarfIn = true; P.pos.set(...dwarf); P.target = null; }
      },
      freeze(b = true) { frozen = b; },
      strike(at) { strike(true); if (at != null) { strikeT = at; flashHold = true; } },   // at: hold the flash at that moment
      door(v) { doorOpen = v; },
      get k() { return k; },
      get audio() { return SFX.ac ? SFX.ac.state + " gain " + SFX.out.gain.value.toFixed(2) : "none"; },
      get coverage() { return cover; },
    };

    // ---------- every frame ----------
    let started = false, cover = 0;
    L.update = (t, dt) => {
      if (!started) { if (busy) return; started = true; sfxStart(); playTrack(INTRO_TRACK); }
      tau += dt;
      // The storm's sound follows the music switch and slider.
      const lvl = sfxLevel();
      if (SFX.ac && !entering && lvl !== SFX.lvl) { SFX.lvl = lvl; SFX.out.gain.setTargetAtTime(lvl, SFX.ac.currentTime, 0.6); }
      // Move the script along.
      if (!done && !frozen) {
        if (hold && !talking() && !peekOpen) hold = false;
        if (!hold) {
          const g = nextGate();
          let nk = k + dt * (hurry ? 6 : 1);
          if (nk >= g) { nk = g; hold = true; hurry = 0; }
          k = nk;
          EVENTS.forEach((e) => { if (!e.fired && e.t <= k) { e.fired = true; e.fn(); } });
        }
        P.speed = (DBG.fastWalk ? 9.6 : 2.0) * (hurry ? 3 : 1);
      }

      // Clouds race across; the moon comes and goes behind them.
      cover = 0;
      clouds.forEach((c) => {
        let x = c.x0 + c.v * tau; x = ((x + 40) % 80 + 80) % 80 - 40;
        c.m.position.x = x;
        const dx = (MOON.x - x) / (c.w * 0.45), dy = (MOON.y - c.m.position.y) / (c.h * 0.42);
        const d = Math.hypot(dx, dy);
        if (c.m.position.z < -22) cover = Math.max(cover, smooth((1.05 - d) / 0.4));
        // Edges nearest the moon catch its light.
        const near = Math.max(0, 1 - Math.hypot(MOON.x - x, MOON.y - c.m.position.y) / (c.w * 0.9));
        c.m.material.uniforms.uColor.value.setRGB(0.42 + near * 0.55, 0.45 + near * 0.55, 0.52 + near * 0.55);
      });
      const ml = 1 - cover * 0.8;

      // Lightning, now and then.
      if (tau > nextStrike && strikeT < 0) strike(Math.random() < 0.3);
      let fl = 0, dk = 1;
      if (strikeT >= 0) {
        if (!flashHold) strikeT += dt;
        fl = flashAt(strikeT) * (strikeBig ? 1 : 0.6); dk = darkAt(strikeT);
        bolt.visible = strikeT < 0.3 && fl > 0.3;
        if (strikeT > 2.5) strikeT = -1;
      }
      // Light follows the moon and the flashes.
      G.uAmb.value.copy(baseAmb).multiplyScalar((0.75 + 0.25 * ml) * dk).add(tmp.copy(flashCol).multiplyScalar(fl * 0.8));
      G.uDirCol.value.copy(baseDir).multiplyScalar(ml * dk).add(tmp.copy(flashCol).multiplyScalar(fl * 0.6));
      G.uFogCol.value.copy(baseFog).multiplyScalar(dk).add(tmp.copy(flashCol).multiplyScalar(fl * 0.25));
      skyM.uniforms.uColor.value.setScalar((0.8 + 0.2 * ml) * dk + fl * 1.3);
      halos.forEach((h) => (h.m.material.uniforms.uAlpha.value = h.a * (0.15 + 0.85 * ml) + fl * 0.05));
      moon.material.uniforms.uColor.value.setScalar(0.75 + 0.25 * ml);
      puddleM.uniforms.uEm.value = 0.08 + 0.18 * ml + fl * 0.5;
      rainM.color.setRGB(0.42 + fl * 0.5, 0.48 + fl * 0.5, 0.58 + fl * 0.4);
      rainM.opacity = 0.45 + fl * 0.4;

      // Rain.
      for (let i = 0; i < RN; i++) {
        const o = i * 6; let y = rpos[o + 1] - dt * 12, x = rpos[o] - dt * 2;
        if (y < 0) { y += RY; x = lerp(...RX, Math.random()); }
        rpos[o] = x; rpos[o + 1] = y; rpos[o + 3] = x + 0.07; rpos[o + 4] = y + 0.42;
      }
      rgeo.attributes.position.needsUpdate = true;
      splashes.forEach((s) => {
        s.t += dt * 6;
        if (s.t > 1) { s.t = 0; s.m.position.set(-5 + Math.random() * 10, 0.01, -4 + Math.random() * 7); }
        s.m.visible = s.t < 0.25; s.m.scale.set(1 + s.t * 4, 1, 1 + s.t * 4);
      });

      // Wind: gusts sway the trees, the moss and the sign.
      const gust = 0.6 + 0.4 * Math.sin(tau * 0.37) * Math.sin(tau * 0.91 + 1);
      trees.forEach((g) => { g.rotation.z = Math.sin(tau * 1.3 + g.userData.ph) * 0.018 * gust; g.rotation.x = Math.sin(tau * 1.1 + g.userData.ph * 2) * 0.01 * gust; });
      strands.forEach((g) => (g.rotation.x = Math.sin(tau * 2.1 + g.userData.ph) * 0.18 * gust));
      signG.rotation.x = Math.sin(tau * 1.7) * 0.16 * gust + 0.05;
      smoke.forEach((s) => {
        const q = (tau * 0.22 + s.ph) % 1;
        s.m.position.set(CX - 1.6 + q * 2.2 * gust + 0.1, 4.75 + q * 1.6, FZ - 2.4 + q * 0.3);
        s.m.scale.setScalar(0.5 + q * 1.4);
        s.m.material.uniforms.uAlpha.value = 0.35 * (1 - q) * (0.6 + 0.4 * ml);
      });

      // The trees part: each stand leans aside and steps out of the way, the boughs lift.
      const p = parting();
      curtain.forEach((g) => {
        const sd = g.userData.side;
        g.position.x = sd * 3.4 * p;
        g.rotation.z = -sd * (0.32 * Math.sin(p * Math.PI) + 0.1 * p) + Math.sin(tau * 1.2 + sd) * 0.015 * gust;
      });
      boughs.forEach((b) => {
        const { rz, side } = b.userData;
        b.rotation.z = rz + side * 1.3 * p + Math.sin(tau * 1.6 + rz * 9) * 0.05 * gust;
        b.position.y = b.userData.y + p * 1.5;
      });

      // Firelight flickers; the door opens on a warm room.
      const flick = 0.9 + 0.06 * Math.sin(t * 9.1) + 0.04 * Math.sin(t * 23.7);
      winM.uniforms.uColor.value.setRGB(flick, flick * 0.95, flick * 0.9);
      ocuM.uniforms.uColor.value.setRGB(flick, flick * 0.95, flick * 0.9);
      lamp.material.uniforms.uColor.value.setRGB(flick, flick * 0.9, flick * 0.7);
      G.uPtR.value[0] = (4.2 + doorOpen * 2.5) * flick;
      G.uPtR.value[1] = 3.2 * flick; G.uPtR.value[2] = 2.8 * flick;
      hinge.rotation.y = smooth(doorOpen) * 1.35;
      doorSpillM.uniforms.uAlpha.value = 0.01 + smooth(doorOpen) * 0.3;    };
    return L;
  };
}
