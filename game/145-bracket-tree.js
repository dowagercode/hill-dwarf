// 145-bracket-tree.js: Chapter XIII, The Bracket Tree (after the Spring of Akalea, before the grotto).
// The path on from the spring stops at the lip of a gorge. The road is somewhere below, in the green
// dark. The only way down is a huge old tree growing up out of the gorge, with shelf (bracket)
// mushrooms spiralling round its trunk. Same deep green, sun-shafted wood as Akalea, and Akalea's song.
//
// It plays like the belltower stair (110-belltower.js), but going DOWN, and hopping: the dwarf moves
// along the spiral of shelves (one number, s = metres along the path). Down/left or j/h go on, up/right
// or k/l go back (round the trunk, left is the way down as the camera sees it), or click a shelf.
// Every shelf ends in a gap: Space, the button, or a click on the gap
// (or the next shelf) hops down to the next one. Going back up is a scramble, done for you.
// Nevira (if she came along), Sir Wendeline and Orrin follow, and hop after him one at a time.
// Nobody gets hurt: a slip puts you back up the tree a shelf or two.
//
//   1. Woody and soft. Old grey brackets are hard as wood; pale new ones are soft. At three places
//      there are two shelves to hop to, one above the other: one grey, one pale. The pale ones hold
//      the dwarf, but fold under Sir Wendeline's armour: she scrambles back and won't try that one
//      again. He can't leave the stretch without her, so he goes back up and picks the grey shelf.
//      She grumbles the whole way. A hazelnut is wedged in the bark on the last shelf of the stretch.
//   2. Puffballs on the beat. Fat puffballs on the trunk swell, then burst with spores on the song's
//      big hits (L.onHit). Hop between bursts: a burst while he's in the air and he sneezes, and the
//      sneeze blows him back up a shelf. The company wait for a burst before they hop.
//   3. The squirrel. A red squirrel lives on the last shelf above the gorge floor, scolds the company,
//      and won't let anyone down until it gets a nut. The hazelnut from the bark is its own lost one.
//      Give it back, and down they go to the merchants' road (and on to the grotto mouth).
// Coming back: dusk, the squirrel asleep on its shelf, the puffballs glowing faintly, and a rope tied
// down the grey shelves for Sir Wendeline. The hops all happen by themselves. Poke a glowing puffball.

Object.assign(ITEMS, { hazelnut: ["🌰", "Hazelnut"] });

const BRACKET = { stuck: false, stretch: 0 };   // read by the goal line: Wendeline stuck, which stretch he is on

// Which way the dwarf came in: goLevel is wrapped (like the belltower does) and the room reads this.
const TREE_IN = { from: null, fresh: false };
{
  const plainGo = goLevel;
  goLevel = function (id, from) {
    if (id === "bracketTree") { TREE_IN.from = from || null; TREE_IN.fresh = true; }
    else if (treeUI.el) treeUI.el.hidden = true;
    return plainGo(id, from);
  };
}

// The on-screen buttons (Jump, or Upper / Lower at a fork) and the small hint line under the picture.
function treeUI() {
  if (treeUI.el) return treeUI.el;
  const el = document.createElement("div");
  el.style.cssText = "position:absolute;left:0;right:0;bottom:calc(var(--u)*11);display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*2);z-index:12;pointer-events:none";
  const btn = "pointer-events:auto;cursor:pointer;font:calc(var(--u)*5) var(--pxf);color:#fce890;background:rgba(10,18,8,.88);border:calc(var(--u)*.6) solid #6a8a2c;padding:calc(var(--u)*2) calc(var(--u)*4);text-shadow:calc(var(--u)*.5) calc(var(--u)*.5) 0 #000";
  el.innerHTML = `<div class="bToast" style="font:calc(var(--u)*4.6)/1.3 var(--pxf);color:#fff;text-shadow:calc(var(--u)) calc(var(--u)) 0 #000;text-align:center;max-width:90%"></div>
    <div style="display:flex;gap:calc(var(--u)*3)">
      <button class="bJump" style="${btn}" hidden></button><button class="bHi" style="${btn}" hidden></button><button class="bLo" style="${btn}" hidden></button>
    </div>`;
  el.hidden = true;
  stage.insertBefore(el, $("box"));
  el.querySelectorAll("button").forEach((b) => { b.onpointerdown = (e) => e.stopPropagation(); b.onclick = (e) => { e.stopPropagation(); b.blur(); treeUI.on && treeUI.on(b.className); }; });
  treeUI.el = el;
  return el;
}

// Orrin's talk is the hint: it points at the next step.
function bracketHint() {
  const f = S.flags;
  if (f.back_bracketTree) return [["Orrin", "A rope, and a sleeping squirrel. Somebody has been kind to this tree. Mind the glowing ones, dwarf."]];
  if (f.treeDown) return [["Orrin", "The road, as promised. On to the grotto, dwarf."]];
  if (f.squirrelPaid) return [["Orrin", "Down you hop, dwarf. The squirrel's in a forgiving mood. They don't last."]];
  if (f.squirrelAsked && has("hazelnut")) return [["Orrin", "Give it the nut, dwarf. Squirrels don't haggle. They just shout."]];
  if (f.squirrelAsked) return [["Orrin", "Squirrels forget where they hide half their nuts. Look in the bark, higher up."]];
  if (BRACKET.stretch === 2) return [["Orrin", "Watch them swell. Hop just after one goes off, never just before."]];
  if (BRACKET.stuck) return [["Orrin", "Grey and old is hard as wood. Pale and new is soft as cheese. Our knight is not soft as cheese."]];
  if (BRACKET.stretch === 1) return [["Orrin", "Mind the colours, dwarf. Not every shelf will hold a knight."]];
  return [["Orrin", "Down the tree, dwarf. One shelf at a time. You have the shortest legs, so you'll hop the most."]];
}

ROOM_CHAPTER.bracketTree = 13;
ROOM_NAMES.bracketTree = "The Bracket Tree";

LV.bracketTree = () => {
  const L = newLevel("bracketTree", "The Bracket Tree");
  const f = S.flags;
  const quiet = () => !!f.back_bracketTree;   // the second visit: dusk, a rope, every hop done for you
  let seed = 41; const rr = () => (seed = (seed * 16807) % 2147483647) / 2147483647;   // our own random numbers

  // ---- the shape of the path: shelves spiralling down round the trunk ----
  const RT = 1.45, R_IN = 1.2, R_OUT = 2.8, RW = 2.15, GAP = 0.85;
  // len: how long the shelf is along the path. drop: how far below the shelf before it (for a fork:
  // one drop for each of the two shelves; the shelf after a fork drops from the shelf before the fork).
  // st: the stretch. puff: a puffball by the gap before it. nut: the hazelnut. sq: the squirrel's shelf.
  const SPEC = [
    { len: 2.6, drop: 0, kind: "woody", st: 0, lip: true },
    { len: 1.8, drop: 0.6, kind: "woody", st: 1 },
    { len: 1.8, fork: [["soft", 0.45], ["woody", 1.8]], st: 1 },
    { len: 1.8, drop: 2.3, kind: "woody", st: 1 },
    { len: 1.8, fork: [["woody", 0.45], ["soft", 1.8]], st: 1 },
    { len: 1.8, drop: 2.3, kind: "woody", st: 1 },
    { len: 1.8, fork: [["soft", 0.45], ["woody", 1.8]], st: 1 },
    { len: 2.1, drop: 2.3, kind: "woody", st: 1, nut: true },
    { len: 1.7, drop: 0.65, kind: "woody", st: 2 },
    { len: 1.7, drop: 0.65, kind: "woody", st: 2, puff: true },
    { len: 1.7, drop: 0.65, kind: "woody", st: 2, puff: true },
    { len: 1.7, drop: 0.65, kind: "woody", st: 2, puff: true },
    { len: 1.7, drop: 0.65, kind: "woody", st: 2, puff: true },
    { len: 2.2, drop: 0.65, kind: "woody", st: 3, puff: true, sq: true },
    { len: 5.0, drop: 1.0, kind: "floor", st: 4, floor: true },
  ];
  const SH = [];
  {
    let s = 0, y = 0, ref = 0;
    SPEC.forEach((o, k) => {
      const sh = { k, a: s, b: s + o.len, st: o.st, puff: !!o.puff, nut: !!o.nut, sq: !!o.sq, lip: !!o.lip, floor: !!o.floor, off: [0, 0], groups: [] };
      if (o.fork) { sh.ys = o.fork.map(([, d]) => y - d); sh.kinds = o.fork.map(([kd]) => kd); ref = y; }
      else { y = (SH[k - 1] && SH[k - 1].ys.length > 1 ? ref : y) - o.drop; sh.ys = [y]; sh.kinds = [o.kind]; }
      SH.push(sh);
      s = sh.b + GAP;
    });
    const lift = -SH[SH.length - 1].ys[0];   // the floor of the gorge is y = 0
    SH.forEach((sh) => { sh.ys = sh.ys.map((v) => v + lift); });
  }
  const LAST = SH.length - 1, FLOOR = SH[LAST], S_END = FLOOR.b;
  const Y_TOP = SH[0].ys[0];
  const NUT_K = SH.findIndex((q) => q.nut), SQ_K = SH.findIndex((q) => q.sq), PUFF0 = SH.findIndex((q) => q.st === 2);
  const isFork = (k) => SH[k].ys.length > 1;
  const woodyPick = (k) => Math.max(0, SH[k].kinds.indexOf("woody"));
  const TH0 = 0.35;
  const ang = (s) => TH0 + s / RW;
  const at = (s, r) => [Math.cos(ang(s)) * r, Math.sin(ang(s)) * r];
  const shelfOf = (s) => { let k = 0; for (let i = 0; i <= LAST; i++) if (SH[i].a <= s + 1e-6) k = i; return k; };
  const yOn = (k, pick) => SH[k].ys[pick] + SH[k].off[pick];
  const SQ_S = SH[SQ_K].b - 0.45;   // where the squirrel sits, at the end of its shelf
  const hereNow = () => { const p = L.player.pos; return [p.x, p.y]; };   // a click on the tree "walks" to where he already is

  // ---- the gorge: rock walls, ferns and moss, the rim above with trees, the floor far below ----
  const WALL_R = 9.6, WALL_H = Y_TOP + 2.5;
  const wallG = new THREE.CylinderGeometry(WALL_R, WALL_R * 1.04, WALL_H + 2, 30, 1, true); wallG.translate(0, WALL_H / 2 - 1, 0);
  put(L, wallG, mat({ map: rockTex(), color: 0x7a8a68, rep: [16, 7], side: THREE.BackSide }));
  const rimG = new THREE.RingGeometry(WALL_R, 40, 30, 1); rimG.rotateX(-Math.PI / 2);
  put(L, rimG, mat({ map: T.grass, color: 0x6a9a50, rep: [30, 30] }), 0, WALL_H, 0);
  put(L, new THREE.CircleGeometry(WALL_R + 0.3, 30).rotateX(-Math.PI / 2), mat({ map: T.grass, color: 0x3a5a2e, rep: [10, 10] }), 0, 0, 0);
  const fernM = [0x3a6a2a, 0x4a7a32, 0x2e5a24, 0x5a8a3a].map((c) => mat({ color: c }));
  for (let i = 0; i < 90; i++) {   // ferns and moss clinging to the walls
    const a = rr() * Math.PI * 2, y = rr() * WALL_H, r = WALL_R - 0.15;
    const m = put(L, new THREE.ConeGeometry(0.25 + rr() * 0.3, 0.6 + rr() * 0.5, 4), fernM[i % 4], Math.cos(a) * r, y, Math.sin(a) * r, rr() * 3);
    m.rotation.z = (rr() - 0.5) * 1.2;
  }
  for (let i = 0; i < 26; i++) {   // ivy hanging down the rock
    const a = rr() * Math.PI * 2, top = WALL_H - rr() * 1.5, len = 2 + rr() * 5, r = WALL_R - 0.08;
    put(L, boxG(0.12, len, 0.04), mat({ color: 0x3a6a2a }), Math.cos(a) * r, top - len, Math.sin(a) * r, -a + Math.PI / 2);
  }
  // Trees round the rim, leaning over the gorge.
  const bark = mat({ color: 0x5a4632 }), leafCols = [0x3a6a2a, 0x4a7a32, 0x2e5a24, 0x5a8a3a];
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + rr() * 0.3, d = WALL_R + 1.2 + rr() * 3, s = 1.3 + rr() * 0.6;
    const g = group(L, Math.cos(a) * d, WALL_H, Math.sin(a) * d, rr() * 3);
    put(L, new THREE.CylinderGeometry(0.16 * s, 0.28 * s, 3.4 * s, 6).translate(0, 1.7 * s, 0), bark, 0, 0, 0, 0, null, g);
    [[0, 3.3, 1.3], [0.5, 2.7, 0.9], [-0.5, 2.9, 1.0], [0.1, 4.0, 0.9]].forEach(([dx, y, r], j) =>
      put(L, new THREE.IcosahedronGeometry(r * s, 0), mat({ map: T.leaves, color: leafCols[j % 4] }), dx * s, y * s, (j % 2 ? 0.3 : -0.2) * s, j, null, g));
  }
  // The rock ledge the path from the spring comes out on, reaching across to the tree.
  {
    const a = ang(0.9), len = WALL_R - R_OUT + 1.0, mid = R_OUT - 0.6 + len / 2;
    put(L, boxG(len, 0.7, 1.9), mat({ map: rockTex(), color: 0xb0b098, rep: [4, 1] }), Math.cos(a) * mid, Y_TOP - 0.7, Math.sin(a) * mid, -a);
    put(L, boxG(len, 0.04, 0.9), mat({ map: T.dirt || T.grass, color: 0x8a7a5a, rep: [4, 1] }), Math.cos(a) * mid, Y_TOP - 0.01, Math.sin(a) * mid, -a);
  }
  // Sunlight falling into the gorge in long gold shafts.
  const shaftM = mat({ color: 0xfff0b0, em: 1, alpha: 0.1, side: THREE.DoubleSide });
  const shafts = [[0.6, 5.5], [2.2, 6.4], [3.9, 5.0], [5.3, 6.8]].map(([a, d]) =>
    put(L, planeG(1.2, WALL_H + 4).translate(0, (WALL_H + 4) / 2, 0).rotateZ(0.22), shaftM, Math.cos(a) * d, -1, Math.sin(a) * d, -a));

  // ---- the tree ----
  const barkTex = C(16, 32, (x) => {
    x.fillStyle = "#5a4a3a"; x.fillRect(0, 0, 16, 32);
    for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? "#3e3226" : "#6a5844"; x.fillRect(i * 3 - 1 + (i % 3), 0, 1, 32); }
    for (let i = 0; i < 30; i++) { x.fillStyle = rr() < 0.5 ? "#4a3c2e" : "#78664e"; x.fillRect(rr() * 16 | 0, rr() * 32 | 0, 1, 2); }
    x.fillStyle = "#4a6a2a"; for (let i = 0; i < 14; i++) x.fillRect(rr() * 16 | 0, rr() * 32 | 0, 2, 1);   // moss
  }, false);
  const trunkH = WALL_H + 4;
  put(L, new THREE.CylinderGeometry(RT * 0.9, RT, trunkH, 14).translate(0, trunkH / 2, 0), mat({ map: barkTex, rep: [5, trunkH / 2] }));
  put(L, new THREE.CylinderGeometry(RT, RT * 1.45, 1.6, 14).translate(0, 0.8, 0), mat({ map: barkTex, rep: [6, 1] }));
  for (let i = 0; i < 7; i++) {   // roots, splayed out over the floor
    const a = (i / 7) * Math.PI * 2 + 0.3, r = put(L, boxG(2.6, 0.45, 0.5), mat({ map: barkTex, rep: [3, 1] }), Math.cos(a) * (RT + 0.9), -0.1, Math.sin(a) * (RT + 0.9), -a);
    r.rotation.z = -0.25;
  }
  // The crown, high over the rim.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, d = 1.5 + rr() * 2.5;
    put(L, new THREE.IcosahedronGeometry(2.2 + rr() * 1.4, 0), mat({ map: T.leaves, color: leafCols[i % 4] }), Math.cos(a) * d, trunkH + rr() * 2.5, Math.sin(a) * d, i);
  }

  // ---- the shelves ----
  const NAMES = { woody: "Old grey bracket", soft: "Pale new bracket" };
  const sector = (rTop, rBot, h, y, a0, a1, segs = 14) => {
    const g = new THREE.CylinderGeometry(rTop, rBot, h, segs, 1, false, Math.PI / 2 - a1, a1 - a0);
    g.translate(0, y - h / 2, 0);
    return g;
  };
  // Each shelf is one kind of real bracket fungus, drawn as growth rings that step down to the edge,
  // all in one vertex-coloured mesh per shelf (one draw call). The old grey ones (they hold anyone)
  // take turns between three: artist's conk (grey-brown, a white hoof of a rim), lacquered reishi
  // (glossy mahogany to an ochre edge) and turkey tail (thin, banded blue-grey and brown, frilly).
  // The pale new ones (soft) stay pale and frilly, so the puzzle still reads at a glance.
  // bands: outer ring first. rimH/underH: how thick the edge and the body. wave/freq: the frill.
  const FUNGI = {
    conk: { bands: [0x9a8a74, 0x8a7864, 0x7a6a56, 0x6a5a48], rim: 0xeee8d8, under: 0xe2dccb, rimH: 0.18, underH: 0.46, wave: 0.035, freq: 2.2 },
    reishi: { bands: [0xd8963a, 0xa8481e, 0x7c2c18, 0x5a1e12], rim: 0xf0d470, under: 0xc8a474, rimH: 0.1, underH: 0.36, wave: 0.07, freq: 3, em: 0.1 },
    turkey: { bands: [0xd6cab0, 0x585c70, 0x9c866a, 0x6a4a34, 0x8a90a4, 0x4a3a30], rim: 0xece4d0, under: 0xdcd2b8, rimH: 0.06, underH: 0.22, wave: 0.11, freq: 6 },
    soft: { bands: [0xfcf4e0, 0xf2e2c2, 0xf8ecd2], rim: 0xe8c890, under: 0xd8c8a0, rimH: 0.08, underH: 0.3, wave: 0.09, freq: 4.5, em: 0.18 },
  };
  const WOODY = ["conk", "reishi", "turkey"];
  // Bends the outer edge of a shelf piece into a frill. Only the outer part moves (by radius), and every
  // piece of one shelf uses the same phase, so the rings stay parallel.
  const frill = (g, amp, freq, ph, rEdge, rIn = 1.9) => {   // rIn: where the bending starts
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z);
      if (r < 1e-4) continue;
      const w = Math.max(0, Math.min(1, (r - rIn) / (rEdge - rIn))), th = Math.atan2(z, x);
      const dr = amp * Math.sin(th * freq + ph) * w;   // freq: waves per radian round the trunk
      p.setXYZ(i, x * (1 + dr / r), p.getY(i) + amp * 0.7 * Math.cos(th * freq * 0.8 + ph) * w, z * (1 + dr / r));
    }
    g.computeVertexNormals();
    return g;
  };
  // Joins pieces into one geometry with a colour per piece: [[geometry, 0xcolour], ...].
  const joinColoured = (parts) => {
    const pos = [], nor = [], uv = [], col = [], c = new THREE.Color();
    parts.forEach(([g0, hex]) => {
      const g = g0.index ? g0.toNonIndexed() : g0;
      c.set(hex);
      pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array);
      for (let i = 0; i < g.attributes.position.count; i++) col.push(c.r, c.g, c.b);
    });
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    out.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    out.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
    return out;
  };
  const shelfMats = {};
  // Only the conk is crusty enough for the rock texture; reishi and turkey tail show clean bands.
  const shelfMat = (sp) => shelfMats[sp] || (shelfMats[sp] = sp === "conk"
    ? mat({ vc: true, map: rockTex(), rep: [2, 2] }) : mat({ vc: true, em: FUNGI[sp].em || 0 }));
  // One shelf: the body under it, the rim, then rings stepping up toward the trunk. The top stays within
  // 0.07 of y0, where everyone stands.
  const shelfGeo = (sp, R, a0, a1, ph) => {
    const F = FUNGI[sp], n = F.bands.length, parts = [], inner = 1.6;
    parts.push([frill(sector(R - 0.08, R_IN + 0.25, F.underH, -F.rimH * 0.6, a0, a1, 48), F.wave, F.freq, ph, R), F.under]);
    parts.push([frill(sector(R, R + 0.02, F.rimH, 0, a0, a1, 48), F.wave, F.freq, ph, R), F.rim]);
    F.bands.forEach((hex, j) => {
      const r = R - 0.12 - (j * (R - 0.12 - inner)) / n;
      parts.push([frill(sector(r, r, 0.03, 0.012 + j * (0.055 / n), a0, a1, 48), F.wave, F.freq, ph, R), hex]);
    });
    return joinColoured(parts);
  };
  function shelfHot(k, pick) {
    return { name: SH[k].floor ? "Gorge floor" : NAMES[SH[k].kinds[pick]], run: () => clickShelf(k, pick), get stand() { return hereNow(); } };
  }
  SH.forEach((sh, k) => {
    if (sh.floor) return;
    sh.ys.forEach((y0, pick) => {
      const kind = sh.kinds[pick], a0 = ang(sh.a - 0.18), a1 = ang(sh.b + 0.12);
      const g = group(L, 0, y0, 0); sh.groups[pick] = g;
      const hot = shelfHot(k, pick), big = sh.lip ? 0.35 : 0;
      // Which fungus: soft is always pale; the woody ones take turns, so no two in a row match.
      const sp = kind === "woody" ? WOODY[(k + pick) % 3] : "soft";
      put(L, shelfGeo(sp, R_OUT + big, a0, a1, k * 1.7 + pick), shelfMat(sp), 0, 0, 0, 0, hot, g);
    });
    // A clickable (invisible) block over the gap after the shelf: hop across.
    if (k < LAST) {
      const nx = SH[k + 1], gs = (sh.b + nx.a) / 2, [gx, gz] = at(gs, RW), gy = (sh.ys[0] + nx.ys[0]) / 2;
      const hole = put(L, boxG(0.8, 1.0, R_OUT - R_IN), mat({ color: 0 }), gx, gy - 0.5, gz, -ang(gs),
        { name: "Gap", run: () => goTo(SH[PL.k].b - 0.15, () => jump(0)), get stand() { return hereNow(); } });
      hole.visible = false;
    }
  });
  // ---- little fungi all over: turkey tail rosettes up the trunk, conks on the gorge wall ----
  // All in one mesh (one draw call). A rosette is a few thin banded fans, stacked like roof tiles.
  {
    const parts = [], TT = [[0x585c70, 0xd6cab0], [0x6a4a34, 0x9c866a], [0x4a3a30, 0x8a90a4], [0x5a1e12, 0xf0d470]];
    const fan = (r, h, ph, cx, y, cz, face, bands) => {
      bands.forEach((hex, b) => {
        const rb = r * (1 - b * 0.38);
        const g = new THREE.CylinderGeometry(rb, rb * 0.92, h, 16, 1, false, Math.PI / 2 - face - 1.15, 2.3);
        frill(g, r * 0.1, 5, ph, rb, rb * 0.4); g.translate(cx, y + b * 0.012, cz);
        parts.push([g, hex]);
      });
    };
    for (let n = 0; n < 34; n++) {   // up the trunk, round every side
      const y = 0.9 + rr() * (Y_TOP + 1.5), face = rr() * Math.PI * 2, rT = RT * (1 - 0.1 * y / trunkH) - 0.05;
      const cols = TT[n % TT.length];
      for (let k = 0; k < 3 + (rr() * 3 | 0); k++) {
        const f2 = face + (rr() - 0.5) * 0.5, r = 0.28 + rr() * 0.26;
        fan(r, 0.05, n + k, Math.cos(f2) * rT, y - k * 0.17, Math.sin(f2) * rT, f2, cols);
      }
    }
    for (let n = 0; n < 10; n++) {   // big artist's conks on the gorge wall, facing in
      const a = rr() * Math.PI * 2, y = 1.2 + rr() * (Y_TOP - 1), r = 0.5 + rr() * 0.5, wr = WALL_R - 0.05;
      const face = a + Math.PI, cx = Math.cos(a) * wr, cz = Math.sin(a) * wr;
      const g = new THREE.CylinderGeometry(r, r * 0.6, 0.28, 12, 1, false, Math.PI / 2 - face - 1.3, 2.6);
      g.translate(cx, y, cz); parts.push([g, 0x7a6a56]);
      const rim = new THREE.CylinderGeometry(r + 0.02, r + 0.02, 0.1, 12, 1, false, Math.PI / 2 - face - 1.3, 2.6);
      rim.translate(cx, y - 0.1, cz); parts.push([rim, 0xeee8d8]);
    }
    put(L, joinColoured(parts), mat({ vc: true }));
  }
  // The floor of the gorge, where the road runs: a clickable strip along the path round the roots.
  for (let s = FLOOR.a; s < FLOOR.b; s += 0.8) {
    const [x, z] = at(s, RW);
    const m = put(L, boxG(0.9, 0.1, 1.4), mat({ color: 0 }), x, -0.05, z, -ang(s), shelfHot(LAST, 0));
    m.visible = false;
  }
  // The merchants' road: old cobbles from the foot of the tree to the wall, and on through a cleft in the rock.
  {
    const a = ang(S_END), len = WALL_R - RW + 0.5, mid = RW + len / 2;
    put(L, boxG(len, 0.03, 1.4), mat({ map: T.stone, color: 0x8a8070, rep: [len / 1.2, 1] }), Math.cos(a) * mid, 0, Math.sin(a) * mid, -a);
    put(L, boxG(0.2, 3.2, 1.8), mat({ color: 0x0a120a }), Math.cos(a) * (WALL_R - 0.05), 0, Math.sin(a) * (WALL_R - 0.05), -a);
  }

  // ---- the rope (second visit): tied shelf to shelf down the grey ones of the first stretch ----
  const rope = group(L, 0, 0, 0);
  {
    const ropeM = mat({ color: 0xc8a868 }), pts = [];
    SH.forEach((sh, k) => {
      if (sh.st > 1) return;
      const y = sh.ys[woodyPick(k)] + 0.85;
      [sh.a + 0.1, sh.b - 0.1].forEach((s) => { const [x, z] = at(s, R_OUT - 0.25); pts.push(new THREE.Vector3(x, y, z)); });
    });
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], len = p.distanceTo(q);
      const m = put(L, new THREE.CylinderGeometry(0.025, 0.025, len, 4), ropeM, (p.x + q.x) / 2, (p.y + q.y) / 2, (p.z + q.z) / 2, 0, null, rope);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize());
      if (i % 2 === 0) put(L, new THREE.SphereGeometry(0.06, 5, 3), ropeM, p.x, p.y, p.z, 0, null, rope);
    }
  }

  // ---- the puffballs, on the trunk by the gaps of the second stretch ----
  const puffs = [];
  SH.forEach((sh, k) => {
    if (!sh.puff) return;
    const pv = SH[k - 1], gs = (pv.b + sh.a) / 2, a = ang(gs), y = (pv.ys[0] + sh.ys[0]) / 2 + 0.55;
    [[0, 0.42, 0], [0.32, 0.26, -0.25], [-0.3, 0.22, 0.3]].forEach(([da, r, dy], j) => {
      const aa = a + da / RW, rad = RT * 0.95 + r * 0.7;
      const m = mat({ color: 0xf2ecd8, em: 0.15 });
      const hot = { name: "Puffball", run: () => say(puffLines()), get stand() { return hereNow(); } };
      Object.defineProperty(hot, "name", { get: () => quiet() ? "Glowing puffball" : "Puffball" });
      const o = put(L, new THREE.SphereGeometry(r, 9, 7), m, Math.cos(aa) * rad, y + dy, Math.sin(aa) * rad, 0, hot);
      o.scale.y = 0.88;
      puffs.push({ o, m, r, burst: 0, ph: rr() * 6, k, x: Math.cos(aa) * (rad + r), y: y + dy, z: Math.sin(aa) * (rad + r) });
    });
  });
  const PUFF_GLOW = (() => { const [x, z] = at(SH[PUFF0 + 2].a, R_OUT); return [x, SH[PUFF0 + 2].ys[0] + 1, z]; })();
  const spores = riser(L, "smoke", 1.3, 0.16, [0xe8d870, 0xd8c860, 0xf0e090, 0xc8d070]);
  const glowSpores = riser(L, "bubble", 3.2, 0.05, [0xd8ff90, 0xb0ffb0, 0xf0ffb0]);

  // ---- the hazelnut in the bark ----
  const NUT_S = (SH[NUT_K].a + SH[NUT_K].b) / 2 + 0.25;
  {
    const a = ang(NUT_S), y = SH[NUT_K].ys[0] + 0.75, r = RT * 0.94;
    const nut = group(L, Math.cos(a) * r, y, Math.sin(a) * r, -a + Math.PI / 2, {
      name: "Something in the bark", show: () => !f.got_hazelnut,
      run: () => goTo(NUT_S, () => say(takeNut())), get stand() { return hereNow(); },
    });
    put(L, boxG(0.16, 0.42, 0.12), mat({ color: 0x1a1008 }), 0, -0.12, 0, 0, null, nut);   // the crack
    put(L, new THREE.SphereGeometry(0.09, 7, 5), mat({ color: 0xa06a32, em: 0.25 }), 0, 0.02, 0.07, 0, null, nut);
    put(L, new THREE.SphereGeometry(0.07, 6, 3, 0, Math.PI * 2, 0, Math.PI / 2), mat({ color: 0x6a4a22 }), 0, 0.07, 0.07, 0, null, nut);
    put(L, boxG(0.5, 0.5, 0.3), mat({ alpha: 0 }), 0, -0.2, 0, 0, null, nut);   // easier to click
  }
  function takeNut() {
    if (f.got_hazelnut) return [];
    return [["", "Something round is wedged deep in a crack in the bark. A hazelnut, tucked away for winter and forgotten."],
      f.squirrelAsked ? ["Dwarf", "A hazelnut. I know a squirrel who's short of one."] : ["Dwarf", "Somebody's larder. I'll mind it for them."],
      ...take("hazelnut")];
  }

  // ---- the squirrel ----
  if (!SPR.squirrel) {
    const pal = { T: "#d8743a", r: "#b8502a", e: "#8a3a1a", k: "#100800", n: "#3a1a10", c: "#f0d8b0", d: "#6a2a10", w: "#fff4e0" };
    pixelSprite("squirrel", [
      ".TT...........",
      "TTTT......e...",
      "TTTTT....ere..",
      "TTTTT...rrrrr.",
      ".TTTT..rrrkwrn",
      "..TTT..rrrrrr.",
      "...TT.rrrrrr..",
      "....TrrrrrccT.",
      "....rrrrrccc..",
      "...rrrrrrcc...",
      "...rrr.rr.....",
      "..dd...dd.....",
    ], pal);
    pixelSprite("squirrelSleep", [
      "..............",
      "..............",
      "..............",
      "..............",
      "......TTTT....",
      "....TTTTTTT...",
      "...TTrrrrTTT..",
      "..TTrrkkrrTT..",
      "..TrrrrrrrrT..",
      "..rrrrcccrrr..",
      "..drrrrrrrrd..",
      "...dd....dd...",
    ], pal);
  }
  const sqHole = (() => {   // its hole in the trunk, just above the shelf
    const a = ang(SQ_S - 0.4), y = SH[SQ_K].ys[0] + 1.25, r = RT * 0.95;
    return put(L, new THREE.CircleGeometry(0.2, 8), mat({ color: 0x0a0604 }), Math.cos(a) * r, y, Math.sin(a) * r, -a + Math.PI / 2);
  })();
  const squirrel = addChar(L, "squirrel", 0, 0, 0.55, {
    name: "Red squirrel", show: () => !f.squirrelPaid || quiet(),
    run: () => squirrelTalk(), get stand() { return hereNow(); },
    use: { hazelnut: () => giveNut(), mallet: () => [["Squirrel", "Hammer! He's got a hammer! Chk chk chk!"]],
      springWater: () => [["Squirrel", "Water? I live on a tree in a gorge. I've got water. Nuts! Bring nuts!"]] },
  }, "Squirrel");
  Object.defineProperty(squirrel.body.userData.hot, "name", { get: () => quiet() ? "Sleeping squirrel" : "Red squirrel" });
  squirrel.show = () => !f.squirrelPaid || quiet() || sqRun > 0;
  const sqSnore = put(L, planeG(0.5, 0.16), mat({ map: snoreTex(), alpha: 1, em: 1 }), 0, 0, 0);
  let sqRun = 0;   // the squirrel whisking up the trunk to its hole
  const onSq = () => PL.k === SQ_K && !PL.air;
  function squirrelTalk() {
    if (quiet()) return say([["", "The squirrel is asleep on its shelf in a heap of nutshells, its tail over its nose."], ["Squirrel", "Mm. Mine. All mine..."]]);
    if (PL.k < SQ_K) return say(f.squirrelAsked ? [["Squirrel", "Chk chk! I can see you up there! No nut, no down!"]]
      : [["", "Far below, on the very last shelf, something small and red is watching the company come down."]]);
    if (!f.squirrelAsked) return say(squirrelScold());
    return say(has("hazelnut") ? [["Squirrel", "What's that in your pocket? It smells like mine. Chk!"]] : [["Squirrel", "No nut, no down! Chk chk!"]]);
  }
  function squirrelScold() {
    return [["", "A red squirrel bursts out of a hole in the trunk and plants itself at the end of the shelf, tail up like a flag."],
      ["Squirrel", "Chk chk chk! Off! Out! Mine! This shelf is mine!"],
      ["Dwarf", "We only want to get down."],
      ["Squirrel", "Down is mine too! All of down! Somebody has been stealing my nuts, and it was you."],
      ["Orrin", "I have never stolen a nut in my life."],
      ["Squirrel", "Big hat. Very suspicious. Bring me a nut, and maybe. Maybe! Chk!"], flag("squirrelAsked")];
  }
  function giveNut() {
    if (f.squirrelPaid) return [["Dwarf", "It's had its nut."]];
    if (!onSq()) return [["Dwarf", "I'd have to throw it. And I'd miss."]];
    return [["", "The dwarf holds out the hazelnut."],
      ["Squirrel", "My nut! That's my nut! I put it in the bark last autumn and forgot where!"],
      ["Squirrel", "Hmph. An honest beard. Go on, then. Down you go. Don't touch anything."],
      () => { remove("hazelnut"); f.squirrelAsked = true; f.squirrelPaid = true; sqRun = 1.2; save(); },
      ["", "The squirrel stuffs the nut in its cheek and whisks up the trunk into its hole."],
      ["Sir Wendeline", "Beaten back by a squirrel, and we paid it with its own nut. I'll leave that out of the ballad."]];
  }

  // ---- the second visit's bonus: poke a glowing puffball ----
  function puffLines() {
    if (!quiet()) return [["Dwarf", "Fat as a pudding, and full of sneeze. I'll keep my nose out of it."]];
    return [["", "The dwarf pokes the nearest glowing puffball. It sighs out a slow cloud of green-gold sparks that drift up the tree like fireflies."],
      () => { puffs.forEach((p) => { for (let i = 0; i < 5; i++) glowSpores.spawn(p.x + (rr() - 0.5) * 0.4, p.y, p.z + (rr() - 0.5) * 0.4); }); f.pokedPuff = true; save(); },
      ["Sir Wendeline", "Oh. Oh, that's lovely. Don't breathe it."],
      ["Dwarf", "Ah... ah... No. Not this time."]];
  }

  // Ways out: back up to the spring (at the top), and the merchants' road (at the foot, once found).
  {
    const [x, z] = at(-0.15, R_OUT + 0.9);
    const g = exitPost(L, x, z, { name: "Path back to the spring", exit: true, run: () => goTo(0.12, () => goLevel("akalea", L.id)), get stand() { return hereNow(); } }, "SPRING");
    g.position.y = Y_TOP;
    const [rx, rz] = at(S_END + 0.2, RW + 1.2);
    exitPost(L, rx, rz, { name: "The merchants' road", exit: true, show: () => !!f.treeDown,
      run: () => goTo(S_END - 0.25, () => goLevel("grottoMouth", L.id)), get stand() { return hereNow(); } }, "ROAD");
  }
  L.entries.akalea = [0, 2.2]; L.entries.grottoMouth = [0, 2.2];   // (the room places everyone itself)
  L.start = [0, 2.2]; L.walk = [-3, 3, -3, 3];

  // ---- the company ----
  const wLines = () => {
    if (quiet()) return [["Sir Wendeline", "A rope, just for me. Somebody up there likes knights."]];
    if (f.treeDown) return [["Sir Wendeline", "Flat ground. I'm never leaving it again. Until the next tree."]];
    if (PL.k >= SQ_K) return [["Sir Wendeline", "Held up by a squirrel. Don't tell the order."]];
    if (BRACKET.stretch === 2) return [["Sir Wendeline", "Hop after it bursts, friend. Not during. I'm learning."]];
    if (BRACKET.stuck) return [["Sir Wendeline", "Nothing pale. Find me something old and grey and miserable. Like Orrin."]];
    return [["Sir Wendeline", "Down a tree, in armour, on mushrooms. Put that on my stone."]];
  };
  const { knight, wizard } = company(L, { w: [0.6, 2.2], o: [-0.6, 2.2], wSay: wLines, oSay: bracketHint });
  const nev = neviraFollows(L, 0.3, 2.4, () => (typeof nevSay === "function" ? nevSay(L)() : []),
    { hazelnut: () => [["Nevira", "Not mine. I only steal from Father."]], springWater: () => [["Nevira", "No, thank you. I'd like to remember my own name today."]] });
  nev.follow = null;
  L.nevira = nev; nev.mode = "tree"; nev.leaving = 0;
  nev.show = () => !!f.neviraAlong; nev.body.userData.hot.show = () => !!f.neviraAlong;
  let crew = [];
  const OFFS = [0.75, 1.45, 2.15];

  // ---- state ----
  const PL = { s: 0.6, k: 0, pick: {}, air: null, fall: 0, goal: null, goalCb: null, bob: 0, face: 1 };
  let clock = 0, camS = 0.6, camY = Y_TOP, started = false, vt = 0, prevVt = 0;
  let toastT = 0, toastTxt = "", sneezes = 0, sags = 0, refusedGate = 0, landed = 0, grumbles = {};
  let hold = false;   // (tests: freeze the room for a screenshot)
  const talkingNow = () => busy || talking() || hold;
  const mine = () => L.cams.some((c) => c.c === curCam);   // is this room the one on screen?
  const toast = (t, sec = 2.8) => { toastTxt = t; toastT = sec; };

  L.groundY = (x, z) => {
    for (const c of L.chars) if (c.pos.x === x && c.pos.y === z && c.gy !== undefined) return c.gy;
    return 0;
  };

  // ---- the song: the puffballs burst on the big hits ----
  const MAP = SONG_MAPS[13];
  const live = () => !!(MAP && MUSIC.ch === 13 && !MUSIC.next && !MUSIC.el.paused && MUSIC.el.currentTime > 0);
  const songT = () => live() ? MUSIC.el.currentTime : vt;     // (music off or not playing: a stand-in clock)
  const nextHitIn = () => {
    const t = songT(), h = MAP.hits.find((x) => x > t + 0.01);
    return h !== undefined ? h - t : MAP.dur - t + MAP.hits[0];
  };
  function burst() {
    if (quiet()) return;
    puffs.forEach((p) => { p.burst = 1; for (let i = 0; i < 4; i++) spores.spawn(p.x + (rr() - 0.5) * 0.3, p.y + (rr() - 0.3) * 0.3, p.z + (rr() - 0.5) * 0.3, 1.4); });
    // In the air by a puffball just as it goes off: he sneezes, and it blows him back up the tree.
    const a = PL.air;
    if (a && a.puff && !a.back && a.t > 0.12 && !talkingNow()) sneeze();
  }
  L.onHit = () => { if (live()) burst(); };
  L.onBeat = (i) => { if (!quiet() && !f.squirrelPaid && i % 2 === 0) squirrel.hopT = 0.2; };

  // ---- moving along the path ----
  const goTo = (s, cb) => { PL.goal = s; PL.goalCb = cb || null; };
  const curY = () => PL.air ? PL.air.yNow : yOn(PL.k, PL.pick[PL.k] ?? 0);
  // How far along his own shelf he may walk.
  const hiLimit = (k) => k === SQ_K && !f.squirrelPaid && !quiet() ? SQ_S - 0.55 : k === LAST ? S_END - 0.2 : SH[k].b - 0.12;
  const loLimit = (k) => k === 0 ? 0.05 : SH[k].a + 0.12;
  const atEdge = () => !PL.air && PL.fall <= 0 && PL.k < LAST && PL.s >= SH[PL.k].b - 1.0;
  const airDur = (k1, back) => back ? 0.45 : quiet() ? 0.4 : SH[k1].puff ? 0.5 : 0.7;
  function startAir(who, k1, pick, s1, back) {
    const y0 = who === PL ? curY() : yOn(who.k, who.pick[who.k] ?? 0);
    who.air = { t: 0, dur: airDur(k1, back), s0: who.s, s1, y0, yNow: y0, k1, pick, back: !!back,
      puff: !back && SH[k1].puff && !quiet(), h: back ? 0.35 : 0.5 };
  }
  // Hop down to the next shelf (pick: which of the two at a fork). Returns true if it did something.
  function jump(pick = 0) {
    if (!started || talkingNow() || PL.air || PL.fall > 0 || PL.k >= LAST) return false;
    const k = PL.k, nx = k + 1;
    // Not at the edge yet (anywhere on the shelf): walk to it, then hop.
    if (PL.s < hiLimit(k) - 0.2) { goTo(hiLimit(k), () => jump(pick)); return true; }
    if (!isFork(nx)) pick = 0;
    if (quiet()) pick = isFork(nx) ? woodyPick(nx) : 0;
    // The first stretch can't be left without Sir Wendeline.
    if (k === NUT_K && !quiet() && (knight.k < NUT_K || knight.air)) {
      refusedGate++;
      toast(BRACKET.stuck ? "Sir Wendeline is stuck up above a pale shelf. Go back up and find her a grey one." : "Wait for Sir Wendeline.", 3.4);
      return true;
    }
    if (nx === LAST && !f.squirrelPaid && !quiet()) { toast("The squirrel won't let anybody down. Chk chk chk!"); return true; }
    PL.goal = null; PL.goalCb = null;
    startAir(PL, nx, pick, SH[nx].a + 0.35, false);
    return true;
  }
  // Back up onto the shelf before (a scramble, done for you when he walks back past a shelf's start).
  function scrambleBack(who, k) {
    const pk = k - 1, pick = who.pick[pk] ?? woodyPick(pk);
    startAir(who, pk, pick, SH[pk].b - 0.2, true);
  }
  function sneeze() {
    sneezes++;
    const k1 = PL.air.k1, back = Math.max(PUFF0, k1 - 2);
    const y0 = PL.air.yNow;
    PL.air = { t: 0, dur: 0.6, s0: PL.s, s1: SH[back].a + 0.5, y0, yNow: y0, k1: back, pick: 0, back: true, puff: false, h: 0.8, sneeze: true };
    toast("Ah... ah... ACHOO! The sneeze blows him back up the tree.", 3);
    if (sneezes === 1) setTimeout(() => { if (!talking()) say([["Sir Wendeline", "Bless you."]]); }, 900);
  }
  function clickShelf(k, pick) {
    if (!started) return;
    if (quiet()) return goTo(Math.min(hiLimit(k), Math.max(loLimit(k), (SH[k].a + SH[k].b) / 2)));
    if (k === PL.k + 1 && PL.s >= SH[PL.k].b - 1.2) return goTo(hiLimit(PL.k), () => jump(pick));
    if (k === PL.k && SH[k].ys.length > 1 && (PL.pick[k] ?? 0) !== pick) return;   // the other shelf of the fork he's on
    goTo(Math.min(hiLimit(k), Math.max(loLimit(k), (SH[k].a + SH[k].b) / 2)));
  }
  // Space: hop at an edge; down on the gorge floor, along the road. (Every thing here stands where he is, so the
  // engine's "nearest thing" would always pick a door: the room keeps the action key for itself.)
  const act = () => {
    if (PL.k === LAST && f.treeDown && !PL.air) { goTo(S_END - 0.25, () => goLevel("grottoMouth", L.id)); return true; }
    return jump(0);
  };
  L.ownsAction = () => started && mine();
  L.onAction = (e) => { if (e.key !== " " && e.key !== "Enter" || talkingNow()) return false; act(); return true; };
  treeUI.on = (cls) => { if (!mine()) return; if (cls === "bJump") jump(0); else if (cls === "bHi") jump(0); else if (cls === "bLo") jump(1); };

  const place = (c, s, y, r) => { const [x, z] = at(s, r); c.pos.set(x, z); c.gy = y; };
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
  const faceAlong = (c, s, sgn) => { const th = ang(s); setFace(c, -Math.sin(th), Math.cos(th), sgn); };
  // An air move: along the path, with an arc. Returns true when it has landed.
  function airStep(who, dt) {
    const a = who.air; a.t += dt;
    const k = Math.min(1, a.t / a.dur);
    who.s = a.s0 + (a.s1 - a.s0) * k;
    const y1 = yOn(a.k1, a.pick);
    a.yNow = a.y0 + (y1 - a.y0) * k + Math.sin(k * Math.PI) * a.h;
    return k >= 1;
  }

  // ---- the dwarf, every frame ----
  function dwarfStep(dt) {
    const p = L.player;
    if (p.onArrive) { const cb = p.onArrive; p.onArrive = null; p.target = null; cb(); }   // a click on a thing fires here
    p.target = null;
    let dir = 0;
    if (!talkingNow()) {
      let on = 0, back = 0;
      heldKeys.forEach((k) => { if (!KEY_DIRS[k]) return; if (k === "arrowdown" || k === "j" || k === "arrowleft" || k === "h") on = 1; else back = 1; });
      dir = on - back;
    }
    const speed = quiet() ? 3.4 : 2.4;
    let moved = 0;
    if (PL.fall > 0) PL.fall -= dt;
    if (PL.air) {
      const a = PL.air;
      moved = a.s1 > a.s0 ? 1 : -1;
      if (airStep(PL, dt)) {
        PL.air = null; PL.k = a.k1; PL.pick[a.k1] = a.pick; PL.s = a.s1;
        if (a.sneeze) PL.fall = 0.6;
        if (!a.back) {
          landedOn(a.k1, a.pick);
          // Step on off the landing spot, to make room for the company hopping after him.
          if (!quiet() && PL.goal === null) { const room = a.k1 === LAST ? OFFS[2] + 1.0 : 0.8; PL.goal = Math.min(hiLimit(a.k1), a.s1 + room); PL.goalCb = null; }
        }
      }
    } else if (PL.fall <= 0) {
      let ds = 0;
      if (dir) { PL.goal = null; PL.goalCb = null; ds = dir * speed * dt; }
      else if (PL.goal !== null) {
        const d = PL.goal - PL.s;
        if (Math.abs(d) < 0.05) { const cb = PL.goalCb; PL.goal = null; PL.goalCb = null; if (cb) cb(); }
        else ds = Math.sign(d) * Math.min(Math.abs(d), speed * dt);
      }
      const k = PL.k, hi = hiLimit(k), lo = loLimit(k);
      let ns = PL.s + ds;
      if (ns > hi) {
        if (quiet() && k < LAST && ds > 0) { PL.s = hi; jump(); ns = PL.s; }
        else { ns = hi; if (PL.goal !== null && PL.goal > hi + 0.01) { PL.goal = null; PL.goalCb = null; } }   // walked to the edge: now hop
      }
      if (ns < lo && !PL.air) {
        if (k > 0 && ds < 0) { PL.s = lo; scrambleBack(PL, k); ns = PL.s; }
        else ns = lo;
      }
      if (!PL.air) { moved = Math.abs(ns - PL.s) > 1e-4 ? Math.sign(ns - PL.s) : 0; PL.s = ns; }
    }
    PL.moving = !!moved;
    const y = curY();
    place(p, PL.s, y, RW);
    if (moved) { PL.bob += dt; faceAlong(p, PL.s, moved); }
    p.yOff = PL.air ? 0 : moved ? Math.abs(Math.sin(PL.bob * 11)) * 0.08 : PL.fall > 0 ? Math.abs(Math.sin(clock * 20)) * 0.12 : 0;
    p.scaleMul = PL.air && PL.air.sneeze ? 1 + Math.sin(PL.air.t * 30) * 0.06 : 1;
  }

  // Landing somewhere for the first time: the story beats along the way.
  function landedOn(k, pick) {
    landed++;
    const sh = SH[k];
    if (sh.kinds[pick] === "soft" && !quiet()) sh.bounce = Math.max(sh.bounce || 0, 0.5);   // springy under a dwarf
    if (quiet()) return;
    if (k === PUFF0 && !f.treeS1) { f.treeS1 = true; save(); }
    if (k === PUFF0 && !f.puffSeen) {
      say([["", "Lower down, fat white puffballs grow out of the bark, each as big as a dwarf's head."],
        ["", "As he watches, one swells, and goes off with a soft pff, right on the beat. A cloud of yellow dust."],
        ["Orrin", "Spores. Breathe those in mid-hop, and you'll sneeze yourself straight back up the tree."],
        ["Dwarf", "So I hop just after they go off. Not before."], flag("puffSeen")]);
    }
    if (k === SQ_K) { if (!f.treeS2) { f.treeS2 = true; save(); } if (!f.squirrelAsked) say(squirrelScold()); }
    if (k < LAST && isFork(k + 1) && !f.saw_fork) { f.saw_fork = true; save(); toast("Two shelves below: one above the other. Hover to see what they are.", 4); }
  }

  // ---- the company, every frame ----
  //  - They keep a little way behind him along the path. At a gap they wait at the edge, then hop one
  //    at a time, each waiting until the one in front has landed and moved along.
  //  - At a fork they take the shelf he took. A pale one folds under Sir Wendeline: she scrambles back
  //    and won't try it again (until he has picked the other one).
  //  - By the puffballs they only hop just after a burst.
  //  - If he goes back up, they go back up ahead of him.
  function crewStep(dt) {
    crew = [...(f.neviraAlong ? [nev] : []), knight, ...(f.orrinGone ? [] : [wizard])];
    crew.forEach((c, i) => {
      const ahead = i ? crew[i - 1] : PL;
      const sOf = (q) => q.air && !q.air.back ? q.air.s0 : q.s;   // someone mid-hop still counts as at the edge
      const base = sOf(PL), aheadS = sOf(ahead);
      let want = Math.min(base - OFFS[i], aheadS - 0.6);
      let mv = 0;
      if (c.air) {
        const a = c.air;
        mv = a.s1 > a.s0 ? 1 : -1;
        if (airStep(c, dt)) {
          c.air = null; c.k = a.k1; c.pick[a.k1] = a.pick; c.s = a.s1;
          if (!a.back && SH[a.k1].kinds[a.pick] === "soft" && !quiet()) {
            if (c === knight) { c.sag = { t: 0, k: a.k1, pick: a.pick }; }
            else SH[a.k1].bounce = Math.max(SH[a.k1].bounce || 0, 0.5);
          }
          if (!a.back && c === knight) knightLanded(a.k1, a.pick);
        }
      } else if (c.sag) {
        // The pale shelf folds under her armour, and she scrambles back up.
        c.sag.t += dt;
        const sh = SH[c.sag.k];
        sh.off[c.sag.pick] = -Math.min(1, c.sag.t / 0.5) * 0.55;
        c.yOff = Math.abs(Math.sin(c.sag.t * 18)) * 0.06;
        if (c.sag.t > 0.95) {
          const { k, pick } = c.sag; c.sag = null; c.yOff = 0;
          c.refused = { k, pick };
          scrambleBack(c, k);
          sh.spring = 1;   // and the shelf comes slowly back up
          wendelineSagged();
        }
        mv = 0;
      } else {
        const k = c.k, sh = SH[k], hi = k === LAST ? S_END - 0.2 : sh.b - 0.15, lo = k === 0 ? 0.05 : sh.a + 0.1;
        if (want > hi + 0.05 && k < LAST) {
          const nx = k + 1, pick = quiet() ? (isFork(nx) ? woodyPick(nx) : 0) : (PL.pick[nx] ?? 0);
          const edge = hi;
          if (c.s >= edge - 0.05) {
            const busyGap = [PL, ...crew].some((q) => q !== c && q.air && !q.air.back && q.air.k1 === nx);
            const landing = SH[nx].a + 0.35;
            const clear = aheadS >= landing + 0.55 || ahead.k > nx;
            const refused = c.refused && c.refused.k === nx && c.refused.pick === pick && !quiet();
            const puffOk = !SH[nx].puff || quiet() || nextHitIn() > 0.62;
            const allowed = !(nx === LAST && !f.squirrelPaid && !quiet());
            if (!busyGap && clear && !refused && puffOk && allowed && !talkingNow()) startAir(c, nx, pick, landing, false);
          } else { const d = edge - c.s; c.s += Math.sign(d) * Math.min(Math.abs(d), 3.0 * dt); mv = 1; }
        } else if (want < lo - 0.2 && k > 0) {
          if (c.s > lo + 0.05) { c.s = Math.max(lo, c.s - 3.2 * dt); mv = -1; }
          else scrambleBack(c, k);
        } else {
          const target = Math.max(lo, Math.min(hi, want)), d = target - c.s;
          const step = Math.min(Math.abs(d), 3.0 * dt);
          c.s += Math.sign(d) * step;
          mv = Math.abs(d) > 0.03 ? Math.sign(d) : 0;
        }
        c.walkT += mv ? dt : 0;
        if (!c.sag) c.yOff = mv ? Math.abs(Math.sin(c.walkT * 11)) * 0.08 : 0;
      }
      // Once he has gone back and picked another shelf, she'll try again.
      if (c.refused && (PL.pick[c.refused.k] ?? 0) !== c.refused.pick) c.refused = null;
      const y = c.air ? c.air.yNow : yOn(c.k, c.pick[c.k] ?? 0);
      place(c, c.s, y, RW + (i === crew.length - 1 ? -0.12 : i === 0 ? 0.1 : 0));
      if (c.air) c.yOff = 0;
      c.target = null; c.follow = null;
      if (mv) faceAlong(c, c.s, mv);
      else c.face = L.player.face;
    });
    BRACKET.stuck = !!knight.refused || !!knight.sag;
  }
  function wendelineSagged() {
    sags++;
    if (sags === 1 && !f.sawSag) {
      say([["", "The pale shelf folds under Sir Wendeline like a wet hat. She grabs the shelf above and hauls herself back up, clanking."],
        ["Sir Wendeline", "Soft! It's soft! Like standing on a pudding!"],
        ["Dwarf", "It held me."],
        ["Sir Wendeline", "You're made of beard and stubbornness. I'm made of iron. Find me a hard one."], flag("sawSag")]);
    } else say(sags % 2 ? [["Sir Wendeline", "Pudding again! The grey ones, friend. The grey ones!"]]
      : [["Sir Wendeline", "Not that one. I've done pudding once today."]]);
  }
  // She grumbles the whole way down (once at each place, the first time).
  function knightLanded(k, pick) {
    if (quiet()) return;
    const key = k + ":" + pick;
    if (grumbles[key]) return;
    grumbles[key] = true;
    if (SH[k].kinds[pick] === "soft") return;
    const forks = SH.map((q, j) => j).filter(isFork), fi = forks.indexOf(k);
    const line = fi === 0 ? [["Sir Wendeline", "My mother said I'd end up up a tree. She never said I'd have to come down one."]]
      : fi === 1 ? [["Sir Wendeline", "I'm standing on a mushroom. In full plate. Don't tell the order."]]
      : fi === 2 ? [["Sir Wendeline", "If this one holds, I'm naming my next horse after it."]]
      : k === NUT_K ? [["Sir Wendeline", "Hard as a table. I could weep."]]
      : k === PUFF0 + 1 ? [["Sir Wendeline", "If I sneeze in this helmet, I'll deafen myself."]]
      : null;
    if (line && !f["grumble_" + k]) { f["grumble_" + k] = true; save(); setTimeout(() => { if (!talking() && mine()) say(line); }, 250); }
  }
  // Everyone down on the gorge floor: the road.
  function checkDown() {
    if (f.treeDown || quiet()) return;
    if (PL.k !== LAST || PL.air) return;
    if (crew.some((c) => c.k !== LAST || c.air)) return;
    f.treeDown = true; save(); renderExits();
    say([["", "One last hop, and the dwarf's boots sink into deep, soft moss. The floor of the gorge."],
      ["", "Between the ferns runs a strip of old cobbles, worn smooth by cartwheels. The merchants' road."],
      ["Dwarf", "Told you. It was down here all along."],
      ["Sir Wendeline", "Flat ground! Honest, flat, sensible ground. I could kiss it."],
      ["Orrin", "Please don't. On to the grotto."]]);
  }

  // ---- cameras ----
  const cp = new THREE.Vector3(), cl = new THREE.Vector3();
  const CC = { back: -0.5, rc: 7.8, h: 2.4, ahead: 0.3, lh: -0.6, fov: 60 };   // where the camera sits, behind and outside him
  function camTarget(sv, y, pos, look) {
    const th = ang(sv);
    pos.set(Math.cos(th - CC.back) * CC.rc, y + CC.h, Math.sin(th - CC.back) * CC.rc);
    look.set(Math.cos(th + CC.ahead) * RW, y + CC.lh, Math.sin(th + CC.ahead) * RW);
  }
  camTarget(camS, camY, cp, cl);
  cam(L, [cp.x, cp.y, cp.z], [cl.x, cl.y, cl.z], CC.fov, () => true, 80, (c) => { c.position.copy(cp); c.lookAt(cl); });

  // ---- light: day, or dusk when he comes back ----
  L.light = { amb: 0x8a9a80, dir: [0.3, -1, -0.4], dirCol: 0xc8c090, pts: [] };
  const duskLight = { amb: 0x5a5a78, dir: [-0.6, -0.6, -0.4], dirCol: 0xc08060, pts: [] };
  Object.defineProperty(L, "light", { get: () => quiet() ? duskLight : { amb: 0x8a9a80, dir: [0.3, -1, -0.4], dirCol: 0xc8c090, pts: [] }, configurable: true });
  L.fog = [0x6a8a58, 7, 24]; L.bg = 0x6a8a58;
  const fogTop = new THREE.Color(), fogLow = new THREE.Color(), fogNow = new THREE.Color();

  // ---- first-visit story ----
  L.onEnter = [["", "The path from the spring stops dead at the lip of a gorge. Below, a long way below, it's all green and dark."],
    ["", "Out of the gorge grows one enormous old tree. Round its trunk, spiralling down and down, grow shelf mushrooms. Hundreds of them."],
    ["Dwarf", "Bracket fungus. The road's somewhere down there. So are we, in a minute."],
    ["Sir Wendeline", "Down that? On mushrooms? In armour?"],
    ["Orrin", "Hop from shelf to shelf, dwarf. You first. You have the shortest legs, so you'll hop the most."]];

  // The company, behind him along the path: on a shelf, never in a gap.
  function placeCrew(s0) {
    crew.forEach((c, i) => {
      let s = s0 - OFFS[i], k = shelfOf(Math.max(0, s));
      s = Math.max(k === 0 ? 0.05 : SH[k].a + 0.1, Math.min(SH[k].b - 0.15, s));
      if (s0 >= FLOOR.a && s < FLOOR.a) { k = LAST; s = FLOOR.a + 0.1 + (crew.length - i) * 0.05; }
      c.s = s; c.k = k; c.air = null; c.sag = null;
    });
  }

  // ---- entering the room (every time) ----
  function enter(from) {
    started = true;
    PL.air = null; PL.goal = null; PL.goalCb = null; PL.fall = 0; PL.pick = {};
    SH.forEach((sh, k) => { sh.off = [0, 0]; sh.bounce = 0; sh.spring = 0; if (isFork(k)) PL.pick[k] = woodyPick(k); });
    let s0;
    if (from === "grottoMouth" || (!from && f.treeDown)) s0 = S_END - 1.2;
    else if (from === "akalea" || !f.treeS1) s0 = 0.6;
    else if (f.treeS2) s0 = SH[SQ_K - 1].a + 0.6;
    else s0 = SH[PUFF0].a + 0.5;
    PL.s = s0; PL.k = shelfOf(s0); camS = s0; camY = yOn(PL.k, PL.pick[PL.k] ?? 0);
    L.player.pos.set(...at(PL.s, RW)); L.player.target = null;
    crew = [...(f.neviraAlong ? [nev] : []), knight, ...(f.orrinGone ? [] : [wizard])];
    [nev, knight, wizard].forEach((c) => { c.air = null; c.sag = null; c.refused = null; c.follow = null; c.target = null; c.yOff = 0; c.pick = { ...PL.pick }; });
    placeCrew(s0);
    sqRun = 0;
    if (quiet()) toast("Down or left: go on. Up or right: back. Everyone hops by themselves now, with the rope.", 4);
    else if (!f.treeDown) toast("Down or left: go on. Up or right: back. Space: hop to the next shelf. Click a shelf to go to it.", 5);
    renderExits();
  }

  // ---- every frame ----
  L.update = (t, dt) => {
    if (TREE_IN.fresh || !started) { const from = TREE_IN.from; TREE_IN.fresh = false; TREE_IN.from = null; enter(from); }
    const ui = treeUI(), frozen = talkingNow(), hideUI = busy || talking();
    const gdt = frozen ? 0 : Math.min(dt, 0.05);
    clock += gdt;
    // The stand-in clock, when the song isn't playing: the same hits from the song's map.
    if (!live()) {
      prevVt = vt; vt = (vt + dt) % MAP.dur;
      const crossed = vt >= prevVt ? MAP.hits.some((h) => h > prevVt && h <= vt) : MAP.hits.some((h) => h > prevVt || h <= vt);
      if (crossed) burst();
    }
    dwarfStep(gdt);
    crewStep(gdt);
    checkDown();
    BRACKET.stretch = quiet() ? 0 : SH[PL.k].st;

    // shelves: a little bounce when someone light lands on a pale one; one folded by the knight comes slowly back
    SH.forEach((sh) => {
      if (sh.bounce > 0) { sh.bounce = Math.max(0, sh.bounce - gdt * 1.6); sh.ys.forEach((_, p) => { if (sh.kinds[p] === "soft") sh.off[p] = -Math.sin(sh.bounce * Math.PI * 2) * 0.06 * sh.bounce; }); }
      if (sh.spring > 0) { sh.spring = Math.max(0, sh.spring - gdt * 0.9); sh.ys.forEach((_, p) => { if (sh.kinds[p] === "soft" && !(knight.sag && knight.sag.k === sh.k)) sh.off[p] = -0.55 * sh.spring; }); }
      sh.groups.forEach((g, p) => { if (g) { g.position.y = sh.ys[p] + sh.off[p]; g.rotation.x = 0; } });
    });

    // puffballs: swell before each hit, flatten as they burst; glow softly at dusk
    const nh = nextHitIn(), swell = quiet() ? 0 : 1 - Math.min(1, nh / 0.9);
    puffs.forEach((p, i) => {
      p.burst = Math.max(0, p.burst - dt * 2.5);
      const sc = (1 + swell * 0.22 - p.burst * 0.3) * (quiet() ? 1 + Math.sin(t * 1.3 + p.ph) * 0.04 : 1);
      p.o.scale.set(sc, sc * 0.88 * (1 - p.burst * 0.25), sc);
      p.m.uniforms.uColor.value.setHex(quiet() ? 0xd8f0a8 : swell > 0.5 ? 0xf8e4b0 : 0xf2ecd8);
      p.m.uniforms.uEm.value = quiet() ? 0.55 + Math.sin(t * 1.7 + p.ph) * 0.25 : 0.15 + swell * 0.25;
      if (quiet() && rr() < dt * 0.25) glowSpores.spawn(p.x, p.y, p.z, 0.8);
    });
    spores.tick(dt, t); glowSpores.tick(dt, t);
    rope.visible = quiet();
    shafts.forEach((m) => (m.visible = !quiet()));

    // the squirrel: at the end of its shelf, then whisking up to its hole; asleep on the shelf at dusk
    {
      const sy = SH[SQ_K].ys[0];
      if (sqRun > 0 && !quiet()) {
        sqRun = Math.max(0, sqRun - gdt);
        const k = 1 - sqRun / 1.2, s = SQ_S - k * 0.4;
        place(squirrel, s, sy + k * 1.2, RW + 0.3 - k * 0.7);
        squirrel.yOff = 0;
      } else {
        place(squirrel, quiet() ? SQ_S - 0.2 : SQ_S, sy, RW + 0.25);
      }
      squirrel.target = null;
      const sleep = quiet();
      const tex = (sleep ? SPR.squirrelSleep : SPR.squirrel).tex;
      if (squirrel.body.material.uniforms.map.value !== tex) squirrel.body.material.uniforms.map.value = tex;
      if (!sleep && !sqRun) faceAlong(squirrel, SQ_S, -1);
      const [sx, sz] = at(SQ_S - 0.2, RW + 0.25);
      sqSnore.visible = sleep; sqSnore.position.set(sx, sy + 0.75 + Math.sin(t * 1.5) * 0.04, sz);
      sqSnore.lookAt(curCam.position);
      sqHole.visible = true;
    }

    // light and fog: brighter up top, deeper green as they go down; dusk on the second visit
    const depth = 1 - Math.min(1, Math.max(0, camY / Y_TOP));
    fogTop.setHex(quiet() ? 0x4a4660 : 0x7a9a64); fogLow.setHex(quiet() ? 0x1a1a2a : 0x22381e);
    fogNow.copy(fogTop).lerp(fogLow, depth);
    G.uFogCol.value.copy(fogNow); G.uFog.value.set(7, 24 - depth * 4);
    renderer.setClearColor(fogNow);
    G.uAmb.value.setHex(quiet() ? 0x5a5a78 : 0x8a9a80).multiplyScalar(1 - depth * 0.35);
    G.uPt.value[0].set(L.player.pos.x * 1.6, curY() + 1.6, L.player.pos.y * 1.6);
    G.uPtCol.value[0].setHex(quiet() ? 0x9ab0d0 : 0xfff0c0).multiplyScalar(0.5 + depth * 0.4); G.uPtR.value[0] = 5;
    G.uPt.value[1].set(0, Y_TOP + 3, 0); G.uPtCol.value[1].setHex(quiet() ? 0 : 0xfff0b0); G.uPtR.value[1] = 9;
    G.uPt.value[2].set(PUFF_GLOW[0], PUFF_GLOW[1], PUFF_GLOW[2]);
    G.uPtCol.value[2].setHex(quiet() ? 0x80d070 : 0); G.uPtR.value[2] = 6;

    // camera: follows him round and down
    camS += (PL.s - camS) * Math.min(1, dt * 4);
    camY += (curY() - camY) * Math.min(1, dt * 3);
    camTarget(camS, camY, cp, cl);

    // buttons and the hint line
    toastT = Math.max(0, toastT - gdt);
    ui.querySelector(".bToast").textContent = toastT > 0 && !hideUI ? toastTxt : "";
    const edge = !quiet() && atEdge() && !PL.air;
    const fork = edge && isFork(PL.k + 1);
    const show = (cls, txt) => { const b = ui.querySelector("." + cls); b.hidden = !txt; if (txt) b.textContent = txt; };
    const puffy = edge && SH[PL.k + 1].puff;
    show("bJump", edge && !fork ? (PL.k + 1 === LAST ? "Hop down to the floor" : puffy && swell > 0.4 ? "Hop! (it's about to burst)" : "Hop!") : "");
    show("bHi", fork ? "Hop to the upper shelf" : "");
    show("bLo", fork ? "Drop to the lower shelf" : "");
    ui.hidden = hideUI || !mine();
  };

  L.tree = {
    SH, PL, CC, crew: () => crew, knight, wizard, nev, puffs, squirrel, LAST, SQ_K, NUT_K, PUFF0, S_END, Y_TOP, NUT_S,
    get counts() { return { sneezes, sags, refusedGate, landed }; },
    set hold(v) { hold = v; },
    jump, goTo, nextHitIn, songT, live, burst, woodyPick, isFork, atEdge,
    safe: () => !SH[Math.min(LAST, PL.k + 1)].puff || nextHitIn() > 0.62,
    setS(s) { PL.s = s; PL.k = shelfOf(s); PL.goal = null; PL.air = null; camS = s; camY = yOn(PL.k, PL.pick[PL.k] ?? 0); placeCrew(s); },
  };
  return L;
};

// Goal lines follow the descent.
sceneGoal("bracketTree", () => {
  const f = S.flags;
  if (f.back_bracketTree) return "The merchants' road runs on to the grotto. Or climb back up to the spring.";
  if (f.treeDown) return "Follow the merchants' road on to the grotto.";
  if (f.squirrelPaid) return "Hop down off the last shelf to the gorge floor.";
  if (f.squirrelAsked) return has("hazelnut") ? "Give the squirrel its hazelnut." : "Find the squirrel a nut. Squirrels hide them in bark.";
  if (BRACKET.stretch === 2) return "Hop down past the puffballs, just after they burst.";
  if (BRACKET.stuck) return "Sir Wendeline can't stand on the pale shelves. Find her a way down the grey ones.";
  return "Climb down the bracket tree to the road.";
});
{
  const base = { drankAkalea: 1, got_springWater: 1, springSings: 1, metNaiad: 1, satyrAsked: 1 }, kit = ["mallet", "springWater"];
  checkpoint("Ch XIII: top of the bracket tree", "bracketTree", base, kit);
  checkpoint("Ch XIII: bracket tree, the puffballs", "bracketTree", { ...base, treeS1: 1, got_hazelnut: 1, saw_fork: 1, sawSag: 1 }, [...kit, "hazelnut"]);
  checkpoint("Ch XIII: bracket tree, the squirrel", "bracketTree", { ...base, treeS1: 1, puffSeen: 1, treeS2: 1, got_hazelnut: 1 }, [...kit, "hazelnut"]);
  checkpoint("Ch XIII: down the bracket tree", "bracketTree", { ...base, treeS1: 1, puffSeen: 1, treeS2: 1, got_hazelnut: 1, squirrelAsked: 1, squirrelPaid: 1, treeDown: 1 }, kit);
  checkpoint("Ch XIII: bracket tree at dusk", "bracketTree", { ...base, treeS1: 1, puffSeen: 1, treeS2: 1, got_hazelnut: 1, squirrelAsked: 1, squirrelPaid: 1, treeDown: 1, back_akalea: 1, back_bracketTree: 1 }, kit);
}
solvedRoom("bracketTree", () => !!S.flags.treeDown,
  [["", "Dusk in the gorge. The puffballs on the trunk glow softly, like lanterns nobody lit."],
    ["", "Somebody has tied a rope down the old grey shelves. A good, thick rope, with proper knots."],
    ["Sir Wendeline", "A rope! For me? Whoever did this, I love them."],
    ["Orrin", "Or the squirrel's planning something."]],
  [["Dwarf", "Glowing puffballs, and a snoring squirrel. The tree's gone to bed."]]);
