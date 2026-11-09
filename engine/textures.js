// textures.js: a few starter textures (T), doors and signs, scanned drawings as textures (drawingTex),
// and character sprites (pixelSprite from text rows, imageSprite from a picture in game/art/).

// ---------- starter textures: add your own to T in game/ (see GUIDE.md) ----------
const T = {};
function makeBaseTextures() {
  T.shadow = C(16, 16, (x) => {
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
      const dx = (i - 7.5) / 8, dy = (j - 7.5) / 8;
      if (dx * dx + dy * dy < 1) { x.fillStyle = "#000"; x.fillRect(i, j, 1, 1); }
    }
  }, false);
  T.wood = C(32, 32, (x) => {
    x.fillStyle = "#d9b48a"; x.fillRect(0, 0, 32, 32); noise(x, 32, 32, ["#cfa77a", "#e2c098"], 120);
    x.fillStyle = "#b8916a"; for (let i = 0; i < 32; i += 8) x.fillRect(0, i, 32, 1);
    x.fillRect(12, 0, 1, 8); x.fillRect(26, 8, 1, 8); x.fillRect(6, 16, 1, 8); x.fillRect(20, 24, 1, 8);
  });
  T.plaster = C(32, 32, (x) => { x.fillStyle = "#e8dcc8"; x.fillRect(0, 0, 32, 32); noise(x, 32, 32, ["#dccfb8", "#f2e8d6"], 90); });
  T.stone = C(32, 32, (x) => {
    x.fillStyle = "#8a8a94"; x.fillRect(0, 0, 32, 32); noise(x, 32, 32, ["#7a7a84", "#9a9aa4"], 140);
    x.fillStyle = "#5a5a64"; [0, 8, 16, 24].forEach((y, i) => { x.fillRect(0, y, 32, 1); x.fillRect(i % 2 ? 4 : 20, y, 1, 8); });
  });
  T.grass = C(32, 32, (x) => { x.fillStyle = "#4a9a3a"; x.fillRect(0, 0, 32, 32); noise(x, 32, 32, ["#3e8a30", "#5cb048", "#2f7a2a"], 260); });
  T.checker = C(16, 16, (x) => {
    x.fillStyle = "#ece4cf"; x.fillRect(0, 0, 16, 16); x.fillStyle = "#c9584f"; x.fillRect(0, 0, 8, 8); x.fillRect(8, 8, 8, 8);
    noise(x, 16, 16, ["#d8cfb8", "#b24c44"], 18);
  });
  T.crate = C(16, 16, (x) => {
    x.fillStyle = "#a8743e"; x.fillRect(0, 0, 16, 16); noise(x, 16, 16, ["#98682f", "#b8844e"], 40);
    x.fillStyle = "#6a4420"; x.fillRect(0, 0, 16, 1); x.fillRect(0, 15, 16, 1); x.fillRect(0, 0, 1, 16); x.fillRect(15, 0, 1, 16);
  });
}

// An arched door. edge = frame color, fill = door color.
function doorTex(edge, fill, extra) {
  return C(32, 56, (x, w, h) => {
    arch(x, w, h, fill, edge);
    x.fillStyle = edge; x.fillRect(24, 30, 3, 5);
    extra && extra(x, w, h);
  }, false);
}
// A little pixel-font sign.
const signTex = (text, color = "#ffd23f") => label([text], Math.max(56, text.length * 8 + 12), 14, "#20243c", color, "#0e1020");

// A scanned drawing (from game/art/), shrunk to PS1 size. keyWhite = make white see-through (for cut-outs).
async function drawingTex(src, w = 220, keyWhite = false) {
  const img = new Image(); img.src = src; await img.decode();
  const h = Math.round(w * img.height / img.width);
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d"); x.drawImage(img, 0, 0, w, h);
  if (keyWhite) {
    const d = x.getImageData(0, 0, w, h);
    for (let i = 0; i < d.data.length; i += 4) if (d.data[i] > 200 && d.data[i + 1] > 200 && d.data[i + 2] > 200) d.data[i + 3] = 0;
    x.putImageData(d, 0, 0);
  }
  const t = texOf(c, false); t.minFilter = t.magFilter = THREE.LinearFilter;
  return t;
}

// ---------- sprites ----------
const SPR = {};
// From rows of letters: each letter is a color from pal, "." is see-through.
function pixelSprite(name, rows, pal) {
  const w = Math.max(...rows.map((r) => r.length));
  const t = C(w, rows.length, (x) => bits(x, rows.map((r) => r.padEnd(w, ".")), 0, 0, pal), false);
  SPR[name] = { tex: t, w, h: rows.length, canvas: t.userData.canvas };
}
// From a picture (a drawing or PNG in game/art/): shrunk to pw pixels wide, colors cut to 15-bit,
// white made see-through, and a dark outline added, so it looks like a PS1 sprite.
async function imageSprite(name, src, pw = 40, outline = "#2a1f3d") {
  const img = new Image(); img.src = src; await img.decode();
  const ph = Math.round(pw * img.height / img.width);
  const c = document.createElement("canvas"); c.width = pw + 2; c.height = ph + 2;
  const x = c.getContext("2d"); x.drawImage(img, 1, 1, pw, ph);
  const d = x.getImageData(0, 0, c.width, c.height), a = d.data, cw = c.width, n = cw * c.height;
  const solid = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const o = i * 4, white = a[o] > 225 && a[o + 1] > 225 && a[o + 2] > 225;
    if (a[o + 3] > 110 && !white) {
      solid[i] = 1; a[o + 3] = 255;
      for (let k = 0; k < 3; k++) a[o + k] = Math.round(a[o + k] / 255 * 31) / 31 * 255;
    } else a[o + 3] = 0;
  }
  const oc = [1, 3, 5].map((i) => parseInt(outline.slice(i, i + 2), 16));
  for (let i = 0; i < n; i++) {
    if (solid[i]) continue;
    const px = i % cw;
    if ((px > 0 && solid[i - 1]) || (px < cw - 1 && solid[i + 1]) || solid[i - cw] || solid[i + cw]) {
      const o = i * 4; a[o] = oc[0]; a[o + 1] = oc[1]; a[o + 2] = oc[2]; a[o + 3] = 255;
    }
  }
  x.putImageData(d, 0, 0);
  SPR[name] = { tex: texOf(c, false), w: c.width, h: c.height, canvas: c };
}
