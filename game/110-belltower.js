// 110-belltower.js: Chapter X, Balefire from the Belltower.
// The old warning beacon sits at the top of the castle's round tower. The company climbs the spiral
// stair up the inside wall, then lights the fire in the last half minute of the song, and the beacon
// is answered from the hills.
//
//   1. The climb. The dwarf walks along a helix (one number, s = metres along the stair). Up/right or
//      k/l climb, down/left or h/j go back, or click a step further up. A camera follows him round.
//      Nevira, Sir Wendeline and Orrin follow behind.
//   2. Three broken places in the stair. Walk to the edge and jump (Space, the button, or click the gap).
//      The last stone before each gap is loose: it shakes at times. Jump while it shakes and it
//      crumbles and drops you back a little (nobody dies). Once across, the dwarf walks on a few
//      steps to make room, and the company leap after him one at a time.
//   3. Four beetle soldiers come down the stair. Duck into a niche in the wall until one has gone by
//      (the company crowd into the niche and the dwarf stands in front of them),
//      or have Nevira stab it with her hairpin dagger (click her, or the button) when it's close.
//   4. The song (Ch X is only 1:17): while climbing, the song loops 0:14 to 0:47. On reaching the top it
//      jumps to 0:47, so the last 30 seconds play for the fire puzzle.
//   5. The fire. The pitch is wet because rain blows in through an open louvre: Wendeline props her shield
//      over it, Nevira lends her hairpin (steel to strike the flint on), and Orrin helps the fire along
//      ("Allow me", and it flares green for a moment).
//   6. Cutscene outside: the castle tower on its hill in the rain, the balefire bursting up, then
//      five answering fires on the hills, one by one. The music stops. The door to the moors opens.
// Coming back: the stair is quiet, planks across the gaps, the balefire burns low. Ring the great bell,
// or count the fires.

Object.assign(ITEMS, { hairpin: ["📌", "Hairpin dagger"] });

// ---- the song ----
// TODO: a proper seamless loop of the climbing stretch will replace this plain seek. Until then, the song
// is just sent back to LOOP_FROM when it reaches LOOP_TO (both are moved onto the nearest bar line).
const BELLTOWER_LOOP_FROM = 14;      // seconds: where the climbing loop starts (section 2 begins here)
const BELLTOWER_LOOP_TO = 47;        // seconds: where it jumps back to LOOP_FROM
const BELLTOWER_TOP_SEEK = 47;       // seconds: on reaching the top the song jumps here (1:17 minus 30 s)
const BELLTOWER_END_LOOP = 75;       // at the top, if the song gets here before the fire is lit, it goes back to TOP_SEEK

// Which way the dwarf came in: goLevel is wrapped (like solvedRoom does) and the room reads this.
const TOWER_IN = { from: null, fresh: false };
{
  const plainGo = goLevel;
  goLevel = function (id, from) {
    if (id === "belltower") { TOWER_IN.from = from || null; TOWER_IN.fresh = true; }
    else if (towerUI.el) towerUI.el.hidden = true;
    return plainGo(id, from);
  };
}

// The on-screen buttons (Jump, Nevira, Duck) and the small hint line under the picture.
function towerUI() {
  if (towerUI.el) return towerUI.el;
  const el = document.createElement("div");
  el.style.cssText = "position:absolute;left:0;right:0;bottom:calc(var(--u)*4);display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*2);z-index:12;pointer-events:none";
  const btn = "pointer-events:auto;cursor:pointer;font:calc(var(--u)*5) var(--pxf);color:#fce890;background:rgba(12,8,18,.88);border:calc(var(--u)*.6) solid #9a6a1c;padding:calc(var(--u)*2) calc(var(--u)*4);text-shadow:calc(var(--u)*.5) calc(var(--u)*.5) 0 #000";
  el.innerHTML = `<div class="tToast" style="font:calc(var(--u)*4.6)/1.3 var(--pxf);color:#fff;text-shadow:calc(var(--u)) calc(var(--u)) 0 #000;text-align:center;max-width:90%"></div>
    <div style="display:flex;gap:calc(var(--u)*3)">
      <button class="tJump" style="${btn}" hidden></button><button class="tStab" style="${btn}" hidden></button><button class="tDuck" style="${btn}" hidden></button>
    </div>`;
  el.hidden = true;
  stage.insertBefore(el, $("box"));
  el.querySelectorAll("button").forEach((b) => { b.onpointerdown = (e) => e.stopPropagation(); b.onclick = (e) => { e.stopPropagation(); b.blur(); towerUI.on && towerUI.on(b.className); }; });
  towerUI.el = el;
  return el;
}

// A soft wind in the silence, and the great bell: small Web Audio sounds with no files.
const TOWER_AUDIO = { ctx: null, wind: null };
function towerCtx() {
  try {
    if (!TOWER_AUDIO.ctx) TOWER_AUDIO.ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (TOWER_AUDIO.ctx.state === "suspended") TOWER_AUDIO.ctx.resume();
    return TOWER_AUDIO.ctx;
  } catch (e) { return null; }
}
function towerWind(on) {
  if (!on && !TOWER_AUDIO.wind) return;
  const c = towerCtx(); if (!c) return;
  try {
    if (!TOWER_AUDIO.wind) {
      const len = c.sampleRate * 2, buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      let last = 0;
      for (let i = 0; i < len; i++) { last = (last + (Math.random() * 2 - 1) * 0.06) * 0.985; d[i] = last * 6; }
      const src = c.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = c.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 380;
      const g = c.createGain(); g.gain.value = 0;
      src.connect(lp); lp.connect(g); g.connect(c.destination); src.start();
      TOWER_AUDIO.wind = g;
    }
    TOWER_AUDIO.wind.gain.cancelScheduledValues(c.currentTime);
    TOWER_AUDIO.wind.gain.linearRampToValueAtTime(on ? 0.05 * (LEVELS.music / 50) : 0, c.currentTime + 2);
  } catch (e) {}
}
function towerBell(strength = 0.16) {
  const c = towerCtx(); if (!c) return;
  try {
    [[110, 1], [220, 0.7], [263, 0.5], [330, 0.35], [467, 0.25], [660, 0.12]].forEach(([hz, v]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = "sine"; o.frequency.value = hz;
      g.gain.setValueAtTime(0, c.currentTime);
      g.gain.linearRampToValueAtTime(v * strength, c.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0005, c.currentTime + 5.5);
      o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + 5.6);
    });
  } catch (e) {}
}

ROOM_CHAPTER.belltower = 10;
ROOM_NAMES.belltower = "The Belltower";

LV.belltower = () => {
  const L = newLevel("belltower", "The Belltower");
  const f = S.flags;
  const V2 = (x, z) => new THREE.Vector2(x, z);
  castleBeetleSprite(); neviraSprites();

  // ---- the shape of the tower ----
  const RT = 3.7, R_IN = 1.95, R_OUT = 3.66, RW = (R_IN + R_OUT) / 2;   // wall, stair edges, middle of the stair
  const R_DWARF = 2.9, R_ALCOVE = 3.42, R_BEETLE = 2.3;
  const R_GUARD = 3.2, R_HIDE = 3.54;   // in a niche: the dwarf stands in front, the company huddle behind him against the wall
  const RISE = 3.4, SLOPE = RISE / (2 * Math.PI * RW), S_TOP = 76, Y_TOP = S_TOP * SLOPE;
  const TH0 = Math.PI - S_TOP / RW;                    // the top of the stair ends at the left (-x)
  const ang = (s) => TH0 + s / RW, yAt = (s) => s * SLOPE;
  const at = (s, r) => [Math.cos(ang(s)) * r, Math.sin(ang(s)) * r];
  const DS = 0.5;
  const GAPS = [21, 40, 56].map((c, i) => ({ c, lo: c - 0.75, hi: c + 0.75, crossed: false, period: 2.0, stable: [0.78, 0.62, 0.6][i], phase: i * 0.7, lipDrop: 0, i }));
  const ALCOVES = [9, 27, 46, 64].map((s) => ({ s }));
  const BEETLE_AT = [{ trig: 0, from: 16 }, { trig: 30, from: 41 }, { trig: 43, from: 54 }, { trig: 60, from: 71 }];
  const hereNow = () => { const p = L.player.pos; return [p.x, p.y]; };   // a click on the stair "walks" to where he already is

  // ---- walls, floor, roof ----
  const WALLH = Y_TOP + 4.4;
  const wallG = new THREE.CylinderGeometry(RT, RT, WALLH, 24, 1, true); wallG.translate(0, WALLH / 2, 0);
  put(L, wallG, mat({ map: T.stone, color: 0x7a8088, rep: [12, WALLH / 1.5], side: THREE.BackSide }));
  const diskG = (r, n = 24) => { const g = new THREE.CircleGeometry(r, n); g.rotateX(-Math.PI / 2); return g; };
  put(L, diskG(RT), mat({ map: T.stone, color: 0x585860, rep: [3, 3] }), 0, 0.0, 0);
  put(L, diskG(RT), mat({ color: 0x07080a }), 0, WALLH, 0).rotation.x = Math.PI;
  // The belfry floor (shown once they are up there), with the hatch they came through.
  const platform = group(L, 0, 0, 0);
  put(L, new THREE.CylinderGeometry(RT - 0.02, RT - 0.02, 0.5, 24), mat({ map: T.wood, color: 0x8a7a68, rep: [6, 2] }), 0, Y_TOP - 0.25, 0, 0, null, platform);
  const hatchA = ang(S_TOP);
  put(L, floorG(1.0, 1.1, 1, 1), mat({ color: 0x030303 }), Math.cos(hatchA) * RW, Y_TOP + 0.01, Math.sin(hatchA) * RW, -hatchA - Math.PI / 2, null, platform);
  platform.visible = false;

  // Something on the inside of the wall: x, z from the angle a and radius r, turned to face the middle.
  const onCyl = (a, r) => [Math.cos(a) * r, Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a))];


  // A flame: a few pointed cones (core) and a soft larger one (halo). Returns { core, halo } groups to scale and flicker.
  const flameAt = (x, y, z, w, h, coreMat, haloMat, parent) => {
    const core = group(L, x, y, z), halo = group(L, x, y, z);
    if (parent) { parent.add(core); parent.add(halo); }
    const cone = (r, hh, ox, oz, tilt, g, m) => { const c = put(L, new THREE.ConeGeometry(r, hh, 6), m, ox, hh / 2, oz, 0, null, g); c.rotation.z = tilt; return c; };
    cone(0.5 * w, h, 0, 0, 0, core, coreMat);
    cone(0.34 * w, 0.62 * h, 0.32 * w, 0.05 * w, -0.25, core, coreMat);
    cone(0.34 * w, 0.7 * h, -0.3 * w, -0.1 * w, 0.25, core, coreMat);
    cone(0.3 * w, 0.55 * h, 0.05 * w, 0.32 * w, 0, core, coreMat);
    cone(0.95 * w, 1.15 * h, 0, 0, 0, halo, haloMat);
    return { core, halo };
  };

  // ---- the stair ----
  const stepMat = mat({ map: T.stone, color: 0xa4a4ac });
  const curbMat = mat({ map: T.stone, color: 0x70727a });
  const stepHot = (s) => ({ name: "", run: () => goTo(s), get stand() { return hereNow(); } });
  const stepRy = (s) => -ang(s) - Math.PI / 2;
  for (let i = 0; i * DS <= S_TOP + 0.01; i++) {
    const s = i * DS;
    if (GAPS.some((g) => s > g.lo - 0.55 && s < g.hi + 0.28)) continue;
    const [x, z] = at(s, RW);
    put(L, boxG(DS * 1.14, 0.55, R_OUT - R_IN), stepMat, x, yAt(s) - 0.55, z, stepRy(s), stepHot(s));
    const [cx, cz] = at(s, R_IN + 0.06);
    put(L, boxG(DS * 1.14, 0.2, 0.12), curbMat, cx, yAt(s), cz, stepRy(s));
  }
  // The loose slab before each gap, and a clickable (invisible) block over the gap itself.
  const lipColor = new THREE.Color(0xa4a4ac), lipWarn = new THREE.Color(0xc07a5a);
  GAPS.forEach((g) => {
    const s = g.lo - 0.3, [x, z] = at(s, RW);
    g.lipMat = mat({ map: T.stone, color: 0xa4a4ac });
    g.lip = group(L, x, yAt(s), z, stepRy(s));
    put(L, boxG(0.62, 0.55, R_OUT - R_IN), g.lipMat, 0, -0.55, 0, 0, stepHot(s), g.lip);
    g.home = g.lip.position.clone();
    const [gx, gz] = at(g.c, RW);
    const hole = put(L, boxG(1.5, 1.0, R_OUT - R_IN), mat({ color: 0x000000 }), gx, yAt(g.c) - 0.8, gz, stepRy(g.c),
      { name: "Gap in the stair", run: () => goTo(g.lo - 0.35, () => jump()), get stand() { return hereNow(); } });
    hole.visible = false;
    // Planks across the gap, laid for the second visit.
    g.plank = put(L, boxG(DS * 3.2, 0.14, R_OUT - R_IN - 0.5), mat({ map: T.wood, color: 0x6a5238 }), gx, yAt(g.c) - 0.15, gz, stepRy(g.c));
    g.plank.visible = false;
  });

  // ---- slit windows, torches and niches along the wall ----
  const slitTex = C(16, 32, (x, w, h) => {
    arch(x, w, h, "#0a1424", "#34343a");
    [[5, 21], [9, 23], [6, 26], [10, 28], [4, 29]].forEach(([a, b]) => { x.fillStyle = "#ff9a40"; x.fillRect(a, b, 1, 1); });
    x.fillStyle = "#4a5a78"; for (let k = 0; k < 6; k++) x.fillRect(3 + k * 2, 8 + ((k * 5) % 11), 1, 3);
  }, false);
  const SLIT_LINES = [[["", "Far below, through the slit, the forest is full of orange sparks. Torches. Hundreds of them."]],
    [["", "Rain slants across the slit. Somewhere down there, an orc is shouting at it."]],
    [["Dwarf", "They're not even trying to be quiet. They think they've already won."]]];
  for (let s = 6, k = 0; s < S_TOP - 3; s += 7.3, k++) {
    const [x, z, ry] = onCyl(ang(s + 2.2), RT - 0.03);
    const g = group(L, x, yAt(s + 2.2) + 0.7, z, ry, { name: "Slit window", say: SLIT_LINES[k % 3], get stand() { return hereNow(); } });
    put(L, planeG(0.55, 1.4), mat({ map: slitTex, em: 0.55, fog: 0.5 }), 0, 0, 0.02, 0, null, g);
  }
  const torches = [];
  for (let s = 3; s < S_TOP; s += 6) {
    const [x, z, ry] = onCyl(ang(s), RT - 0.12);
    const g = group(L, x, yAt(s) + 1.45, z, ry);
    put(L, boxG(0.06, 0.45, 0.06), mat({ color: 0x2a2018 }), 0, -0.3, 0, 0, null, g);
    torches.push(put(L, new THREE.ConeGeometry(0.1, 0.32, 5), mat({ color: 0xffa040, em: 1 }), 0, 0.12, 0.04, 0, null, g));
  }
  // The niches: a stone arch in the wall, warm inside. Click one (or press Space beside it) to duck in.
  const nicheTex = doorTex("#3a3a42", "#2a1a10", (x, w, h) => { x.fillStyle = "#c06a28"; x.fillRect(4, h - 16, w - 8, 14); x.fillStyle = "#ffa040"; x.fillRect(11, h - 12, 10, 8); });
  ALCOVES.forEach((a) => {
    const [x, z, ry] = onCyl(ang(a.s), RT - 0.03);
    a.g = group(L, x, yAt(a.s) - 0.05, z, ry, { name: "Niche", run: () => goTo(a.s, () => duck(a)), get stand() { return hereNow(); } });
    put(L, planeG(1.15, 1.9), mat({ map: nicheTex, em: 0.35 }), 0, 0, 0.03, 0, null, a.g);
  });

  // ---- the belfry at the top: roof beams, the great bell, three louvres, the brazier ----
  const beamMat = mat({ map: T.wood, color: 0x4a3a2a });
  [0, Math.PI / 3, 2 * Math.PI / 3].forEach((a) => put(L, boxG(7.3, 0.28, 0.3), beamMat, 0, Y_TOP + 3.9, 0, a));
  put(L, boxG(6.2, 0.26, 0.3), beamMat, 0, Y_TOP + 3.55, -1.5);
  const bell = group(L, -1.5, Y_TOP, -1.5, 0, {
    name: "The great bell", stand: [-1.5, -0.35],
    say: () => f.beaconLit ? bellBonus() : [["", "The dwarf taps the bell with a knuckle. It hums for a long, long time."], ["Dwarf", "Not now. Not with the orcs listening."]],
  });
  put(L, new THREE.CylinderGeometry(0.34, 0.78, 1.15, 8, 1, true), mat({ color: 0x9a7424, side: THREE.DoubleSide }), 0, 1.45, 0, 0, null, bell);
  put(L, new THREE.CylinderGeometry(0.34, 0.34, 0.06, 8), mat({ color: 0x8a6a1c }), 0, 2.6, 0, 0, null, bell);
  put(L, boxG(0.1, 0.9, 0.1), mat({ color: 0x2a2a2a }), 0, 0.9, 0, 0, null, bell);
  put(L, boxG(0.1, 1.0, 0.1), beamMat, 0, 2.6, 0, 0, null, bell);
  solidCircle(L, -1.5, -1.5, 0.5, () => mode === "top");
  // Louvres: slatted arched openings. The right-hand one is stuck open and the rain blows in.
  const louvreTex = C(16, 32, (x, w, h) => {
    arch(x, w, h, "#0c1626", "#34343a");
    x.fillStyle = "#3a4a66"; for (let k = 0; k < 8; k++) x.fillRect(3 + ((k * 7) % 9), 6 + k * 3, 1, 2);
  }, false);
  const slatMat = mat({ map: T.wood, color: 0x5a4a3a });
  const shieldTex = C(16, 20, (c) => {
    c.fillStyle = "#4a5a6a"; c.fillRect(0, 0, 16, 20); c.fillStyle = "#a82a2a"; c.fillRect(7, 1, 2, 18); c.fillRect(1, 8, 14, 2);
    c.fillStyle = "#8a8a92"; c.fillRect(0, 0, 16, 1); c.fillRect(0, 19, 16, 1); c.fillRect(0, 0, 1, 20); c.fillRect(15, 0, 1, 20);
  }, false);
  let shield = null;
  [-0.5 * Math.PI, -0.72 * Math.PI, -0.30 * Math.PI].forEach((a, i) => {
    const [x, z, ry] = onCyl(a, RT - 0.03);
    const g = group(L, x, Y_TOP + 0.5, z, ry, i === 2 ? { name: "Open louvre", stand: [1.7, -1.8], say: () => louvreLines(), use: { hairpin: () => [["Dwarf", "A hairpin won't hold a shutter."]] } } : null);
    put(L, planeG(1.3, 2.5), mat({ map: louvreTex, em: 0.5, fog: 0.4 }), 0, 0, 0.02, 0, null, g);
    if (i < 2) for (let k = 0; k < 6; k++) put(L, boxG(1.1, 0.07, 0.12), slatMat, 0, 0.3 + k * 0.33, 0.1, 0, null, g);
    else {   // the shutter hanging open, and (once propped) Wendeline's shield over the opening
      put(L, boxG(0.12, 2.2, 0.6), slatMat, 0.75, 0.1, 0.35, 0.5, null, g);
      shield = put(L, planeG(1.1, 1.5), mat({ map: shieldTex }), 0, 0.35, 0.12, 0, null, g);
      shield.visible = !!f.shutterShut;
    }
  });
  // Rain driving in through the open louvre, until it is shut.
  const RN = 90, rpos = new Float32Array(RN * 6);
  const resetDrop = (i) => { const x = 0.6 + Math.random() * 2.6, y = Y_TOP + 0.4 + Math.random() * 2.8, z = -3.3 + Math.random() * 2.2; rpos.set([x, y, z, x - 0.18, y - 0.4, z + 0.05], i * 6); };
  for (let i = 0; i < RN; i++) resetDrop(i);
  const rgeo = new THREE.BufferGeometry(); rgeo.setAttribute("position", new THREE.BufferAttribute(rpos, 3));
  const rain = new THREE.LineSegments(rgeo, new THREE.LineBasicMaterial({ color: 0x8a9ab0, transparent: true, opacity: 0.55 }));
  L.scene.add(rain);

  // The brazier: pitch-soaked wood on an iron stand.
  const BX = 0.6, BZ = -0.5;
  const fireBox = group(L, BX, Y_TOP, BZ, 0, { name: "Balefire", stand: [0.6, 0.45], say: () => brazierLines(), use: { hairpin: () => hairpinOnWood() } });
  put(L, new THREE.CylinderGeometry(0.5, 0.3, 0.7, 7), mat({ color: 0x2a2a2a }), 0, 0.35, 0, 0, null, fireBox);
  const logMat = mat({ map: T.wood, color: 0x3a2a1a });
  [0, 1, 2].forEach((k) => put(L, boxG(0.8, 0.09, 0.09), logMat, 0, 0.74 + k * 0.08, 0, k * 1.05, null, fireBox));
  const flameMat = mat({ color: 0xffb040, em: 1 }), haloMat = mat({ color: 0xff8a30, em: 1, alpha: 0.25 });
  const { core: flame, halo } = flameAt(BX, Y_TOP + 0.78, BZ, 0.7, 1.35, flameMat, haloMat);
  solidCircle(L, BX, BZ, 0.45, () => mode === "top");
  const sparks = Array.from({ length: 7 }, () => { const m = put(L, new THREE.OctahedronGeometry(0.05, 0), mat({ color: 0xffe080, em: 1 }), 0, 0, 0, 0, null, fireBox); m.visible = false; return m; });

  // Doors: down to the castle walls (at the foot of the stair), and out to the moors (up in the belfry).
  {
    const [x, z, ry] = onCyl(ang(-0.6), RT - 0.04);
    const g = group(L, x, 0, z, ry, { name: "Door to the castle walls", exit: true, show: () => mode === "climb", run: () => goTo(1.2, () => goLevel("rainCamp", L.id)), get stand() { return hereNow(); } });
    put(L, planeG(1.1, 2.0), mat({ map: doorTex("#16120e", "#3e3226") }), 0, 0, 0.04, 0, null, g);
    const [mx, mz, mry] = onCyl(0, RT - 0.04);
    const m = group(L, mx, Y_TOP, mz, mry, { name: "Door to the moors", go: "fogMoor", show: () => !!f.beaconLit && mode === "top", stand: [2.45, 0.0] });
    put(L, planeG(1.1, 2.0), mat({ map: doorTex("#16120e", "#3e3226") }), 0, 0, 0.04, 0, null, m);
    // The hatch back down, for a second visit.
    const hh = group(L, Math.cos(hatchA) * RW, Y_TOP, Math.sin(hatchA) * RW, 0, { name: "Hatch down the stair", stand: [-2.3, -0.1],
      say: () => [{ choices: [["Climb back down", () => [() => descend()]], ["Stay up here", () => [["Dwarf", "Not yet."]]]] }] });
    put(L, boxG(1.0, 0.04, 1.1), mat({ color: 0x030303 }), 0, 0.03, 0, 0, null, hh);
  }
  L.entries.rainCamp = [-2.2, 0.2]; L.entries.fogMoor = [2.3, 0.2];   // (the room places everyone itself)
  L.start = [-2.2, 0.2]; L.walk = [-2.6, 2.6, -2.6, 2.6];

  // ---- the company ----
  const { knight, wizard } = company(L, { w: [-1.8, 1.0], o: [1.6, 1.3], wSay: () => knightLines(), oSay: () => hint() });
  const nev = neviraFollows(L, -2.4, 0.9, () => [], { dagger: () => [["Nevira", "That's my hairpin. Keep it. Just not in my eye."]] });
  nev.body.userData.hot.run = () => nevClick();
  nev.follow = null;
  const crew = [nev, knight, wizard];
  const offs = [1.25, 2.45, 3.65];
  const HIDE_AT = [0.36, -0.36, 0];        // where each stands in a niche, along the stair from its middle
  const ROOM_AFTER = 0.5 + 3.65 + 0.15;    // how far past a gap the dwarf walks on after a jump, so all three have room to land

  // ---- the beetles ----
  const beetles = BEETLE_AT.map((b, i) => {
    const c = addChar(L, "castleBeetle", 0, 0, 1.1, null, "Beetle");
    const o = { c, i, active: false, s: 0, state: "gone", wait: 0, t: 0, trig: b.trig, from: b.from, done: false, passedPlayer: false };
    c.body.userData.hot = { name: "Beetle soldier", show: () => o.active && o.state !== "fall", get stand() { return hereNow(); },
      run: () => { if (!stab()) say([["Dwarf", "Nobody to talk to there but a very rude beetle."]]); } };
    L.hots.push(c.body);
    c.show = () => o.active;
    return o;
  });

  // ---- state ----
  let mode = "climb";   // "climb" up the stair, or "top" in the belfry
  let shot = "room";    // cutscene camera: "room", "ext1", "ext2", "hills"
  const PL = { s: 3.5, r: R_DWARF, face: 1, air: null, alc: null, goal: null, goalCb: null, moving: false, cool: 0, lunge: 0, fall: 0, bob: 0 };
  let clock = 0, camS = 3.5, camWide = 0, started = false, dodged = 0, stabbed = 0, shoved = 0, failed = 0, towersLit = 0;
  let toastT = 0, toastTxt = "", hurryDone = false, fire = f.beaconLit ? 0.55 : 0.06, burnTarget = 1, greenT = 0, sparkT = 0, sparked = !!f.sparked;
  let yaw = -0.7, yawNow = -0.7, shake = 0, topSeekPending = false, vt = 0;
  const quietStair = () => !!f.beaconLit;   // the second visit: no beetles, planks across the gaps
  let hold = false;   // (tests: freeze the room for a screenshot)
  const talkingNow = () => busy || talking() || hold;
  const mine = () => L.cams.some((c) => c.c === curCam);   // is this room the one on screen?

  L.groundY = (x, z) => {
    if (mode !== "climb") return Y_TOP;
    for (const c of L.chars) if (c.pos.x === x && c.pos.y === z && c.gy !== undefined) return c.gy;
    return 0;
  };

  // ---- song ----
  const live = () => !!(SONG_MAPS[10] && MUSIC.ch === 10 && !MUSIC.next && !MUSIC.el.paused && MUSIC.el.currentTime > 0);
  const barNear = (t) => { const b = SONG_MAPS[10].beats; let k = 0; for (let i = 0; i < b.length; i++) if (Math.abs(b[i] - t) < Math.abs(b[k] - t)) k = i; return b[Math.round(k / 4) * 4] ?? t; };
  const songT = () => live() ? MUSIC.el.currentTime : vt;     // (music off or not playing: a stand-in clock)
  const songTo = (t) => { vt = t; if (live()) songSeek(t); };

  // ---- the climb ----
  const goTo = (s, cb) => { if (mode !== "climb") return; PL.goal = s; PL.goalCb = cb || null; };
  const stopAt = () => { for (const g of GAPS) if (!g.crossed && !quietStair()) return g.lo - 0.12; return S_TOP; };
  const toast = (t, sec = 2.6) => { toastTxt = t; toastT = sec; };
  const unstable = (g) => ((clock + g.phase) % g.period) > g.period * g.stable;
  function jump() {
    if (mode !== "climb" || PL.air || PL.alc || PL.fall > 0) return false;
    const g = GAPS.find((q) => !q.crossed && q.lo - PL.s < 1.0 && q.lo - PL.s > -0.1);
    if (!g || quietStair()) return false;
    PL.goal = null;
    if (unstable(g)) {
      failed++; g.lipDrop = 1.4; PL.s = Math.max(0, g.lo - 3.4); PL.fall = 0.5;
      toast("The loose step crumbles! You scramble back down.");
      return true;
    }
    PL.air = { t: 0, s0: PL.s, s1: g.hi + 0.5, dur: 0.8, g };
    return true;
  }
  function duck(a) {
    if (mode !== "climb" || PL.air) return false;
    if (PL.alc) { PL.alc = null; return true; }
    a = a || ALCOVES.find((q) => Math.abs(q.s - PL.s) < 0.9);
    if (!a) return false;
    PL.alc = a; PL.s = a.s; PL.goal = null;
    return true;
  }
  const beetleNear = (maxD = 1.9) => beetles.find((b) => b.active && b.state === "walk" && b.s > PL.s - 0.4 && b.s - PL.s < maxD);
  function stab() {
    if (mode !== "climb" || PL.alc || PL.air || PL.cool > 0) return false;
    const b = beetleNear(); if (!b) return false;
    b.state = "fall"; b.t = 0; PL.cool = 2.6; PL.lunge = 0.55; stabbed++;
    nev.hopT = 0.4;
    toast("Nevira's hairpin flashes. The beetle tumbles into the dark.");
    return true;
  }
  const act = () => jump() || duck() || stab();   // Space: jump at an edge, else duck at a niche, else Nevira
  // Space/Enter on the stair: the engine's action key hands them to the room while climbing.
  L.ownsAction = () => started && mine() && mode === "climb";
  L.onAction = (e) => { if (e.key !== " " && e.key !== "Enter" || talkingNow()) return false; act(); return true; };
  towerUI.on = (cls) => { if (!mine()) return; if (cls === "tJump") jump(); else if (cls === "tStab") stab(); else if (cls === "tDuck") duck(); };

  // Beetle soldiers, one at a time as the dwarf climbs past their posts.
  function spawn(b) {
    b.active = true; b.state = "walk"; b.s = b.from; b.done = true; b.t = 0; b.passedPlayer = false;
    if (b.i === 0) toast("Click, click, click. A beetle on the stair! Duck into a niche!", 3.5);
    if (b.i === 1) toast("Another one! Nevira can stab it when it gets close.", 3.5);
  }

  const place = (c, s, r) => { const [x, z] = at(s, r); c.pos.set(x, z); c.gy = yAt(s); };
  const _r = new THREE.Vector3(), _f = new THREE.Vector3();
  function setFace(c, tx, tz, sgn) {   // the sprite faces the way it travels, as seen from the camera
    _r.setFromMatrixColumn(curCam.matrixWorld, 0);
    const sx = (tx * _r.x + tz * _r.z) * sgn;
    if (Math.abs(sx) > 0.12) c.face = sx > 0 ? 1 : -1;
    if (c.angles) {
      curCam.getWorldDirection(_f); _f.y = 0; _f.normalize();
      const fz = (tx * _f.x + tz * _f.z) * sgn, ax = Math.abs(sx), az = Math.abs(fz), T22 = 0.414;
      const v = az < T22 * ax ? "_side" : ax < T22 * az ? (fz > 0 ? "_back" : "") : (fz > 0 ? "_qback" : "_q");
      if (v !== c.view && (!v || SPR[c.key + v])) { c.view = v; c.body.material.uniforms.map.value = (SPR[c.key + v] || SPR[c.key]).tex; }
    }
  }

  function climbStep(dt) {
    const p = L.player;
    // A click on a thing (or a step) waits here: it fires on the next frame.
    if (p.onArrive) { const cb = p.onArrive; p.onArrive = null; p.target = null; cb(); }
    p.target = null;
    let dir = 0;
    if (!talkingNow()) {
      let up = 0, down = 0;
      heldKeys.forEach((k) => { if (!KEY_DIRS[k]) return; if (k === "arrowup" || k === "k" || k === "arrowright" || k === "l") up = 1; else down = 1; });
      dir = up - down;
    }
    const speed = quietStair() ? 3.3 : 2.3;
    let moved = 0;
    if (PL.fall > 0) PL.fall -= dt;
    else if (PL.air) {
      const a = PL.air; a.t += dt;
      const k = Math.min(1, a.t / a.dur);
      PL.s = a.s0 + (a.s1 - a.s0) * k;
      p.yOff = Math.sin(k * Math.PI) * 1.0;
      moved = 1;
      if (k >= 1) { a.g.crossed = true; PL.air = null; p.yOff = 0; toast("Across!", 1.6); PL.goal = Math.min(S_TOP - 1, a.g.hi + ROOM_AFTER); PL.goalCb = null; }   // he walks on a little, to make room for the others
    } else {
      if (PL.alc && (dir || PL.goal !== null)) PL.alc = null;
      if (!PL.alc) {
        let ds = 0;
        if (dir) { PL.goal = null; ds = dir * (dir > 0 ? speed : 2.7) * dt; }
        else if (PL.goal !== null) {
          const d = PL.goal - PL.s;
          if (Math.abs(d) < 0.05) { const cb = PL.goalCb; PL.goal = null; PL.goalCb = null; if (cb) cb(); }
          else ds = Math.sign(d) * Math.min(Math.abs(d), (d > 0 ? speed : 2.7) * dt);
        }
        const lim = stopAt();
        const ns = Math.max(0, Math.min(lim, PL.s + ds));
        if (PL.goal !== null && PL.goal > lim + 0.01 && ns >= lim - 0.01) PL.goal = null;   // walked to the edge: now press jump
        moved = Math.abs(ns - PL.s) > 1e-4 ? Math.sign(ns - PL.s) : 0;
        PL.s = ns;
      }
    }
    PL.moving = !!moved;
    PL.r += ((PL.alc ? R_GUARD : R_DWARF) - PL.r) * Math.min(1, dt * 9);
    p.scaleMul = 1;
    PL.cool = Math.max(0, PL.cool - dt);
    PL.lunge = Math.max(0, PL.lunge - dt);
    place(p, PL.s, PL.r);
    if (moved) { PL.bob += dt; const th = ang(PL.s); setFace(p, -Math.sin(th), Math.cos(th), moved); }
    else if (PL.alc) {   // on guard in front of the niche: he turns to face the beetle
      const b = beetles.find((q) => q.active && q.state === "walk");
      if (b) { const th = ang(PL.s); setFace(p, -Math.sin(th), Math.cos(th), b.s >= PL.s ? 1 : -1); }
    }
    if (!PL.air) p.yOff = moved ? Math.abs(Math.sin(PL.bob * 11)) * 0.08 : PL.fall > 0 ? Math.abs(Math.sin(clock * 20)) * 0.12 : 0;
    if (!f.towerHalf && PL.s >= 38) { f.towerHalf = true; save(); }

    // The company, behind him.
    //  - In a niche they crowd in against the wall, and the dwarf stands in front of them.
    //    They stay there until he has moved on.
    //  - At a gap they queue at the edge. When he is across and has walked on, they leap it one at a
    //    time, each waiting until the one in front has landed and moved along.
    //  - Where a beetle is coming and he has not ducked, they flatten against the wall.
    crew.forEach((c, i) => {
      const hiding = !!PL.alc, lunging = i === 0 && PL.lunge > 0;
      const ahead = i ? crew[i - 1] : null, aheadS = ahead ? ahead.s : PL.s;
      if (c.s === undefined) c.s = Math.max(0, PL.s - offs[i]);
      let mv = 0;
      if (c.air) {
        const a = c.air; a.t += dt;
        const k = Math.min(1, a.t / a.dur);
        c.s = a.s0 + (a.s1 - a.s0) * k;
        c.yOff = Math.sin(k * Math.PI) * 0.95;
        mv = 1;
        if (k >= 1) { c.air = null; c.yOff = 0; }
      } else {
        const behind = Math.max(0, PL.s - offs[i]);
        // After he steps out they stay tucked in until he has climbed on far enough for them to file out
        // behind him (or he comes back down, or Nevira is called on).
        if (hiding) c.nook = PL.alc;
        else if (c.nook && (behind >= c.s || PL.s < c.s - 0.4 || lunging)) c.nook = null;
        let want = hiding ? PL.alc.s + HIDE_AT[i] : c.nook ? c.s : behind;
        if (lunging) want = PL.s + 0.7;
        const g = quietStair() ? null : GAPS.find((q) => c.s < q.lo + 0.1);
        if (g) {
          const queue = crew.filter((q, j) => j < i && !q.air && q.s < g.lo + 0.1).length;
          const edge = g.lo - 0.3, land = g.hi + 0.5;
          const clear = g.crossed && !PL.air && queue === 0 && !(ahead && ahead.air) && aheadS >= land + 1.1;
          if (clear && want > edge && c.s >= edge - 0.05) c.air = { t: 0, s0: c.s, s1: land, dur: 0.8 };
          want = Math.min(want, edge - queue * 0.5);
        }
        const d = want - c.s, step = Math.min(Math.abs(d), (lunging ? 7 : hiding ? 5 : 3.2) * dt);
        c.s += Math.sign(d) * step;
        mv = Math.abs(d) > 0.03 ? Math.sign(d) : 0;
        // (walking back down over a gap they have already crossed: a small hop)
        const over = GAPS.find((q) => c.s > q.lo - 0.1 && c.s < q.hi + 0.1);
        const hop = over && !quietStair() ? Math.sin(Math.min(1, Math.max(0, (c.s - over.lo + 0.1) / (over.hi - over.lo + 0.2))) * Math.PI) * 0.9 : 0;
        c.walkT += mv ? dt : 0;
        c.yOff = hop + (mv ? Math.abs(Math.sin(c.walkT * 11)) * 0.08 : 0);
      }
      const tucked = !c.air && !!c.nook && Math.abs(c.s - (c.nook.s + HIDE_AT[i])) < 0.5;
      const near = !tucked && beetles.some((b) => b.active && b.state === "walk" && b.s > c.s - 0.4 && b.s - c.s < 3.4);
      const wantR = tucked ? R_HIDE : near ? R_ALCOVE : R_DWARF + (i === 1 ? 0.1 : i === 2 ? -0.1 : 0);
      c.r = (c.r ?? R_DWARF) + (wantR - (c.r ?? R_DWARF)) * Math.min(1, dt * 7);
      c.scaleMul = (c.scaleMul ?? 1) + ((tucked ? 0.86 : 1) - (c.scaleMul ?? 1)) * Math.min(1, dt * 8);   // crouched down behind him
      place(c, c.s, c.r);
      c.target = null; c.follow = null;
      if (mv) { const th = ang(c.s); setFace(c, -Math.sin(th), Math.cos(th), mv); }
      else c.face = p.face;
    });

    // Beetles: appear at their posts, march down, shove the dwarf back if they reach him in the open.
    beetles.forEach((b) => {
      if (!b.done && !quietStair() && PL.s >= b.trig && PL.s < b.from) spawn(b);
      if (!b.active) return;
      const c = b.c;
      if (b.state === "walk") {
        b.s -= 1.35 * dt;
        if (!PL.air && !PL.alc && Math.abs(b.s - PL.s) < 0.42) {
          b.state = "back"; b.wait = 3.2; shoved++;
          PL.s = Math.max(0, PL.s - 3.0); PL.fall = 0.45; PL.goal = null;
          toast("Shoved back by a beetle! Duck in a niche, or let Nevira stab it.", 3.2);
        }
        if (!b.passedPlayer && b.s < PL.s - 0.6) { b.passedPlayer = true; if (PL.alc) { dodged++; toast("The beetle clatters past without a glance.", 2.4); } }
        if (b.s < -3.5) { b.active = false; b.state = "gone"; }
      } else if (b.state === "back") {
        b.wait -= dt; b.s += 1.4 * dt;
        if (b.wait <= 0) b.state = "walk";
      } else if (b.state === "fall") {
        b.t += dt; c.body.rotation.z = b.t * 7;
        if (b.t > 2.2) { b.active = false; b.state = "gone"; c.body.rotation.z = 0; }
      }
      let r = R_BEETLE, dy = 0;
      if (b.state === "fall") { r = Math.max(0.3, R_BEETLE - 1.4 * b.t); dy = -4.9 * b.t * b.t; } else c.body.rotation.z = 0;
      place(c, b.s, r); c.gy = yAt(b.s) + dy;
      c.target = null; c.yOff = b.state === "walk" ? Math.abs(Math.sin(clock * 12 + b.i)) * 0.06 : 0;
      const th = ang(b.s); setFace(c, -Math.sin(th), Math.cos(th), b.state === "back" ? 1 : -1);
    });
    // Loose slabs: shake and redden when unstable, drop when a jump failed, come back a little later.
    GAPS.forEach((g) => {
      const bad = unstable(g) && !g.crossed && !quietStair() && g.lipDrop <= 0;
      g.lipMat.uniforms.uColor.value.copy(bad ? lipWarn : lipColor);
      g.lipDrop = Math.max(0, g.lipDrop - dt);
      const down = g.lipDrop > 0 ? Math.min(1, (1.4 - g.lipDrop) * 3) * 4 : 0;
      g.lip.position.set(g.home.x, g.home.y - down + (bad ? Math.sin(clock * 55) * 0.02 : 0), g.home.z);
      g.lip.rotation.z = bad ? Math.sin(clock * 47) * 0.03 : 0;
      g.lip.visible = g.lipDrop < 0.9;
      g.plank.visible = quietStair();
    });
    if (PL.s >= S_TOP - 0.1 && !busy) arriveTop();
  }

  // ---- arriving in the belfry ----
  function arriveTop() {
    busy = true; fade.style.opacity = 1;
    setTimeout(() => {
      enterTop(false);
      fade.style.opacity = 0; busy = false;
      if (!f.beaconLit) {
        say([["", "The stair ends at a hatch. The dwarf heaves it open and climbs out into the belfry."],
          ["", "Wind and rain. One of the louvres hangs open, and the rain is blowing straight in. In the middle stands an iron brazier of pitch-soaked wood."],
          ["Dwarf", "That's the balefire. And it's soaked through."],
          ["Orrin", "Quickly now. The orcs are nearer than they were."]]);
      }
    }, 420);
  }
  function enterTop(fromMoors) {
    mode = "top"; PL.s = S_TOP; PL.alc = null; PL.air = null; PL.goal = null;
    f.towerHalf = true; f.towerTop = true; save();
    beetles.forEach((b) => { b.active = false; b.state = "gone"; });
    const p = L.player;
    p.scaleMul = 1; p.yOff = 0; p.target = null; p.face = 1;
    p.pos.set(...(fromMoors ? [2.3, 0.2] : [-1.7, 0.7]));
    nev.follow = undefined;   // back to following the dwarf
    const spots = fromMoors ? [[1.7, 0.9], [-1.8, 1.0], [1.6, 1.4]] : [[-0.9, 1.1], [-2.3, -0.4], [1.8, 0.9]];
    crew.forEach((c, i) => { c.pos.set(...spots[i]); c.target = null; c.yOff = 0; c.gy = Y_TOP; c.air = null; c.nook = null; c.scaleMul = 1; });
    p.gy = Y_TOP;
    if (f.shutterShut) knight.pos.set(1.6, -1.9);
    if (!f.beaconLit && !fromMoors) { vt = BELLTOWER_TOP_SEEK; hurryDone = false; topSeekPending = true; }
    renderExits();
  }
  function descend() {
    mode = "climb"; busy = true; fade.style.opacity = 1;
    setTimeout(() => {
      PL.s = S_TOP - 0.4; PL.r = R_DWARF; PL.alc = null; camS = PL.s; PL.goal = null;
      const p = L.player; p.target = null; p.gy = yAt(PL.s);
      crew.forEach((c) => { c.s = Math.max(0, PL.s - 1.5); c.r = R_DWARF; c.follow = null; c.target = null; c.air = null; c.nook = null; c.scaleMul = 1; });
      fade.style.opacity = 0; busy = false; renderExits();
    }, 420);
  }

  // ---- the fire puzzle ----
  function louvreLines() {
    if (f.shutterShut) return [["Dwarf", "Dry in here now. Mostly."]];
    return [["Dwarf", "The shutter's jammed open. The rain's driving in on the wood."],
      ["Sir Wendeline", "Stand back, friend."],
      () => { knight.target = V2(1.55, -1.95); },
      ["", "Sir Wendeline plants her boots, takes the shield off her back, and wedges it hard against the opening."],
      () => { f.shutterShut = true; shield.visible = true; save(); },
      ["Sir Wendeline", "There. The wind can go and bother someone else."],
      ["Dwarf", "Good. Now the wood should dry. A little."]];
  }
  function nevClick() {
    if (mode === "climb") {
      if (stab()) return;
      return say([["Nevira", PL.cool > 0 ? "Give me a moment. I'm putting it back." : "Say the word and I'll stick the next one. Beetles hate pins."]]);
    }
    if (f.beaconLit) return say([["Nevira", "They saw it. I think the whole country saw it."]]);
    if (!f.got_hairpin) {
      return say([["Nevira", "Flint on wet stone is no good to anyone. You need steel."],
        ["", "She pulls the pin out of her hair. Under its pretty head is a little dagger, bright as a fish."],
        ["Nevira", "Strike your flint along the back of it. Mind your thumb."], ...take("hairpin")]);
    }
    return say([["Nevira", "The back of the blade, dwarf. Not the edge."]]);
  }
  function knightLines() {
    if (mode === "climb") return [["Sir Wendeline", PL.s > 38 ? "Higher than any castle wall I ever stormed. Keep going." : "I'm right behind you, friend. Mind the loose stones."]];
    return f.beaconLit ? [["Sir Wendeline", "Look at that. Every hill in the dark is lighting up."]] : louvreLines();
  }
  function hint() {
    if (mode === "climb") return [["Orrin", PL.s < 20 ? "Up, dwarf. Don't stop to admire the masonry." : "Beetles don't care to be hit with things. Or to hear it coming. Pick."]];
    if (f.beaconLit) return [["Orrin", "A fine fire. Everyone will know exactly where to look."]];
    if (f.sparked) return orrinHelps();
    if (!f.shutterShut) return [["Orrin", "Wet wood, dwarf. The rain's getting in at that louvre. Shut it."]];
    if (!f.got_hairpin) return [["Orrin", "Your flint wants something hard to strike. Steel. Our friend the princess has a pretty bit of it."]];
    return [["Orrin", "Strike it, dwarf. Strike it over the wood."]];
  }
  function brazierLines() {
    if (f.beaconLit) return [["Dwarf", "Hot enough to singe a beard at ten paces. Ask me how I know."]];
    if (f.sparked) return orrinHelps();
    if (!f.shutterShut) return [["Dwarf", "The pitch is soaked. Rain keeps blowing in at that open louvre."]];
    if (!has("hairpin")) return [["", "The dwarf strikes his flint on the iron stand. Click. Click. The sparks die before they land."],
      ["Dwarf", "Flint wants steel. I haven't got any."]];
    return hairpinOnWood();
  }
  function hairpinOnWood() {
    if (f.beaconLit || f.sparked) return brazierLines();
    if (!f.shutterShut) return [["", "He strikes the flint on the little dagger. A spray of sparks. The wind blows them out before they land."],
      ["Dwarf", "The rain's soaking it as fast as it dries. That louvre first."]];
    return [["", "The dwarf cracks his flint along the back of the hairpin. Sparks leap, sting the pitch, and sink in."],
      () => { sparked = true; sparkT = 1.2; f.sparked = true; save(); },
      ["", "A small blue flame wakes on the wood. It wavers, thinks about dying, and doesn't."],
      ...orrinHelps()];
  }
  function orrinHelps() {
    return [["Orrin", "Allow me."],
      ["", "Orrin steps up to the brazier, spreads his fingers, and murmurs something under his breath."],
      () => { greenT = 1.4; fire = Math.max(fire, 0.9); },
      ["", "The little flame flares up as green as a bottle, just for a moment."],
      ["Dwarf", "Was that green?"],
      ["Orrin", "Copper in the pitch. Quite common in these parts."],
      () => { fire = 1.8; f.beaconLit = true; burnTarget = 1; save(); if (!MUSIC.el.paused) MUSIC.el.pause(); },
      ["", "Then it turns orange, and the whole pile goes up with a roar."],
      ["Sir Wendeline", "It's lit! It's lit!"],
      ["Nevira", "Look! Out there!"],
      ...cutscene()];
  }

  // ---- the cutscene outside ----
  function lightTower(i) { towersLit = Math.max(towersLit, i + 1); farTowers[i].on = true; }
  function cutscene() {
    return [() => { shot = "ext1"; towerWind(true); renderExits(); },
      ["", "Outside, in the rain, the old tower stands black against the stars."],
      () => { extFire.on = true; extFire.burst = true; },
      ["", "Then the top of it bursts into flame, orange and enormous, hissing in the rain."],
      () => { shot = "ext2"; },
      ["", "The glow rolls out over the castle wall, and the forest, and the torches creeping through it."],
      () => { shot = "hills"; yaw = -0.9; yawNow = -0.9; },
      ["", "Beyond, the hills are dark. Nothing answers."],
      () => { yaw = -0.7; lightTower(0); },
      ["", "Then, far to the west, a spark. A fire on a hill."],
      () => { yaw = -0.45; lightTower(1); },
      ["", "Another, farther on."],
      () => { yaw = -0.05; lightTower(2); },
      ["", "A third, smaller. A fourth, beyond the river."],
      () => { yaw = 0.35; lightTower(3); },
      () => { yaw = 0.7; lightTower(4); },
      ["", "And a fifth, so far off it is hardly more than a pin-prick. One by one, the whole valley is waking."],
      () => { shot = "room"; burnTarget = 0.8; towerWind(false); f.cutDone = true; save(); },
      ["Nevira", "They see it. Every village from here to the moors."],
      ["Sir Wendeline", "Then they'll bar their doors tonight."],
      ["Orrin", "And they will all know exactly where to look."],
      ["Dwarf", "Now we go. Out the door to the moors, before the orcs reach the tower."],
      () => { renderExits(); }];
  }

  // The outside: the castle tower on its hill in the rain, and five far towers.
  const EX = 120, ETOP = 19.0;
  put(L, floorG(190, 190, 1, 1), mat({ map: T.grass, color: 0x16221c, rep: [95, 95] }), EX, 0, 0);
  const hillMat = mat({ map: T.grass, color: 0x121a16, rep: [6, 3] });
  const hill = (x, z, r, h) => { const m = put(L, new THREE.SphereGeometry(1, 10, 6), hillMat, x, 0, z); m.scale.set(r, h, r); return h; };
  hill(EX, 0, 11, 3.6);
  const stoneM = mat({ map: T.stone, rep: [5, 8], color: 0x6a6a76 });
  put(L, new THREE.CylinderGeometry(2.5, 2.9, 16, 10), stoneM, EX, 10.6, 0);
  put(L, new THREE.CylinderGeometry(3.2, 3.0, 0.8, 10), mat({ map: T.stone, color: 0x6a6a76 }), EX, 18.6, 0);
  for (let k = 0; k < 10; k++) { const a = k / 10 * Math.PI * 2; put(L, boxG(0.7, 0.8, 0.5), mat({ map: T.stone, color: 0x6a6a76 }), EX + Math.cos(a) * 3.05, ETOP - 0.2, Math.sin(a) * 3.05, -a + Math.PI / 2); }
  put(L, boxG(18, 5, 1.2), mat({ map: T.stone, rep: [8, 2], color: 0x5a5a66 }), EX + 11, 2.2, 0.5);
  put(L, boxG(18, 5, 1.2), mat({ map: T.stone, rep: [8, 2], color: 0x5a5a66 }), EX - 11, 2.2, 0.5);
  [-19, 19].forEach((dx) => { put(L, new THREE.CylinderGeometry(1.8, 2.1, 9, 8), stoneM, EX + dx, 6.3, 0.5); put(L, new THREE.ConeGeometry(2.3, 2.6, 8), mat({ color: 0x1a1c24 }), EX + dx, 12.1, 0.5); });
  for (let k = 0; k < 6; k++) { const a = Math.PI / 2 + (k - 2.5) * 0.4; put(L, boxG(0.34, 0.6, 0.08), mat({ color: 0xffa040, em: 1 }), EX + Math.cos(a) * 2.7, 8 + (k % 3) * 3.3, Math.sin(a) * 2.7, -a + Math.PI / 2); }
  put(L, new THREE.CylinderGeometry(0.9, 0.6, 0.8, 8), mat({ color: 0x1a1a1a }), EX, ETOP + 0.4, 0);
  const { core: exFlame, halo: exHalo } = flameAt(EX, ETOP + 0.8, 0, 3.0, 6.0, mat({ color: 0xffb040, em: 1, fog: 0.15 }), mat({ color: 0xff8a30, em: 1, alpha: 0.28, fog: 0.15 }));
  const extFire = { on: !!f.beaconLit, size: f.beaconLit ? 0.45 : 0, burst: false };
  // Forest, with orc torches.
  for (let i = 0; i < 70; i++) {
    const a = rnd() * Math.PI * 2, d = 20 + rnd() * 50, x = EX + Math.cos(a) * d, z = Math.sin(a) * d;
    if (Math.abs(x - EX) < 35 && z > 18 && z < 34) continue;
    put(L, new THREE.ConeGeometry(1.1 + rnd(), 4.5 + rnd() * 2, 6), mat({ color: 0x0c1a12 }), x, 2.4, z);
  }
  const orcTorches = [];
  for (let i = 0; i < 30; i++) orcTorches.push(put(L, boxG(0.18, 0.22, 0.18), mat({ color: 0xff8a30, em: 1, fog: 0.4 }), EX + (rnd() - 0.5) * 36, 1.5 + rnd() * 0.5, 8 + rnd() * 26));
  // The rain over it all.
  const XN = 520, xpos = new Float32Array(XN * 6);
  const xdrop = (i, y) => { const x = EX + (rnd() - 0.5) * 70, z = -15 + rnd() * 60; xpos.set([x, y, z, x - 0.12, y - 0.9, z], i * 6); };
  for (let i = 0; i < XN; i++) xdrop(i, rnd() * 34);
  const xgeo = new THREE.BufferGeometry(); xgeo.setAttribute("position", new THREE.BufferAttribute(xpos, 3));
  L.scene.add(new THREE.LineSegments(xgeo, new THREE.LineBasicMaterial({ color: 0x8a9ab0, transparent: true, opacity: 0.4 })));
  // The answering towers, in an arc round the view from the top of the tower.
  const OX = EX + 1, OZ = 2;
  const farTowers = [[-0.75, 24], [-0.38, 34], [0.0, 46], [0.4, 58], [0.82, 72]].map(([yw, d], i) => {
    const x = OX + Math.sin(yw) * d, z = OZ + Math.cos(yw) * d, sc = 0.7 + d / 36;
    const hh = hill(x, z, 8 + d * 0.12, 3.5 + (i % 3));
    put(L, boxG(1.3 * sc, 4.2 * sc, 1.3 * sc), mat({ map: T.stone, color: 0x2a2c34, fog: 0.8 }), x, hh - 0.4, z);
    put(L, boxG(1.9 * sc, 0.4, 1.9 * sc), mat({ color: 0x1a1a1e }), x, hh - 0.4 + 4.2 * sc, z);
    const { core: fl, halo: hl } = flameAt(x, hh - 0.4 + 4.4 * sc, z, 1.5 * sc, 2.6 * sc, mat({ color: 0xffb040, em: 1, fog: 0.05 }), mat({ color: 0xff8a30, em: 1, alpha: 0.3, fog: 0.05 }));
    return { x, z, yaw: yw, fl, hl, on: !!f.beaconLit, size: 0, low: f.beaconLit ? 0.55 : 1 };
  });
  for (let i = 0; i < 14; i++) { const a = rnd() * 6.28, d = 30 + rnd() * 50; hill(OX + Math.sin(a) * d, OZ + Math.cos(a) * d, 9 + rnd() * 8, 2.5 + rnd() * 4); }
  put(L, new THREE.CircleGeometry(5, 14), mat({ color: 0xe8ecf4, em: 1, fog: 0 }), OX + 12, 27, OZ + 90, Math.PI);
  if (f.beaconLit) towersLit = 5;

  // ---- cameras: cutscene shots first, then the belfry, then the climb ----
  cam(L, [EX + 9, 4, 27], [EX, 12.5, 0], 52, () => shot === "ext1", 170);
  cam(L, [EX + 6, 19.8, 9.5], [EX, 18.6, 0], 54, () => shot === "ext2", 170);
  cam(L, [OX, 21.2, OZ], [OX, 21, OZ + 10], 56, () => shot === "hills", 170, (c) => {
    c.position.set(OX, 21.2, OZ);
    c.lookAt(OX + Math.sin(yawNow) * 30, 10.5, OZ + Math.cos(yawNow) * 30);
  });
  cam(L, [-0.9, Y_TOP + 2.9, 3.45], [0.2, Y_TOP + 0.8, -1.1], 64, () => mode === "top" && shot === "room");
  const cp = new THREE.Vector3(), cl = new THREE.Vector3();
  const CC = { back: 2.0, rc: 1.7, h: 1.9, ahead: 0.1, lh: 1.4 };   // where the climbing camera sits
  function camTarget(sv, pos, look) {
    const th = ang(sv), y = yAt(sv);
    pos.set(Math.cos(th - CC.back) * CC.rc, y + CC.h, Math.sin(th - CC.back) * CC.rc);
    look.set(Math.cos(th + CC.ahead) * RW, y + CC.lh, Math.sin(th + CC.ahead) * RW);
  }
  camTarget(camS, cp, cl);
  cam(L, [cp.x, cp.y, cp.z], [cl.x, cl.y, cl.z], 58, () => true, 60, (c) => {
    c.position.copy(cp); c.lookAt(cl);
    const fov = 58 + 20 * camWide;
    if (Math.abs(c.fov - fov) > 0.05) { c.fov = fov; c.updateProjectionMatrix(); }
  });

  // ---- lights ----
  L.light = { amb: 0x464e5c, dir: [0.2, -1, -0.3], dirCol: 0x1c2434, pts: [[[0, 1, 0], 0xffa050, 8], [[0, 6, 0], 0x384a78, 12], [[BX, Y_TOP + 1.4, BZ], 0xff8030, 0.01]] };
  L.fog = [0x070a10, 7, 26]; L.bg = 0x070a10;

  // ---- first-visit story ----
  L.onEnter = () => [["", "The foot of the belltower. Inside, a round stone shaft, and a stair winding up the wall, round and round, into the dark."],
    ["Nevira", "My key opens the door at the bottom. The stair goes all the way to the top. It's very old, and some of it has fallen away."],
    ["Sir Wendeline", "And beetles?"],
    ["Nevira", "Patrols, coming down. Duck into a niche in the wall and let them pass. If one corners you, call me. I have my hairpin."],
    ["Orrin", "Up we go, then. Dwarf first. You have the shortest legs, so you set the pace."]];

  // ---- the second visit's bonus: the great bell, and the answering fires ----
  function bellBonus() {
    return [{ choices: [
      ["Ring the great bell", () => [["Sir Wendeline", "Friend, no. That's very loud, and..."],
        () => { towerBell(0.2); shake = 1.4; f.rangBell = true; save(); },
        ["", "BONNNNG. The whole tower shivers. Dust drifts down from the beams, and the sound rolls out across the hills."],
        ["Orrin", "...Well. Now they all know we're here."],
        ["Nevira", "My ears. My teeth. Never again."]]],
      ["Count the fires on the hills", () => [() => { shot = "hills"; yaw = -0.75; yawNow = yaw; },
        ["Dwarf", "One. That's the west hill."], () => { yaw = -0.4; },
        ["Dwarf", "Two. Three, over the river."], () => { yaw = 0.2; },
        ["Dwarf", "Four. And five, the faintest."], () => { yaw = 0.8; },
        ["Dwarf", "Five fires. Five whole villages awake and listening."],
        () => { shot = "room"; f.countedFires = true; save(); }]],
      ["Leave it be", () => [["Dwarf", "Best let the bell sleep."]]],
    ] }];
  }

  // ---- entering the room (every time) ----
  function enter(from) {
    started = true;
    mode = "climb"; shot = "room"; PL.air = null; PL.alc = null; PL.goal = null; PL.fall = 0; PL.cool = 0; PL.lunge = 0; PL.r = R_DWARF;
    towerWind(false);
    if (f.beaconLit) { burnTarget = 0.55; fire = Math.min(fire, 0.55); if (!MUSIC.el.paused) MUSIC.el.pause(); }
    if (f.towerTop && !f.beaconLit) { PL.s = S_TOP; enterTop(false); }
    else if (f.beaconLit && from === "fogMoor") enterTop(true);
    else {
      PL.s = f.towerHalf ? 38 : 3.5;
      camS = PL.s;
      L.player.pos.set(...at(PL.s, R_DWARF));
      crew.forEach((c, i) => { c.s = Math.max(0, PL.s - offs[i]); c.r = R_DWARF; c.follow = null; c.target = null; c.air = null; c.nook = null; c.scaleMul = 1; });
      place(L.player, PL.s, PL.r);
      toast("Up or right: climb. Down or left: back. Click a step to walk to it. Space: act.", 5);
    }
    beetles.forEach((b) => { b.active = false; b.state = "gone"; b.done = !!f.beaconLit || PL.s >= b.from; });
    GAPS.forEach((g) => { g.crossed = !!f.beaconLit || PL.s > g.hi; g.lipDrop = 0; });
    renderExits();
  }

  // ---- every frame ----
  L.update = (t, dt) => {
    if (TOWER_IN.fresh || !started) { const from = TOWER_IN.from; TOWER_IN.fresh = false; TOWER_IN.from = null; enter(from); }
    const ui = towerUI(), frozen = talkingNow(), hideUI = busy || talking();
    const gdt = frozen ? 0 : Math.min(dt, 0.05);
    clock += gdt;
    shake = Math.max(0, shake - dt);
    if (mode === "climb") climbStep(gdt);
    platform.visible = mode === "top" || PL.s > S_TOP - 0.3;

    // the song: loop the climbing stretch; at the top, play the last 30 seconds
    const map = SONG_MAPS[10], lv = live();
    if (!lv) vt += dt;
    if (f.beaconLit) { if (!MUSIC.el.paused) MUSIC.el.pause(); }
    else if (map) {
      const cur = songT();
      if (mode === "climb" && cur >= barNear(BELLTOWER_LOOP_TO)) songTo(barNear(BELLTOWER_LOOP_FROM));
      if (mode === "top") {
        if (topSeekPending && lv) { topSeekPending = false; songSeek(barNear(BELLTOWER_TOP_SEEK)); }
        else if (!topSeekPending && cur >= BELLTOWER_END_LOOP) { songTo(barNear(BELLTOWER_TOP_SEEK)); hurryDone = false; }
        if (!hurryDone && cur > 68 && !frozen) { hurryDone = true; say([["Orrin", "Quickly, dwarf. Whatever you're going to do, do it now."]]); }
      }
    }

    // the fire, the sparks, and the glow
    greenT = Math.max(0, greenT - dt); sparkT = Math.max(0, sparkT - dt);
    fire += ((f.beaconLit ? burnTarget : sparked ? 0.22 : 0.06) - fire) * Math.min(1, dt * 2);
    flame.scale.set((1 + Math.sin(t * 13) * 0.12) * fire, (1 + Math.sin(t * 9) * 0.2) * fire, (1 + Math.sin(t * 11) * 0.12) * fire);
    halo.scale.set((1 + Math.sin(t * 4) * 0.1) * fire, fire, (1 + Math.sin(t * 4) * 0.1) * fire);
    halo.visible = fire > 0.2;
    const green = greenT > 0;
    flameMat.uniforms.uColor.value.setHex(green ? 0x40ff80 : sparked && !f.beaconLit ? 0x6a8aff : 0xffb040);
    haloMat.uniforms.uColor.value.setHex(green ? 0x20d060 : 0xff8a30);
    sparks.forEach((m, i) => { m.visible = sparkT > 0; if (sparkT > 0) m.position.set(Math.sin(i * 2.1 + t * 9) * 0.35, 0.9 + ((t * 2 + i * 0.3) % 1) * 0.9, Math.cos(i * 1.7 + t * 7) * 0.35); });
    torches.forEach((m, i) => m.scale.set(1, 1 + Math.sin(t * 9 + i) * 0.25, 1));
    rain.visible = !f.shutterShut && mode === "top";
    if (rain.visible) {
      for (let i = 0; i < RN; i++) { const o = i * 6, y = rpos[o + 1] - dt * 7; if (y < Y_TOP + 0.1) { resetDrop(i); continue; } rpos[o + 1] = y; rpos[o + 4] = y - 0.4; rpos[o] -= dt * 1.4; rpos[o + 3] = rpos[o] - 0.18; }
      rgeo.attributes.position.needsUpdate = true;
    }
    // outside
    extFire.size += ((extFire.on ? (extFire.burst ? 2.0 : 1) : 0) - extFire.size) * Math.min(1, dt * 3);
    if (extFire.burst && extFire.size > 1.7) extFire.burst = false;
    const es = f.beaconLit && shot === "room" ? Math.min(extFire.size, 0.55) : extFire.size;
    exFlame.scale.set((1 + Math.sin(t * 11) * 0.1) * es + 0.001, (1 + Math.sin(t * 8) * 0.2) * es + 0.001, (1 + Math.sin(t * 9) * 0.1) * es + 0.001);
    exHalo.scale.set(es + 0.001, es + 0.001, es + 0.001); exHalo.visible = es > 0.1;
    farTowers.forEach((q, i) => {
      q.size += ((q.on ? q.low : 0) - q.size) * Math.min(1, dt * 2.2);
      const k = q.size + 0.001;
      q.fl.scale.set((1 + Math.sin(t * 12 + i) * 0.12) * k, (1 + Math.sin(t * 9 + i) * 0.2) * k, (1 + Math.sin(t * 10 + i) * 0.12) * k);
      q.hl.scale.set(k, k, k); q.hl.visible = q.size > 0.15;
    });
    for (let i = 0; i < XN; i++) { const o = i * 6, y = xpos[o + 1] - dt * 24; xpos[o + 1] = y < 0 ? y + 34 : y; xpos[o + 4] = xpos[o + 1] - 0.9; }
    xgeo.attributes.position.needsUpdate = true;
    orcTorches.forEach((m, i) => { m.visible = Math.sin(t * 3 + i * 1.7) > -0.7; });
    yawNow += (yaw - yawNow) * Math.min(1, dt * 1.6);
    const outside = shot !== "room";
    G.uFogCol.value.set(outside ? 0x1a2640 : L.fog[0]); G.uFog.value.set(outside ? 22 : L.fog[1], outside ? 120 : L.fog[2]);
    renderer.setClearColor(outside ? 0x1a2640 : L.bg);
    // moving lights: the company's torch, moonlight in the shaft, the beacon's glow
    if (outside) {
      G.uPt.value[0].set(EX, ETOP + 3, 0); G.uPtCol.value[0].setHex(0xff8a30).multiplyScalar(Math.min(1.3, extFire.size)); G.uPtR.value[0] = 26;
      G.uPtCol.value[1].setHex(0); G.uPtCol.value[2].setHex(0);
      G.uAmb.value.setHex(0x303c58);
    } else {
      const top = mode === "top", y0 = top ? Y_TOP : yAt(camS);
      G.uPt.value[0].set(top ? -1.2 : Math.cos(ang(camS)) * 1.6, y0 + 1.7, top ? 1.5 : Math.sin(ang(camS)) * 1.6);
      G.uPtCol.value[0].setHex(0xffa050); G.uPtR.value[0] = 8;
      G.uPt.value[1].set(0, y0 + 2.5, 0); G.uPtCol.value[1].setHex(0x384a78); G.uPtR.value[1] = 13;
      G.uPt.value[2].set(BX, Y_TOP + 1.4, BZ);
      G.uPtCol.value[2].setHex(green ? 0x20ff70 : 0xff8030).multiplyScalar(f.beaconLit || sparked ? Math.min(1.4, fire * 1.1) : 0);
      G.uPtR.value[2] = 9;
      G.uAmb.value.setHex(0x464e5c);
    }

    // camera
    // While the company are leaping a gap behind him, the camera hangs back and widens to keep them in the picture.
    const hind = mode === "climb" && !quietStair() ? crew[crew.length - 1] : null;
    const gapNow = hind && hind.s !== undefined && GAPS.find((g) => g.crossed && PL.s > g.hi && PL.s < g.hi + 7 && hind.s < g.hi + 0.45);
    const last = gapNow && crew.find((c) => c.s < gapNow.hi + 0.45 && !crew.some((q) => q !== c && q.s < gapNow.hi + 0.45 && q.s > c.s));
    const focus = gapNow ? Math.min(PL.s, Math.max((PL.s + last.s) / 2 - 0.3, gapNow.hi - 0.7)) : PL.s;
    camWide += ((gapNow ? 1 : 0) - camWide) * Math.min(1, dt * 3);
    camS += (focus - camS) * Math.min(1, dt * (gapNow || camWide > 0.05 ? 3.5 : 7));
    camTarget(camS, cp, cl);
    if (shake > 0) { cp.x += (Math.random() - 0.5) * 0.08 * shake; cp.y += (Math.random() - 0.5) * 0.08 * shake; }

    // buttons and the hint line
    toastT = Math.max(0, toastT - gdt);
    ui.querySelector(".tToast").textContent = toastT > 0 && !hideUI && mode === "climb" ? toastTxt : "";
    const gNear = mode === "climb" && !PL.air && !PL.alc && !quietStair() && GAPS.find((g) => !g.crossed && g.lo - PL.s < 1.0 && g.lo - PL.s > -0.1);
    const bNear = mode === "climb" && !PL.alc && !PL.air && beetleNear(2.1);
    const aNear = mode === "climb" && !PL.air && (PL.alc || ALCOVES.find((a) => Math.abs(a.s - PL.s) < 0.9));
    const show = (cls, txt) => { const b = ui.querySelector("." + cls); b.hidden = !txt; if (txt) b.textContent = txt; };
    show("tJump", gNear ? (unstable(gNear) ? "Jump! (the stone is shaking)" : "Jump!") : "");
    show("tStab", bNear && PL.cool <= 0 ? "Nevira: stab it!" : "");
    show("tDuck", aNear ? (PL.alc ? "Step out" : "Duck into the niche") : "");
    ui.hidden = hideUI || mode !== "climb";
  };

  L.tower = {
    CC, PL, GAPS, ALCOVES, beetles, S_TOP, Y_TOP, crew, nev, knight, wizard, farTowers, extFire,
    get mode() { return mode; }, get shot() { return shot; }, get towersLit() { return towersLit; }, get fire() { return fire; },
    get counts() { return { dodged, stabbed, shoved, failed }; },
    set hold(v) { hold = v; },
    jump, stab, duck, act, spawn, goTo, descend, songT, live,
    setS(s) { PL.s = s; PL.goal = null; PL.alc = null; camS = s; crew.forEach((c, i) => { c.s = Math.max(0, s - offs[i]); c.air = null; c.nook = null; }); },
    stable: (g) => !unstable(g),
  };
  return L;
};

// Goal lines follow the climb and the fire.
sceneGoal("belltower", () => {
  const f = S.flags;
  if (f.beaconLit) return "The beacon is lit. Out through the door to the moors.";
  if (f.sparked) return "A little flame, and it needs help. Let Orrin lend a hand.";
  if (f.towerTop) {
    if (!f.shutterShut) return "The pitch is wet. Shut the open louvre so the rain stops blowing in.";
    if (!f.got_hairpin) return "Flint needs steel to strike on. Ask Nevira.";
    return "Strike a spark on the pitch-soaked wood.";
  }
  if (f.towerHalf) return "Keep climbing to the top of the tower.";
  return "Climb the spiral stair to the balefire.";
});
{
  const base = { towerHalf: 1, towerTop: 1 }, kit = ["mallet", "husk"];
  CHECKPOINTS.push(["Ch X: start of the climb", "belltower", {}, kit]);
  CHECKPOINTS.push(["Ch X: halfway up", "belltower", { towerHalf: 1 }, kit]);
  CHECKPOINTS.push(["Ch X: at the top", "belltower", base, kit]);
  CHECKPOINTS.push(["Ch X: before the spark", "belltower", { ...base, shutterShut: 1, got_hairpin: 1 }, [...kit, "hairpin"]]);
  CHECKPOINTS.push(["Ch X: balefire lit", "belltower", { ...base, shutterShut: 1, got_hairpin: 1, sparked: 1, beaconLit: 1, cutDone: 1 }, [...kit, "hairpin"]]);
  CHECKPOINTS.push(["Ch X: return visit", "belltower", { ...base, shutterShut: 1, got_hairpin: 1, sparked: 1, beaconLit: 1, cutDone: 1, back_belltower: 1 }, [...kit, "hairpin"]]);
}
solvedRoom("belltower", () => !!S.flags.beaconLit,
  [["", "The belltower stands quiet. High above, the balefire burns low, ticking and settling in the rain."],
    ["Dwarf", "Nobody on the stair now. Not even a beetle."]],
  [["", "The tower, quiet. The beacon still burns."]]);
