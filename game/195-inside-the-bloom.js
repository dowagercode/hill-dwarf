// 195-inside-the-bloom.js: the end of Chapter XVIII. With Orrin gone, the Eye opens all the way and
// the dwarf steps into it (190-mountaintop.js sends him here). This is the payoff: no puzzle, nothing
// to click but the story. A tunnel of petals, every colour there is, places from the road drifting by,
// and the dwarf tumbling through it with a tail of his own echoes.
//
// It plays in five steps, each started by a line of the narration (stage 1 to 5), then the light goes
// white and he wakes at the toadstool house (205-waking-at-home.js): napping on a blanket in the garden if
// Princess Nevira came along, in the armchair by the fire if not. Was it the Eye, or the Green King's
// pipe-weed? The pipe he wakes with brings him back here whenever the player likes.
//
// The picture is built from three things:
//   - a full-screen shader behind everything (a folding, kaleidoscope tunnel that cycles through the rainbow);
//   - rings of petals, memory pictures, little dwarves and the Eye, flying toward the camera;
//   - the canvas's own colours turned slowly round (CSS hue-rotate), from stage 3.
// Nothing flashes: every change is a slow fade. With "reduce motion" set, it all moves at a third of the speed.

ROOM_CHAPTER.bloomInside = 18;
ROOM_NAMES.bloomInside = "Inside the Phenomenon";

const BLOOM_LINES = () => [
  ["", "The dwarf steps into the light. It is warm, and it smells of every place he has ever been."],
  () => bloomStage(1),
  ["", "The mountain falls away beneath him. So do his boots. So does the idea of beneath."],
  ["Dwarf", "Oh. Oh, that is a lot of colours."],
  () => bloomStage(2),
  ["", "Petals unfold out of petals. In each one is a place from the road, and in each place, a smaller dwarf, looking back at him."],
  ["Dwarf", "Hello, me."],
  ["", "Hello, me, say all the smaller dwarves, a little late, like an echo that has to think about it."],
  () => bloomStage(3),
  ["", "The turnips wave. The beetles march in a ring with no beginning. The glass columns sing every note they know, all at once."],
  ["", "His beard is a river. His hands are older than the hills. Somewhere, very far away, his feet are doing something. He wishes them well."],
  () => bloomStage(4),
  ["", "And in the middle of it all, the Eye. It looks at him the way you look at an old friend who has finally come in out of the rain."],
  ["Dwarf", "It's all one thing. The road, the moss, the knight, the turnips. It always was. Somebody ought to write that down..."],
  () => bloomStage(5),
  ["", "The light folds over him like a quilt."],
  () => bloomStage(6)];

let bloomStage = () => {};   // set by the room, once it is built

// Stepping in, from the mountaintop or from the pipe at home: no title card, the song of Chapter XVIII.
function enterBloom(from) {
  playTrack(18);
  setTimeout(() => goLevelPlain("bloomInside", from), 0);
}
// Leaving in any other way (the debug menu): put the picture's colours back.
{
  const plainGoLevel = goLevel;
  goLevel = function (id, from) {
    if (L && L.id === "bloomInside") { canvas.style.filter = ""; }
    return plainGoLevel(id, from);
  };
}

LV.bloomInside = () => {
  const L = newLevel("bloomInside", "Inside the Phenomenon");
  const calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.33 : 1;
  L.walk = [-0.5, 0.5, -0.5, 0.5]; L.start = [0, 0]; L.entries = { mountaintop: [0, 0], mushHome: [0, 0], mushGarden: [0, 0] };
  L.light = { amb: 0xffffff, dir: [0, -1, 0], dirCol: 0x000000, pts: [] };
  L.fog = [0x000000, 300, 600]; L.bg = 0x000000;
  L.noMap = true;                                   // a cutscene: no map, no action key
  cam(L, [0, 0, 7], [0, 0, 0], 60, null, 200);
  const camera = L.cams[0].c;
  // The real dwarf stands hidden at the middle; the one on screen is a picture that can tumble.
  L.player = addChar(L, PLAYER, 0, 0, 1.3);
  L.player.show = () => false;

  // ---- the tunnel behind everything: one shader over the whole picture ----
  const U = { uT: { value: 0 }, uFold: { value: 5 }, uWarp: { value: 0 }, uRush: { value: 0 }, uWhite: { value: 0 },
    uBeat: { value: 0 }, uRoll: { value: 0 }, uDark: { value: 1 }, uEye: { value: 0 }, uC: { value: new THREE.Vector2() } };
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: U, depthTest: false, depthWrite: false,
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `uniform float uT, uFold, uWarp, uRush, uWhite, uBeat, uRoll, uDark, uEye; uniform vec2 uC; varying vec2 vUv;
      vec3 hsv(float h, float s, float v){ vec3 k = clamp(abs(fract(h + vec3(0.0, 2.0/3.0, 1.0/3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); return v * mix(vec3(1.0), k, s); }
      void main(){
        vec2 q = (floor(vUv * vec2(200.0, 150.0)) + 0.5) / vec2(200.0, 150.0);         // chunky pixels
        vec2 p = (q - 0.5) * vec2(2.6667, 2.0) - uC;                                     // the tunnel's middle is where the dwarf is
        float cr = cos(uRoll), sr = sin(uRoll); p = vec2(p.x * cr - p.y * sr, p.x * sr + p.y * cr);
        p += vec2(sin(p.y * 3.0 + uT * 0.9), cos(p.x * 3.0 - uT * 0.7)) * 0.07 * uWarp;   // the whole picture breathes
        float r = length(p), a = atan(p.y, p.x);
        float seg = 6.2831853 / uFold; float af = abs(mod(a + uT * 0.07, seg) - seg * 0.5);   // the kaleidoscope fold
        float z = 0.7 / (r + 0.1) + uT * (0.35 + uRush);                                  // depth down the tunnel
        float petal = sin(af * uFold * 2.0 + sin(z * 1.7) * (1.0 + uWarp * 2.0));
        float rings = sin(z * 5.0 + petal * 1.6);
        float pl = sin(p.x * 4.0 + uT * 0.8) + sin(p.y * 5.0 - uT) + sin((p.x + p.y) * 3.0 + uT * 0.6) + sin(r * 8.0 - uT * 1.7);
        float hue = fract(z * 0.11 + af * 0.25 + pl * 0.05 * uWarp + uT * 0.04);
        float val = 0.3 + 0.7 * (rings * 0.5 + 0.5);
        val *= 0.75 + 0.25 * sin(petal * 3.0 + uT);
        vec3 col = hsv(hue, 0.9 - 0.25 * uBeat, val);
        col = mix(vec3(0.05, 0.0, 0.08) + col * 0.25, col, uDark);                         // dim at the very start
        col *= smoothstep(0.0, 0.25, r) * 0.85 + 0.15;                                     // the far end is darker...
        col += vec3(1.0, 0.82, 0.5) * smoothstep(0.5, 0.0, r) * (0.35 + 0.25 * uBeat + uEye);   // ...and lit from within
        col = floor(col * 9.0 + 0.5) / 9.0;                                                // a few shades only
        gl_FragColor = vec4(mix(col, vec3(1.0, 0.98, 0.92), uWhite), 1.0);
      }`,
  }));
  sky.frustumCulled = false; sky.renderOrder = -10; L.scene.add(sky);

  // ---- rings of petals, flying up the tunnel ----
  const glow = (color, alpha, map) => mat({ color, em: 1, alpha, fog: 0, side: THREE.DoubleSide, map });
  const petalG = new THREE.CircleGeometry(0.5, 6).scale(0.42, 1, 1).translate(0, 1, 0);
  const NEAR = 9, FAR = -75;
  const rings = Array.from({ length: 12 }, (_, i) => {
    const g = new THREE.Group(), m = glow(0xffffff, 0.5), n = 7 + (i % 4) * 2;
    for (let k = 0; k < n; k++) { const p = new THREE.Mesh(petalG, m); p.rotation.z = (k / n) * Math.PI * 2; g.add(p); }
    g.position.z = FAR + (i / 12) * (NEAR - FAR); L.scene.add(g);
    return { g, m, r: 2.3 + (i % 3) * 0.7, spin: (i % 2 ? -1 : 1) * (0.25 + (i % 5) * 0.07), hue: i * 0.085 };
  });

  // ---- places from the road, each in its own petal ----
  const ICONS = ["🍺", "🔔", "🌺", "🧊", "⚗️", "🥕", "🪲", "🪞", "🌧️", "🔥", "🌫️", "🦝", "⛲", "👻", "🥧", "👑", "⛰️", "👁️"];
  const iconTex = (s) => C(32, 32, (c) => { c.font = "24px serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(s, 16, 18); }, false);
  const memories = ICONS.map((s, i) => {
    const g = new THREE.Group(); L.scene.add(g);
    const back = new THREE.Mesh(new THREE.CircleGeometry(0.62, 6).scale(0.8, 1.15, 1), glow(0xffc070, 0.5)); g.add(back);
    const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.8), glow(0xffffff, 1, iconTex(s))); pic.position.z = 0.02; g.add(pic);
    return { g, back, i };
  });

  // ---- the dwarf, and the echoes he trails behind him ----
  const S_D = SPR[PLAYER], DW = 1.5 * S_D.w / S_D.h;
  const dwarfG = new THREE.PlaneGeometry(DW, 1.5);
  const echoes = Array.from({ length: 7 }, (_, i) => {
    const m = new THREE.Mesh(dwarfG, i ? glow(0xffffff, 0.5, S_D.tex) : mat({ map: S_D.tex, em: 1, fog: 0, side: THREE.DoubleSide }));
    m.renderOrder = 20 - i; L.scene.add(m); return m;
  });
  // The smaller dwarves, looking back at him from a ring of petals.
  const littles = Array.from({ length: 9 }, (_, i) => {
    const g = new THREE.Group(); L.scene.add(g);
    g.add(new THREE.Mesh(new THREE.CircleGeometry(0.55, 6).scale(0.8, 1.15, 1), glow(0xffe0a0, 0.45)));
    const d = new THREE.Mesh(new THREE.PlaneGeometry(0.75 * S_D.w / S_D.h, 0.75), glow(0xffffff, 1, S_D.tex)); d.position.z = 0.02; g.add(d);
    return { g, back: g.children[0], i };
  });

  // ---- stage 3: turnips, beetles, glass columns ----
  if (!SPR.tripTurnip) pixelSprite("tripTurnip", [
    "...g.g...",
    "..ggggg..",
    "...ggg...",
    ".wwpppww.",
    "wwpppppww",
    "wwwkwkwww",
    ".wwwwwww.",
    "..wwwww..",
    ".b.....b.",
    "bb.....bb",
  ], { g: "#4a9a3a", p: "#b05a9a", w: "#f0e8d8", k: "#2a1c12", b: "#6a4a2a" });
  const turnips = Array.from({ length: 6 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.9), glow(0xffffff, 1, SPR.tripTurnip.tex)); L.scene.add(m); return m; });
  const beetleTex = iconTex("🪲");
  const beetles = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), glow(0xffffff, 1, beetleTex)); L.scene.add(m); return m; });
  const columns = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.35, 5, 0.35), glow(0xa0e8ff, 0.4)); L.scene.add(m); return m; });

  // ---- stage 4: the Eye, at the far end, coming closer ----
  const eyeTex = C(64, 40, (x) => {
    x.fillStyle = "#3a0e08"; x.beginPath(); x.ellipse(32, 20, 31, 19, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#f0dca0"; x.beginPath(); x.ellipse(32, 20, 28, 15, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#c88a28"; x.beginPath(); x.arc(32, 20, 12, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#e8b040"; x.beginPath(); x.arc(30, 18, 8, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#3a4a5a"; x.beginPath(); x.ellipse(32, 20, 4, 9, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#ffffff"; x.fillRect(28, 13, 3, 3);
  }, false);
  const eye = new THREE.Group(); L.scene.add(eye);
  const eyeRays = [0, 1].map((k) => {
    const g = new THREE.Group(), m = glow(k ? 0xffc048 : 0xe0501e, 0.7);
    for (let j = 0; j < 12; j++) { const p = new THREE.Mesh(petalG, m); p.rotation.z = (j / 12) * Math.PI * 2; g.add(p); }
    g.scale.setScalar(k ? 1.5 : 2.1); g.position.z = -0.05 - k * 0.02; eye.add(g); return g;
  });
  const eyeBall = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), glow(0xffffff, 1, eyeTex)); eye.add(eyeBall);

  // ---- how far along it is ----
  // stage: the step the story has reached. k[n] eases from 0 to 1 once stage n has begun.
  let stage = 0, lastT = -9, t0 = 0, whiteT = 0, pulse = 0, leaving = false, fresh = false;
  const k = [0, 0, 0, 0, 0, 0, 0];
  bloomStage = (n) => {
    stage = n;
    if (n === 3) [523, 659, 784, 988, 1175].forEach((hz, i) => setTimeout(() => { try { if (S.room === "bloomInside" && stage >= 3) ringGlass(hz); } catch {} }, i * 260));
    if (n === 6) { busy = true; whiteT = 0; }
  };
  const begin = (t) => { stage = 0; k.fill(0); t0 = t; whiteT = 0; pulse = 0; leaving = false; canvas.style.filter = ""; say(BLOOM_LINES()); };
  const wakeUp = () => {
    if (leaving) return; leaving = true;
    const f = S.flags;
    f.tripped = (f.tripped || 0) + 1; f.dozing = true; f.homeOwned = true; f.roadsOpen = true;
    f.wakeIn = wakeRoom(); save();   // the garden if the princess came along, the armchair if not (205-waking-at-home.js)
    canvas.style.filter = "";
    fade.style.background = "#fffaf0";                      // out through white, like opening his eyes
    setTimeout(() => { fade.style.background = ""; }, 1600);
    playTrack(typeof HOME_SONG !== "undefined" ? HOME_SONG : 16);
    busy = false; goLevel(f.wakeIn, "bloomInside");
  };
  L.onBeat = () => { pulse = 1; };

  const col = new THREE.Color(), centre = new THREE.Vector3();
  L.update = (now, dt) => {
    if (now - lastT > 0.6) fresh = true;                              // just stepped in (or stepped in again)
    lastT = now;
    if (fresh && !talking() && !busy) { fresh = false; begin(now); }
    const t = (now - t0) * calm, e = SONG.energy || 0;
    for (let n = 1; n <= 6; n++) k[n] += ((stage >= n ? 1 : 0) - k[n]) * Math.min(1, dt * 0.7);
    pulse = Math.max(0, pulse - dt * 2);
    if (stage >= 6) { whiteT += dt; if (whiteT > 3.2) wakeUp(); }
    const white = stage >= 6 ? Math.min(1, whiteT / 2.6) : 0;

    // the tunnel
    U.uT.value = t; U.uDark.value = 0.25 + 0.75 * k[1];
    U.uFold.value = 5 + Math.round(k[2] * 3) + Math.round(k[4] * 4);
    U.uWarp.value = k[2] * 0.5 + k[3] * 0.5 + e * 0.3;
    U.uRush.value = k[1] * 0.25 + k[3] * 0.3 + k[5] * 1.2;
    U.uBeat.value = pulse * 0.6; U.uWhite.value = white; U.uEye.value = k[4] * 0.5 + k[5];
    const roll = Math.sin(t * 0.23) * 0.5 * k[2] + t * 0.05 * k[3];
    U.uRoll.value = roll;
    camera.up.set(Math.sin(roll * 0.5), Math.cos(roll * 0.5), 0);
    camera.position.set(Math.sin(t * 0.31) * 0.5 * k[1], Math.cos(t * 0.27) * 0.35 * k[1], 7);
    camera.lookAt(0, -1.0, 0);                                         // the dwarf floats above the dialogue box
    camera.updateMatrixWorld(); centre.set(0, 0, -4).project(camera); U.uC.value.set(centre.x * 1.3333, centre.y);
    camera.fov = 60 + Math.sin(t * 0.6) * 7 * k[2] + pulse * 2 + k[5] * 18; camera.updateProjectionMatrix();
    canvas.style.filter = k[3] > 0.02 && !leaving ? `hue-rotate(${((t * 28 * k[3]) % 360).toFixed(0)}deg) saturate(${(1 + 0.5 * k[3]).toFixed(2)})` : "";

    // rings of petals
    const speed = (4 + k[1] * 5 + k[3] * 5 + k[5] * 22) * calm;
    rings.forEach((r, i) => {
      r.g.position.z += dt * speed; if (r.g.position.z > NEAR) r.g.position.z -= NEAR - FAR;
      const z = r.g.position.z, near = 1 - Math.min(1, Math.max(0, (z - 3) / (NEAR - 3)));
      r.g.rotation.z = t * r.spin + i; r.g.scale.setScalar(r.r * (1 + e * 0.25 + pulse * 0.06));
      r.m.uniforms.uColor.value.copy(col.setHSL((r.hue + t * 0.07 + z * 0.01 + 10) % 1, 1, 0.58));
      r.m.uniforms.uAlpha.value = Math.min(1, (z - FAR) / 25) * near * (0.12 + 0.5 * k[1]) * (1 - white);
    });

    // the dwarf and his echoes: each echo is the dwarf a moment ago, bigger and fainter
    echoes.forEach((m, i) => {
      const lt = t - i * 0.16;
      m.position.set(Math.sin(lt * 0.5) * 0.9 * k[1], Math.sin(lt * 0.73) * 0.55 * k[1] - 0.1, -i * 0.25);
      m.rotation.z = Math.sin(lt * 0.4) * 0.5 * k[1] + lt * 0.35 * k[3];
      const s = (1 + i * 0.22 * k[1]) * (1 - 0.55 * k[4]) * (1 - white * 0.9);
      m.scale.set(s * (Math.sin(lt * 0.21) > 0 ? 1 : -1), s, 1);
      m.visible = i === 0 || k[1] > 0.02;
      if (i) { m.material.uniforms.uColor.value.copy(col.setHSL((i * 0.14 + t * 0.2) % 1, 1, 0.62)); m.material.uniforms.uAlpha.value = (0.55 - i * 0.07) * k[1] * (1 - white); }
    });

    // places from the road, spiralling by; and the smaller dwarves
    memories.forEach(({ g, back, i }) => {
      const z = ((i * 4.3 + t * (2.2 + k[3] * 2)) % 44) - 36, a = i * 2.4 + t * 0.25, r = 2.6 + Math.sin(i * 1.7 + t * 0.3) * 0.7;
      g.visible = k[2] > 0.02;
      g.position.set(Math.cos(a) * r, Math.sin(a) * r, z); g.rotation.z = Math.sin(t * 0.8 + i) * 0.3;
      g.scale.setScalar(k[2] * (1 + pulse * 0.08));
      back.material.uniforms.uColor.value.copy(col.setHSL((i * 0.06 + t * 0.05) % 1, 0.9, 0.65));
    });
    littles.forEach(({ g, back, i }) => {
      const a = (i / littles.length) * Math.PI * 2 + t * 0.22, r = 2.5 + Math.sin(t * 0.5 + i) * 0.25;
      g.visible = k[2] > 0.02 && k[5] < 0.9;
      g.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.8, -1.2); g.rotation.z = Math.sin(t * 0.45 - 0.6 + i * 0.3) * 0.4;
      g.scale.setScalar(k[2] * (1 - 0.55 * k[4]));
      back.material.uniforms.uColor.value.copy(col.setHSL((0.1 + i * 0.11 + t * 0.09) % 1, 1, 0.7));
    });

    // turnips wave, beetles march in a ring, the columns sing
    const s3 = k[3] * (1 - k[5]);
    turnips.forEach((m, i) => {
      const side = i % 2 ? 1 : -1;
      m.visible = s3 > 0.02; m.position.set(side * (3.3 + (i >> 1) * 0.5), -1.6 + (i >> 1) * 1.5 + Math.sin(t * 1.2 + i) * 0.2, 0.5 - i * 0.3);
      m.rotation.z = Math.sin(t * 2.2 + i * 1.3) * 0.35; m.scale.setScalar(s3 * (1 + (i % 3) * 0.25));
    });
    beetles.forEach((m, i) => {
      const a = (i / beetles.length) * Math.PI * 2 - t * 0.6;
      m.visible = s3 > 0.02; m.position.set(Math.cos(a) * 1.5, Math.sin(a) * 1.5 - 0.1, 0.6); m.rotation.z = a - Math.PI; m.scale.setScalar(s3);
    });
    columns.forEach((m, i) => {
      const a = (i / columns.length) * Math.PI * 2 + t * 0.1;
      m.visible = s3 > 0.02; m.position.set(Math.cos(a) * 4.6, Math.sin(a) * 1.2, -6 + Math.sin(a) * 2);
      m.scale.set(1, s3 * (0.7 + 0.3 * Math.sin(t * 1.5 + i * 0.9) + pulse * 0.15), 1);
      m.material.uniforms.uColor.value.copy(col.setHSL((0.5 + i * 0.05 + t * 0.03) % 1, 0.7, 0.75));
    });

    // the Eye comes up the tunnel, and at the end there is nothing else
    eye.visible = k[4] > 0.02;
    eye.position.set(0, 0, -30 + k[4] * 22 + k[5] * 9);
    eye.scale.setScalar((0.5 + 1.5 * k[4] + k[5] * 2.2) * (1 + pulse * 0.04));
    eyeRays.forEach((g, i) => { g.rotation.z = t * (i ? -0.3 : 0.2); });
    eyeBall.scale.y = 1 - 0.85 * Math.max(0, Math.sin(t * 0.37 - 1.2)) ** 24;      // a slow blink, now and then
  };
  return L;
};

sceneGoal("bloomInside", () => "Nothing to do here but look.");
checkpoint("Ch XVIII: into the phenomenon", "bloomInside", {}, ["mallet", "husk"]);
