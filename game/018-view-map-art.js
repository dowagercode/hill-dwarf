// 018-view-map-art.js: the drawing for the View map (018-view-map.js). Everything here is drawn in code:
// a pixel-art parchment map on a 240x240 canvas (the dwarf's old map from Chapter I), scaled up with
// image-rendering: pixelated. No picture is used. It joins before 018-view-map.js (name order).
//
// The geography follows the EP cover as a starting point: the road starts bottom left at the mossy tavern
// under its hill, runs east along the bottom, turns back west and climbs the castle country, crosses the
// forest to the east and zigzags up Horned Mountain to the Eye. Each chapter gets a small landmark that
// matches what that chapter is. The map only shows what the dwarf has seen:
//  - the road is inked up to the furthest chapter reached, nothing beyond it;
//  - a chapter's landmark is drawn only once that chapter has been visited;
//  - hills, pines and moor only appear near the inked road (the rest is blank parchment).
// Chapters that happen at the same place build the same landmark, piece by piece: VIII, IX and X are one
// castle (the keep, then its curtain wall in front, then the belltower behind), as XVII and XVIII are one
// mountain (the massif, then the Eye on top). Their markers sit apart on the road; MAP_LM_OFFSET puts
// each piece in its place.
// Exports (globals): MAP_W, MAP_XY, MAP_POS, MAP_ROAD, MAP_STOP, mapRoadBetween(), mapLandmarkRect(), mapLandmarkHit(), paintMap().

const MAP_W = 240;
// Each chapter's marker, in canvas pixels [x, y]. The marker sits on the road; its landmark is drawn just above it.
const MAP_XY = {
  1: [28, 210], 2: [74, 212], 3: [120, 208], 4: [168, 186], 5: [120, 164], 6: [96, 170],
  7: [26, 150], 8: [36, 124], 9: [58, 124], 10: [82, 106], 11: [116, 110], 12: [150, 134],
  13: [192, 150], 14: [152, 98], 15: [112, 58], 16: [150, 56], 17: [200, 106], 18: [208, 66],
};
// Where the same places are, in percent of the map (what 018-view-map.js positions markers with).
const MAP_POS = {};
for (const n in MAP_XY) MAP_POS[n] = [MAP_XY[n][0] / MAP_W * 100, MAP_XY[n][1] / MAP_W * 100];
// The bends of the road between place n and place n + 1 (index n - 1), in canvas pixels.
const MAP_BENDS = [
  [[50, 219]], [[96, 205]], [[146, 210], [160, 200]], [[158, 172], [140, 176]], [[108, 172]],
  [[74, 178], [50, 174], [34, 162]], [[20, 138], [26, 128]], [[47, 127]], [[72, 122], [80, 116]],
  [[92, 100], [104, 112]], [[130, 108], [136, 124]], [[170, 140], [180, 154]], [[206, 140], [186, 118], [168, 108]],
  [[136, 88], [126, 72]], [[128, 64], [140, 64]], [[172, 66], [186, 84], [176, 96]],
  [[218, 98], [194, 90], [214, 80], [198, 74]],
];

// ---------- the road as a polyline ----------
// Catmull-Rom curve through every place and bend, sampled about every pixel. MAP_ROAD is that polyline in percent
// of the map, MAP_STOP[n] the index of chapter n's place on it. The map inks it, and the journey walks it.
const MAP_ROAD = [], MAP_STOP = {};
{
  const way = [];
  for (let n = 1; n <= 18; n++) { way.push({ p: MAP_XY[n], n }); (MAP_BENDS[n - 1] || []).forEach((b) => way.push({ p: b })); }
  for (let i = 0; i < way.length - 1; i++) {
    const p0 = way[Math.max(0, i - 1)].p, p1 = way[i].p, p2 = way[i + 1].p, p3 = way[Math.min(way.length - 1, i + 2)].p;
    const k = Math.max(2, Math.round(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 1.2));
    if (way[i].n) MAP_STOP[way[i].n] = MAP_ROAD.length;
    for (let s = 0; s < k; s++) {
      const t = s / k, t2 = t * t, t3 = t2 * t;
      const f = (q) => 0.5 * (2 * p1[q] + (-p0[q] + p2[q]) * t + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * t2 + (-p0[q] + 3 * p1[q] - 3 * p2[q] + p3[q]) * t3);
      MAP_ROAD.push([f(0) / MAP_W * 100, f(1) / MAP_W * 100]);
    }
  }
  MAP_STOP[18] = MAP_ROAD.length; MAP_ROAD.push([MAP_XY[18][0] / MAP_W * 100, MAP_XY[18][1] / MAP_W * 100]);
}
// The part of the road from chapter a's place to chapter b's (either way round), as [x, y] in percent.
function mapRoadBetween(a, b) {
  const i = MAP_STOP[a], j = MAP_STOP[b];
  return i <= j ? MAP_ROAD.slice(i, j + 1) : MAP_ROAD.slice(j, i + 1).reverse();
}

// ---------- pixel helpers ----------
const mpHash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function mpNoise(x, y, sc, s = 0) {
  const fx = x / sc, fy = y / sc, ix = Math.floor(fx), iy = Math.floor(fy), u = fx - ix, v = fy - iy;
  const sm = (t) => t * t * (3 - 2 * t), a = mpHash(ix, iy, s), b = mpHash(ix + 1, iy, s), c = mpHash(ix, iy + 1, s), d = mpHash(ix + 1, iy + 1, s);
  return a + (b - a) * sm(u) + (c - a) * sm(v) + (a - b - c + d) * sm(u) * sm(v);
}
const MP_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const mpPick = (pal, v, x, y) => pal[Math.max(0, Math.min(pal.length - 1, Math.floor(v * (pal.length - 1) + MP_BAYER[(y & 3) * 4 + (x & 3)])))];
const mpTools = (g) => {
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
  const P = (x, y, c) => R(x, y, 1, 1, c);
  const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) { const h = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y / (ry + 0.5)) ** 2))); R(cx - h, cy + y, h * 2 + 1, 1, c); } };
  const poly = (pts, c) => {   // scanline fill
    const ys = pts.map((p) => p[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++) {
      const yc = y + 0.5, xs = [];
      for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) xs.push(ax + (yc - ay) / (by - ay) * (bx - ax)); }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2) { const a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) R(a, y, b - a, 1, c); }
    }
  };
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) P(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c); };
  return { R, P, ell, poly, line };
};

// ---------- the palette: parchment, brown ink, and a few muted washes ----------
const MP = {
  parch: ["#cbb27c", "#d3ba84", "#dac48f", "#e2cf9d"], burn: ["#9a7a4a", "#ad8d58", "#bd9f68"],
  ink: "#3a2410", road: "#5a3818", roadHi: "#c9a468",
  hill: "#8a6a3c", hillLt: "#b08e56", pine: "#5e7a46", pineDk: "#3e5a30", moor: "#7a6a58", tuft: "#8d8a4c",
  water: "#8fb0a8", waterDk: "#5a8a90", waterLt: "#c4dcd0",
  g: "#7a9a4c", G: "#56742f", s: "#b4ac98", S: "#7e776a", w: "#9a6a34", W: "#6a4220", r: "#b4482c", R: "#80301c",
  y: "#f2c85a", o: "#e08a30", b: "#a8d4e4", B: "#6aa0bc", c: "#f6efd6", p: "#cc3020", t: "#8ad4d0", T: "#4e9aa0",
  v: "#6a78a8", V: "#46507c", u: "#c8a860", d: "#7a5a30", e: "#d84a28", h: "#e8b840", l: "#9ad060", k: "#2a1a0c",
};
// A small sprite: draw it with the tools (g = the sprite's own canvas, 1px margin), then every pixel next to a filled one gets an ink outline.
function mpSprite(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w + 2; c.height = h + 2;
  const g = c.getContext("2d"); g.translate(1, 1); draw(mpTools(g), g); g.setTransform(1, 0, 0, 1, 0, 0);
  const src = g.getImageData(0, 0, c.width, c.height), sd = src.data, out = g.createImageData(c.width, c.height), od = out.data;
  const on = (x, y) => x >= 0 && y >= 0 && x < c.width && y < c.height && sd[(y * c.width + x) * 4 + 3] > 0;
  const ink = [0x3a, 0x24, 0x10];
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const o = (y * c.width + x) * 4;
    if (on(x, y)) { od[o] = sd[o]; od[o + 1] = sd[o + 1]; od[o + 2] = sd[o + 2]; od[o + 3] = 255; }
    else if (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1)) { od[o] = ink[0]; od[o + 1] = ink[1]; od[o + 2] = ink[2]; od[o + 3] = 255; }
  }
  g.putImageData(out, 0, 0); return c;
}
// A sprite from text rows, one letter per colour in MP ('.' is empty).
const mpRows = (rows) => mpSprite(Math.max(...rows.map((r) => r.length)), rows.length, ({ P }) => rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== "." && MP[ch]) P(x, y, MP[ch]); })));

// ---------- the landmarks: one per chapter, drawn just above its marker ----------
// Each is { make(): canvas, bx, by }: the sprite's bottom middle sits at the marker + (bx, by).
const MAP_LANDMARKS = {
  // I. The mossy tavern, dug into its hill under a smoking chimney.
  1: () => mpRows([
    ".........sS.......", "........ssS.......", "....ggggggggg.....", "..gggggGgggggggg..", ".ggggggggggGggggg.",
    "gggGggggwwwwgggggg", "ggggggggwkkwgGgggg", "gggggGgggwkkwggggg", "ggggggggggggggGggg"]),
  // II. The glass columns on the moor: tall teal pillars, white at the tips.
  2: () => mpSprite(22, 14, ({ R, P }) => {
    [[1, 9], [6, 12], [11, 8], [16, 11]].forEach(([x, h]) => { R(x, 13 - h, 3, h, MP.t); R(x + 2, 13 - h + 1, 1, h - 1, MP.T); P(x, 13 - h, MP.c); P(x + 1, 13 - h, MP.c); P(x, 14 - h, MP.c); });
    R(0, 13, 20, 1, MP.S); }),
  // III. The poppy hill: red flowers, three standing stones on top.
  3: () => mpRows([
    "...S...S...S.....", "..sSS.sSS.sSS....", "..ssS.ssS.ssS....", "..gggggggggggggg.", ".ggpggGgpggpggpgg", "ggggpgggggpgggggpg", "gpgggggpgggggggggg", "ggggGgggggpgggggGg"]),
  // IV. The ice cave: a hill of blue ice, snow on top, a black mouth.
  4: () => mpRows([
    ".......cc.........", "......cbbc........", ".....cbbbbB.......", "....bbbcbbbB......", "...bbbbbbbBBB.....", "..bbbbBBBBBbbB....",
    ".bbbbBkkkkkBbbB...", "bbbbBkkkkkkkBbbB..", "bbbBBkkkkkkkBBbbB."]),
  // V. The crooked wood: a leaning hut with green smoke, dark pines behind.
  5: () => mpRows([
    "..l..l....G.....G.", "...l..l..GGG...GGG", "....wW..GGGGG.GGGG", "...rrrrr.GGGG.GGGG", "..rrrrrrr..W...W..", ".rrrrrrrrr.........", "..wwwwwww.........",
    "..wwkkwwy.........", "..wwkkwww........."]),
  // VI. The turnip field: furrows, white turnips with green tops, a scarecrow.
  6: () => mpRows([
    "...............w..", "..............www.", "...............W..", "g..g..g..g.....W..", "cc.cc.cc.cc.......", "uuuuuuuuuuuuuuuu..", "ddddddddddddddd...", "uuuuuuuuuuuuuuuu..", "ddddddddddddddd..."]),
  // VII. The beetle road: three beetle-shelled soldiers marching in step.
  7: () => mpSprite(24, 12, ({ R, P }) => {
    [0, 8, 16].forEach((x) => { const col = x === 8 ? MP.l : MP.T;
      R(x + 2, 2, 3, 1, col); R(x + 1, 3, 5, 1, col); R(x, 4, 7, 4, col); R(x + 3, 3, 1, 5, MP.k); P(x + 1, 4, MP.c); P(x + 5, 6, MP.G);
      P(x, 8, MP.k); P(x + 2, 8, MP.k); P(x + 4, 8, MP.k); P(x + 6, 8, MP.k); P(x + 7, 0, MP.s); R(x + 7, 1, 1, 8, MP.W); });
    R(0, 10, 24, 1, MP.u); }),
  // VIII, IX and X are the same castle. VIII. The princess's keep: a flag, two red-roofed towers, the gate.
  8: () => mpRows([
    "........r.........", "........rr........", "..R.....kk.....R..", ".RrR...ssss...RrR.", "RrrrR..ssys..RrrrR", ".ssss.ssssss.ssss.", ".ssys.ssssss.ssys.",
    ".ssss.ssSSss.ssss.", "sssssssSkkSsssssss", "SssSssssSkkSssSssS"]),
  // IX. The castle's curtain wall in the rain, in front of the keep: battlements, a turret at each end,
  // the gate, orc torches, slanting rain off both ends (not over the keep).
  9: () => mpSprite(40, 16, ({ R, P }) => {
    [[3, 0], [8, 2], [1, 3], [38, 0], [36, 3]].forEach(([x, y]) => { P(x, y, MP.v); P(x - 1, y + 1, MP.v); P(x - 2, y + 2, MP.v); });
    R(0, 9, 40, 7, MP.s); for (let x = 1; x < 40; x += 4) R(x, 7, 2, 2, MP.s);            // the wall and its merlons
    [0, 35].forEach((x) => { R(x, 6, 5, 10, MP.s); R(x, 5, 1, 1, MP.s); R(x + 2, 5, 1, 1, MP.s); R(x + 4, 5, 1, 1, MP.s); P(x + 2, 9, MP.k); R(x + 4, 7, 1, 9, MP.S); });
    R(0, 14, 40, 2, MP.S); for (let x = 7; x < 34; x += 5) { P(x, 11, MP.S); P(x + 2, 12, MP.S); }
    R(17, 10, 6, 6, MP.S); R(18, 11, 4, 5, MP.k);                                         // the gate
    [11, 28].forEach((x) => { P(x, 11, MP.o); P(x, 10, MP.h); }); }),
  // X. The belltower, behind the wall beside the keep: a round tower, the bell under the roof, the balefire burning.
  10: () => mpRows([
    "...o....", "..ooo...", "..oyo...", "...o....", "..rrrr..", ".rrrrrr.", "..ssss..", "..shhs..", "..ssss..",
    "..ssSs..", "..sskS..", "..ssSs..", "..ssSs..", "..sskS..", "..ssSs..", "..ssSs..", "..ssSs.."]),
  // XI. The moonlit moor: a crescent moon, drifting fog, heather.
  11: () => mpSprite(22, 14, ({ R, P, ell }) => {
    for (let y = 0; y < 10; y++) for (let x = 12; x < 22; x++) if (Math.hypot(x - 16.5, y - 4.5) < 4.6 && Math.hypot(x - 18.6, y - 3.4) > 3.8) P(x, y, MP.c);   // a crescent
    R(1, 8, 12, 1, MP.v); R(5, 10, 14, 1, MP.v); R(0, 12, 10, 1, MP.v); R(12, 13, 9, 1, MP.v);
    [[3, 6], [8, 7], [19, 9], [14, 12]].forEach(([x, y]) => { P(x, y, MP.V); P(x, y - 1, MP.V); }); }),
  // XII. The raccoon keep: a broken keep, one orange spire left, something shiny up top.
  12: () => mpRows([
    "...........h......", "..........ho......", "......o...oo......", ".....ooo..........", ".s.s.ooo.s.s.s....", ".ssssssssssssss...", ".ssssssssssssss...",
    ".sSsss..sssSss....", ".ssskk..kksSss....", ".SsskkkkkkSsss...."]),
  // XIII. The Spring of Akalea: a bright pool, reeds and a tree in the glade.
  13: () => mpRows([
    "......GG..........", ".....GGGGG...G....", "....GGGGGGG.GGG...", ".....GGwGG..GwG...", "......w.....w.....", ".ll..cc.ccc..ll...", "..bbbbbcbbbbbb....",
    ".bBbbbbbbbbbBb....", "..BBBBBBBBBBB....."]),
  // XIV. The grotto of lost souls: a black mouth in rock, pale wisps rising.
  14: () => mpRows([
    "..c.....c.....c...", ".cc....cc....cc...", "..c..c..c..c......", "...SSSSSSSSSS.....", "..SssSSSsSSsS.....", ".SSsSkkkkkkSSS....", ".SSSkkkkkkkkSS....",
    "SsSkkkkkkkkkSsS..."]),
  // XV. The village: three little houses, thatch and red roofs, a sickly green wisp.
  15: () => mpRows([
    "...........l......", "..........l.......", "..r.....rrr.......", ".rrr...rrrrr..d...", "rrrrr.rrrrrrr.dd..", "wwcww.wwwwwww.dd..", "wwkww.wwcwwwwdddd.",
    "wwkww.wwkwwwddddd."]),
  // XVI. The Green King's wedding hall: a long hall under a mossy roof, garlands and pennants.
  16: () => mpRows([
    ".c.....c.....c....", ".c..Gg.c..Gg.c....", "..GGGGGGGGGGGGG...", ".GgGGgGGGgGGGgGGG.", "GGGGGGGGGGGGGGGGGG", ".wwwwwwwwwwwwwww..", ".wcwwwyyywwwcwww..",
    ".wwwwwykywwwwwww..", ".wwwwwykywwwwwww.."]),
  // XVII. Horned Mountain: a grey massif with two horns of rock at the top, snow on the tips, 
  17: () => mpSprite(66, 92, ({ R, P, poly, line }) => {
    const S = ([x, y]) => [Math.round(x * 0.82), Math.round(y * 0.92)], sc = (a) => a.map(S);
    const L = [[0, 98], [8, 80], [14, 62], [20, 44], [24, 28], [26, 12], [30, 2]], Rr = [[48, 6], [52, 22], [56, 36], [62, 54], [70, 74], [78, 98]];
    const hull = [...L, [34, 12], [38, 24], [44, 16], ...Rr];
    poly(sc(hull), MP.s);
    poly(sc([[38, 24], [44, 16], [48, 6], [52, 22], [56, 36], [62, 54], [70, 74], [78, 98], [44, 98], [40, 60]]), MP.S);
    [[28, 30, 24, 52], [24, 52, 14, 76], [47, 30, 46, 60], [54, 46, 60, 74], [36, 40, 32, 70], [40, 66, 44, 90]].forEach(([a, b, c, d]) => line(...S([a, b]), ...S([c, d]), MP.k));
    [[27, 3], [28, 4], [29, 3], [28, 6], [49, 7], [49, 8], [50, 9], [49, 6]].forEach((q) => P(...S(q), MP.c));
    }),
  // XVIII. The mountaintop: the Eye, a red sunburst of flame round a golden eye.
  18: () => mpSprite(30, 30, ({ P, ell, poly, line }) => {
    const cx = 15, cy = 15;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, r = i % 2 ? 9 : 14; poly([[cx + Math.cos(a - 0.2) * 7, cy + Math.sin(a - 0.2) * 7], [cx + Math.cos(a) * r, cy + Math.sin(a) * r], [cx + Math.cos(a + 0.2) * 7, cy + Math.sin(a + 0.2) * 7]], i % 2 ? MP.o : MP.e); }
    ell(cx, cy, 8, 7, MP.e); ell(cx, cy, 6, 3, MP.c); ell(cx, cy, 2, 3, MP.h); P(cx, cy, MP.k); P(cx, cy - 1, MP.k); line(cx - 6, cy - 3, cx + 6, cy - 3, MP.k); }),
};
// [bx, by]; the default is [0, -6] (just above the marker). The castle's three pieces share one spot: the wall
// stands at x 31-71, y 99-116; the keep and the belltower stand behind it, their feet hidden by the wall.
const MAP_LM_OFFSET = { 6: [3, -6],   // the turnip field lies right beside the potion master's hut (it is his back field)
  8: [10, -16], 9: [-7, -7], 10: [-19, 3], 17: [2, 26], 18: [0, -20] };
// Painting order, back to front: the mountain under everything, and the castle wall (IX) in front of the belltower (X).
const mapLandmarkZ = (n) => (n === 17 ? 0 : n === 9 ? 10.5 : n);
// Is canvas pixel (x, y) on chapter n's landmark drawing (not just inside its box)?
const MAP_LM_MASK = {};
function mapLandmarkHit(n, x, y) {
  const r = mapLandmarkRect(n), px = Math.floor(x - r.x), py = Math.floor(y - r.y);
  if (px < 0 || py < 0 || px >= r.w || py >= r.h) return false;
  const m = MAP_LM_MASK[n] || (MAP_LM_MASK[n] = mapLandmark(n).getContext("2d").getImageData(0, 0, r.w, r.h).data);
  return m[(py * r.w + px) * 4 + 3] > 0;
}
const MAP_LM_CACHE = {};
function mapLandmark(n) { return MAP_LM_CACHE[n] || (MAP_LM_CACHE[n] = MAP_LANDMARKS[n]()); }
// Where chapter n's landmark is drawn: { x, y, w, h } in canvas pixels.
function mapLandmarkRect(n) {
  const sp = mapLandmark(n), [bx, by] = MAP_LM_OFFSET[n] || [0, -6];
  return { x: Math.round(MAP_XY[n][0] + bx - sp.width / 2), y: Math.round(MAP_XY[n][1] + by - sp.height), w: sp.width, h: sp.height };
}

// ---------- terrain symbols (quiet brown ink, a little green and blue) ----------
function mpTerrain(g) {
  const { R, P, ell, line } = mpTools(g);
  const pine = (x, y) => { R(x, y - 2, 1, 3, MP.ink); P(x, y - 7, MP.pine); R(x - 1, y - 6, 3, 1, MP.pine); R(x - 2, y - 5, 5, 1, MP.pine); R(x - 1, y - 4, 3, 1, MP.pineDk); R(x - 2, y - 3, 5, 1, MP.pineDk); P(x - 3, y - 3, MP.ink); P(x + 3, y - 3, MP.ink); };
  const hill = (x, y) => { R(x - 2, y - 3, 5, 1, MP.hill); P(x - 3, y - 2, MP.hill); P(x + 3, y - 2, MP.hill); P(x - 4, y - 1, MP.hill); P(x + 4, y - 1, MP.hill); R(x - 1, y - 1, 3, 1, MP.hillLt); R(x - 3, y, 7, 1, MP.hill); P(x - 4, y, MP.hillLt); };
  const tuft = (x, y) => { P(x, y, MP.tuft); P(x - 2, y, MP.tuft); P(x + 2, y, MP.tuft); P(x, y - 1, MP.tuft); P(x + 2, y - 1, MP.tuft); P(x - 2, y - 2, MP.moor); };
  // water: a lake top left, a river down the east side
  ell(34, 52, 24, 11, MP.waterDk); ell(34, 52, 23, 10, MP.water); for (let i = 0; i < 6; i++) R(18 + i * 6 + (i % 2) * 3, 46 + (i * 5) % 11, 4, 1, MP.waterLt);
  const river = [[226, 150], [230, 166], [226, 184], [232, 204], [230, 224], [234, 240]];
  for (let i = 0; i < river.length - 1; i++) { const [ax, ay] = river[i], [bx, by] = river[i + 1], n = Math.ceil(Math.hypot(bx - ax, by - ay)); for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; R(x - 3, y, 6, 1, MP.waterDk); R(x - 2, y, 4, 1, MP.water); if (k % 5 === 0) P(x, y, MP.waterLt); } }
  // scattered symbols on a jittered grid; each region of the land has its own
  const inE = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1;
  for (let gy = 14; gy < 236; gy += 11) for (let gx = 10; gx < 232; gx += 11) {
    const i = gx * 31 + gy, x = Math.round(gx + (mpHash(i, 1) - 0.5) * 9), y = Math.round(gy + (mpHash(i, 2) - 0.5) * 8);
    if (inE(x, y, 34, 52, 27, 14) || (x > 218 && y > 140)) continue;           // lake, river
    const forest = inE(x, y, 138, 90, 62, 44) || inE(x, y, 118, 166, 34, 20) || inE(x, y, 74, 40, 40, 20);
    const moor = (y > 186 && x < 150) || inE(x, y, 116, 112, 24, 12);
    const hills = x < 100 && y > 118 && y < 196;
    if (forest) pine(x, y); else if (moor) tuft(x, y); else if (hills) hill(x, y); else if (mpHash(i, 3) < 0.35) (mpHash(i, 4) < 0.5 ? hill : tuft)(x, y);
  }
}

// ---------- the whole map ----------
let MP_BASE = null;   // the parchment, made once
function mpParchment() {
  if (MP_BASE) return MP_BASE;
  const c = document.createElement("canvas"); c.width = c.height = MAP_W;
  const g = c.getContext("2d"), img = g.createImageData(MAP_W, MAP_W), d = img.data;
  const hex = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const pal = MP.parch.map(hex), burn = MP.burn.map(hex);
  for (let y = 0; y < MAP_W; y++) for (let x = 0; x < MAP_W; x++) {
    const n = mpNoise(x, y, 14) * 0.5 + mpNoise(x, y, 4, 1) * 0.3 + mpNoise(x, y, 40, 2) * 0.2;
    const edge = Math.min(x, y, MAP_W - 1 - x, MAP_W - 1 - y) + (mpNoise(x, y, 5, 3) - 0.5) * 8;
    const col = edge < 9 ? mpPick(burn, edge / 9 + (n - 0.5) * 0.3, x, y) : mpPick(pal, n * 0.9 + 0.08, x, y);
    const o = (y * MAP_W + x) * 4; d[o] = col[0]; d[o + 1] = col[1]; d[o + 2] = col[2]; d[o + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  const { R, P, line } = mpTools(g);
  R(7, 7, MAP_W - 14, 1, MP.road); R(7, MAP_W - 8, MAP_W - 14, 1, MP.road); R(7, 7, 1, MAP_W - 14, MP.road); R(MAP_W - 8, 7, 1, MAP_W - 14, MP.road);   // the inked frame
  R(10, 10, MAP_W - 20, 1, MP.hill); R(10, MAP_W - 11, MAP_W - 20, 1, MP.hill); R(10, 10, 1, MAP_W - 20, MP.hill); R(MAP_W - 11, 10, 1, MAP_W - 20, MP.hill);
  // a compass rose, bottom left of the frame's inside, small and quiet
  const cx = 22, cy = 24;
  line(cx, cy - 9, cx, cy + 9, MP.hill); line(cx - 9, cy, cx + 9, cy, MP.hill); line(cx - 4, cy - 4, cx + 4, cy + 4, MP.hillLt); line(cx - 4, cy + 4, cx + 4, cy - 4, MP.hillLt);
  R(cx - 1, cy - 12, 3, 3, MP.road); P(cx, cy - 13, MP.road); P(cx, cy - 1, MP.road); P(cx, cy + 1, MP.road);
  return (MP_BASE = c);
}

// Paint the map onto `canvas`. reached = the furthest chapter reached (the road is inked up to it);
// visited = the chapters visited (their landmarks are drawn). Nothing else of the road or the places is shown.
function paintMap(canvas, reached, visited) {
  canvas.width = canvas.height = MAP_W;
  const g = canvas.getContext("2d"); g.imageSmoothingEnabled = false;
  g.drawImage(mpParchment(), 0, 0);
  const vis = [...visited].filter((n) => MAP_XY[n]).sort((a, b) => a - b), back = [...vis].sort((a, b) => mapLandmarkZ(a) - mapLandmarkZ(b));
  if (!reached || MAP_STOP[reached] === undefined) return { reached: 0, drawn: [] };
  // terrain, kept only near the inked road and the places seen (ragged edge, like unexplored ground)
  const T = document.createElement("canvas"); T.width = T.height = MAP_W; mpTerrain(T.getContext("2d"));
  const td = T.getContext("2d").getImageData(0, 0, MAP_W, MAP_W), centres = [];
  for (let i = 0; i <= MAP_STOP[reached]; i += 4) centres.push([MAP_ROAD[i][0] * MAP_W / 100, MAP_ROAD[i][1] * MAP_W / 100]);
  vis.forEach((n) => centres.push(MAP_XY[n]));
  const near = new Float32Array(MAP_W * MAP_W).fill(1e9), RAD = 40;
  centres.forEach(([cx, cy]) => { for (let y = Math.max(0, Math.floor(cy - RAD)); y < Math.min(MAP_W, cy + RAD); y++) for (let x = Math.max(0, Math.floor(cx - RAD)); x < Math.min(MAP_W, cx + RAD); x++) { const dd = Math.hypot(x - cx, y - cy), k = y * MAP_W + x; if (dd < near[k]) near[k] = dd; } });
  for (let y = 0; y < MAP_W; y++) for (let x = 0; x < MAP_W; x++) { const k = y * MAP_W + x; if (near[k] + (mpNoise(x, y, 6, 9) - 0.5) * 16 > 30) td.data[k * 4 + 3] = 0; }
  T.getContext("2d").putImageData(td, 0, 0); g.drawImage(T, 0, 0);
  // the mountain first, so the road climbs over it
  const drawLm = (n) => { const r = mapLandmarkRect(n); g.drawImage(mapLandmark(n), r.x, r.y); };
  if (vis.includes(17)) drawLm(17);
  // the road, inked up to the furthest chapter reached: dark edge, a pale thread down the middle
  const { R, P } = mpTools(g), seen = new Set();
  const upto = MAP_ROAD.slice(0, MAP_STOP[reached] + 1).map(([x, y]) => [Math.round(x * MAP_W / 100), Math.round(y * MAP_W / 100)]);
  upto.forEach(([x, y]) => { const k = x * 1000 + y; if (!seen.has(k)) { seen.add(k); R(x - 1, y - 1, 3, 3, MP.road); } });
  seen.forEach((k) => P(Math.floor(k / 1000), k % 1000, MP.roadHi));
  // landmarks of the chapters visited, over the road
  back.forEach((n) => { if (n !== 17) drawLm(n); });
  return { reached, drawn: vis };
}
