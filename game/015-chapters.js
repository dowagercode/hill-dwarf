// 15-chapters.js: one chapter per song. Entering a room from a new chapter shows that
// song's title card (the chapter title in blackletter, see template.html) and starts its track (game/music/NN.mp3) on loop.
// Each room file says which chapter it belongs to: ROOM_CHAPTER.myRoom = 3;

const CHAPTERS = [
  "A Meeting of Heroes at Mossy Tavern",
  "Walking Among the Glass Columns",
  "Poppies on the Hill",
  "Deep in the Cave of the Ice Elves",
  "The Potion Master's Cabinet",
  "The Turnips Have Grown Appendages",
  "Procession of the Beetle-shelled Army",
  "The Princess Found a Cursed Mirror",
  "Will the Orcs Attack in the Rain?",
  "Balefire from the Belltower",
  "Running Through the Moonlit Fog",
  "Raccoon Bandits Have Occupied the Abandoned Keep",
  "The Spring of Akalea",
  "Inhabitants of the Grotto of Lost Souls",
  "A Plague of Jealousy on Unsuspecting Villagers",
  "The Green King's Wedding",
  "The Arduous Climb of Horned Mountain",
  "Bloominglightmatter Phenomenon at Mountaintop",
];
const ROOM_CHAPTER = {};
const QUIET_ROOMS = {};   // room id -> true: no song plays here (chapterRoom's quiet: true). The room makes its own sound.
const ROOM_NAMES = {};   // room id -> its name (for the map)
// Debug settings (see the Skip section of the debug panel, at the bottom of this file).
const DBG = { skipCards: false, skipTalk: false, fastWalk: false, fullMap: false };
try { Object.assign(DBG, JSON.parse(localStorage.getItem(SAVE_KEY + "-debug") || "{}")); } catch {}
const nn = (n) => String(n).padStart(2, "0");
const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII"];

// ---------- music ----------
// The songs stay next to game.html in game/music/ (too big to tuck inside the page).
// They are mastered loud (about -10 LUFS) and the voices come out near -23, so each song plays at a
// volume worked out from its measured loudness, and dips further while someone is speaking.
const TRACK_LUFS = [-11.2, -9.4, -10.2, -10.6, -8.8, -9.4, -10.8, -9.6, -8.9, -9.1, -9.5, -10.1,
  -9.6, -10.2, -10.7, -9.8, -11.0, -10.7];   // measured with ffmpeg ebur128
// The prologue (019-stormy-wood.js) has no chapter, but it has its own music: game/music/intro.mp3.
// playTrack(INTRO_TRACK) starts it. It has no song map, so no song events fire while it plays.
const INTRO_TRACK = "intro", INTRO_LUFS = -16.8;
const trackFile = (ch) => "game/music/" + (ch === INTRO_TRACK ? INTRO_TRACK : nn(ch)) + ".mp3";
const trackLufs = (ch) => (ch === INTRO_TRACK ? INTRO_LUFS : TRACK_LUFS[ch - 1] ?? -10);
const MUSIC_LUFS = -27, MUSIC_LUFS_TALKING = -35;   // where the music sits, alone and under a voice
// quiet: the room being walked into has no song. held: the song is loaded but stopped, waiting for a room that has one.
// lift and sour: a room can make its song swell (lift above 1 raises the volume) or go sour (sour 0-1 bends
// the pitch flat and wobbly). Both ease back to normal on their own.
const MUSIC = { el: new Audio(), ch: 0, on: true, next: 0, quiet: false, held: false, lift: 1, sour: 0 };
MUSIC.el.loop = true;
try { MUSIC.on = localStorage.getItem(SAVE_KEY + "-music") !== "off"; } catch {}
// The volume sliders (0-100, 50 = the normal mix). Music can go up to 4x louder; voices up to full.
const LEVELS = { music: 50, voice: 80 };
try { Object.assign(LEVELS, JSON.parse(localStorage.getItem(SAVE_KEY + "-levels") || "{}")); } catch {}
const musicLevel = () => (LEVELS.music / 50) ** 2;
const voiceLevel = () => LEVELS.voice / 100;
const musicGain = (ch, target) => Math.min(1, 10 ** ((target - trackLufs(ch)) / 20) * musicLevel());
// Every frame: ease the volume toward where it should be (fading out first when the song changes).
{
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const a = MUSIC.el;
    if (MUSIC.next) {
      a.volume = Math.max(0, a.volume - dt * 1.5);
      if (a.volume === 0 || a.paused) {
        MUSIC.ch = MUSIC.next; MUSIC.next = 0;
        a.src = trackFile(MUSIC.ch); a.volume = 0;
        if (MUSIC.quiet) MUSIC.held = true; else { MUSIC.held = false; a.play().catch(() => {}); }
        songReset();
      }
    } else if (MUSIC.ch && MUSIC.quiet) {
      // A quiet room: the song fades away and stops. It starts again from the top in the next room that has one.
      a.volume = Math.max(0, a.volume - dt * 0.8);
      if (a.volume === 0 && !MUSIC.held) { MUSIC.held = true; a.pause(); }
    } else if (MUSIC.ch) {
      if (MUSIC.held) {
        MUSIC.held = false;
        try { a.currentTime = 0; } catch {}
        a.play().catch(() => {});
        songReset();
      }
      MUSIC.lift += (1 - MUSIC.lift) * Math.min(1, dt * 0.3);
      if (MUSIC.sour > 0 || a.playbackRate !== 1) {
        MUSIC.sour = Math.max(0, MUSIC.sour - dt * 0.4);
        a.preservesPitch = MUSIC.sour <= 0;
        a.playbackRate = MUSIC.sour > 0 ? 1 - MUSIC.sour * (0.06 + 0.03 * Math.sin(now / 90)) : 1;
      }
      const want = !MUSIC.on ? 0 : Math.min(1, MUSIC.lift * musicGain(MUSIC.ch, typeof speaking !== "undefined" && speaking ? MUSIC_LUFS_TALKING : MUSIC_LUFS));
      a.volume = Math.max(0, Math.min(1, a.volume + (want - a.volume) * Math.min(1, dt * (want < a.volume ? 6 : 1.5))));
      songTick(a.currentTime);
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
// ---------- song events ----------
// game/006-song-maps.js (from tools/song_maps.py) maps each song's beats, hits, rises, sections and
// energy. While a room's own song plays, the room can react:
//   L.onBeat = (i, t) => {}        every beat
//   L.onHit = (i, t) => {}         the strongest attacks
//   L.onRise = (i, t) => {}        where the song swells
//   L.onSection = (i, s) => {}     a new section starts; s = { t, end, energy, mood: "quiet"|"middle"|"loud" }
//   L.cues = [[seconds, () => {}], ...]   your own moments
// and any L.update can read SONG: { t, ch, energy (0-1, smooth), beat (0-1 since the last beat), section }.
// Everything fires again each time the song loops.
const SONG = { ch: 0, t: 0, energy: 0, beat: 0, section: null };
const songPos = { t: -1, beat: 0, hit: 0, rise: 0, sec: 0 };
function songReset() { Object.assign(songPos, { t: -1, beat: 0, hit: 0, rise: 0, sec: 0 }); }
function songTick(t) {
  const map = typeof SONG_MAPS !== "undefined" && SONG_MAPS[MUSIC.ch];
  if (!map) return;
  if (t < songPos.t - 0.5) songReset();   // the song looped
  const from = songPos.t;
  const room = L && ROOM_CHAPTER[L.id] === MUSIC.ch ? L : null;
  const fire = (list, key, fn) => {
    while (songPos[key] < list.length && list[songPos[key]] <= t) {
      const i = songPos[key]++;
      if (room && fn && list[i] > from) fn(i, list[i]);
    }
  };
  fire(map.beats, "beat", room && room.onBeat);
  fire(map.hits, "hit", room && room.onHit);
  fire(map.rises, "rise", room && room.onRise);
  const starts = map.sections.map((s) => s.t);
  fire(starts, "sec", room && room.onSection && ((i) => room.onSection(i, map.sections[i])));
  if (room && room.cues) room.cues.forEach(([ct, fn]) => { if (ct > from && ct <= t) fn(); });
  songPos.t = t;
  // Smooth readings for animation.
  const e = map.energy, k = Math.min(e.length - 1, t * 4), i0 = Math.floor(k);
  const target = e.length ? e[i0] + (e[Math.min(e.length - 1, i0 + 1)] - e[i0]) * (k - i0) : 0;
  SONG.energy += (target - SONG.energy) * 0.15;
  const b = map.beats, bi = Math.max(0, songPos.beat - 1);
  SONG.beat = b.length > 1 ? Math.min(1, Math.max(0, (t - b[bi]) / ((b[bi + 1] ?? b[bi] + 0.5) - b[bi]))) : 0;
  SONG.section = map.sections[Math.max(0, songPos.sec - 1)] || null;
  SONG.t = t; SONG.ch = MUSIC.ch;
}
function playTrack(ch) {
  if ((MUSIC.next || MUSIC.ch) === ch) return;
  MUSIC.next = ch;
}
function setMusic(on) {
  MUSIC.on = on;
  try { localStorage.setItem(SAVE_KEY + "-music", on ? "on" : "off"); } catch {}
  const b = $("musicBtn"); if (b) { b.textContent = "Music: " + (on ? "on" : "off"); b.setAttribute("aria-pressed", on); }
  // Off just mutes the song (the tick fades it to 0), so the scene's song events keep their timing.
  if (MUSIC.ch && MUSIC.el.paused && !MUSIC.held) MUSIC.el.play().catch(() => {});
}
{
  const b = document.createElement("button"); b.id = "musicBtn";
  $("readBtn").after(b); b.onclick = () => setMusic(!MUSIC.on);
  setMusic(MUSIC.on);
  const st = document.createElement("style");
  st.textContent = `.vol { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: #c8c0e0; }
    .vol input { width: 80px; accent-color: #b57cf0; }`;
  document.head.appendChild(st);
  let after = b;
  [["music", "Music volume"], ["voice", "Voice volume"]].forEach(([k, label]) => {
    const l = document.createElement("label"); l.className = "vol";
    l.innerHTML = `${label.split(" ")[0]} <input type="range" min="0" max="100" step="1" aria-label="${label}">`;
    const r = l.querySelector("input"); r.value = LEVELS[k];
    r.oninput = () => {
      LEVELS[k] = +r.value;
      try { localStorage.setItem(SAVE_KEY + "-levels", JSON.stringify(LEVELS)); } catch {}
      if (k === "voice") VOICE_AUDIO.volume = voiceLevel();
    };
    r.onclick = r.onpointerdown = (e) => e.stopPropagation();
    after.after(l); after = l;
  });
}

// What a camera (4:3, looking down the room from the front, x = 0) sees of the floor:
// front = the z where the floor meets the bottom of the picture; half(z) = half the picture's width on the floor at depth z.
function floorView([, cy, cz], [, ly, lz], fov) {
  const t = Math.tan((fov / 2) * Math.PI / 180), len = Math.hypot(ly - cy, lz - cz), fy = (ly - cy) / len, fz = (lz - cz) / len;
  const down = Math.atan2(cy - ly, cz - lz) + (fov / 2) * Math.PI / 180;
  return { front: cz - cy / Math.tan(down), half: (z) => (-cy * fy + (z - cz) * fz) * t * (4 / 3) };
}

// ---------- title cards ----------
{
  const st = document.createElement("style");
  st.textContent = `#card { position: absolute; inset: 0; z-index: 30; background: #000; display: flex; flex-direction: column;
      align-items: center; justify-content: center; gap: calc(var(--u, 1px) * 10); opacity: 0; transition: opacity .8s; cursor: pointer; }
    #card.show { opacity: 1; }
    #peek img { background: #000; }
    #card .blk { max-width: 84%; text-align: center; text-wrap: balance; font-size: calc(var(--u, 1px) * 30); line-height: 1.12; }
    #card .num { color: #b8995a; font: calc(var(--u, 1px) * 7) "Press Start 2P", monospace; letter-spacing: .2em; }
    #card canvas { display: block; image-rendering: pixelated; }`;
  document.head.appendChild(st);
  const d = document.createElement("div"); d.id = "card"; d.hidden = true;
  d.innerHTML = `<div class="num"></div><div class="blk"><span class="blt sr"></span><canvas aria-hidden="true"></canvas></div>`;
  $("fade").after(d);
}

// The chapter name, drawn small and blown up, so it comes out in big square pixels like the rooms.
// CARD_LETTER: how tall the letters are in the drawing, in its pixels (smaller is blockier; much under 14
// gets hard to read). Each drawing pixel is a whole number of screen pixels, as near the card's old size
// as that allows. The blackletter is drawn with hard edges (no smoothing), then the gold gradient goes
// on each line and a one-pixel shadow behind.
const CARD_LETTER = 32;   // was 16: the pixels are half as big, so the capitals read
function drawCardTitle(text) {
  const cv = $("card").querySelector("canvas"), box = $("card").getBoundingClientRect();
  const u = parseFloat(getComputedStyle($("card")).getPropertyValue("--u")) || 2;
  const PX = Math.max(1, Math.round(u * 30 / CARD_LETTER)), size = Math.round(u * 30 / PX), lh = Math.round(size * 1.12);
  const maxW = Math.floor(box.width * 0.84 / PX) || 200;
  const x = cv.getContext("2d"), font = `400 ${size}px "Title Blackletter", Georgia, serif`;
  x.font = font;
  // Fewest lines that fit, split so the lines come out about the same length (like text-wrap: balance).
  const words = text.split(" "), wid = (ws) => x.measureText(ws.join(" ")).width;
  let lines = [text];
  for (let n = 1; n <= words.length; n++) {
    let best = null;
    const split = (from, left, acc) => {
      if (left === 1) { const all = [...acc, words.slice(from)]; const m = Math.max(...all.map(wid)); if (!best || m < best.m) best = { m, all }; return; }
      for (let k = from + 1; k <= words.length - left + 1; k++) split(k, left - 1, [...acc, words.slice(from, k)]);
    };
    split(0, n, []);
    if (best && (best.m <= maxW || n === words.length)) { lines = best.all.map((ws) => ws.join(" ")); break; }
  }
  const w = Math.ceil(Math.max(...lines.map((l) => x.measureText(l).width))) + 4, h = lh * lines.length + Math.ceil(size * 0.3) + 2;
  cv.width = w; cv.height = h; cv.style.width = w * PX + "px"; cv.style.height = h * PX + "px";
  // 1. the letters, white, with every pixel either solid or empty
  x.font = font; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = "#fff";
  lines.forEach((l, i) => x.fillText(l, w / 2, Math.round(i * lh + size * 0.92)));
  const img = x.getImageData(0, 0, w, h), a = img.data;
  for (let i = 3; i < a.length; i += 4) a[i] = a[i] > 96 ? 255 : 0;
  x.putImageData(img, 0, 0);
  // 2. gold, light at the top of each line to dark at the bottom
  x.globalCompositeOperation = "source-atop";   // not source-in: that would wipe the other lines
  const css = getComputedStyle(document.documentElement), top = css.getPropertyValue("--title-top").trim() || "#fff4c8",
    bot = css.getPropertyValue("--title-bot").trim() || "#c8963e", shadow = css.getPropertyValue("--title-shadow").trim() || "#0c0812";
  lines.forEach((_, i) => {
    const y0 = i * lh, g = x.createLinearGradient(0, y0, 0, y0 + size);
    g.addColorStop(0.25, top); g.addColorStop(0.85, bot); x.fillStyle = g; x.fillRect(0, y0, w, i === lines.length - 1 ? h - y0 : lh);
  });
  // 3. the hard shadow, one pixel down and right, behind
  const letters = document.createElement("canvas"); letters.width = w; letters.height = h; letters.getContext("2d").drawImage(cv, 0, 0);
  x.globalCompositeOperation = "source-over"; x.clearRect(0, 0, w, h);
  x.drawImage(letters, 1, 1); x.globalCompositeOperation = "source-in"; x.fillStyle = shadow; x.fillRect(0, 0, w, h);
  x.globalCompositeOperation = "source-over"; x.drawImage(letters, 0, 0);
}
// Shows chapter n's card, then calls done. Click to skip.
function showCard(n, done) {
  if (DBG.skipCards) { if (done) done(); return; }
  const d = $("card");
  d.querySelector(".num").textContent = "CHAPTER " + ROMAN[n];
  d.querySelector(".blt").textContent = CHAPTERS[n - 1];
  d.hidden = false; busy = true;
  drawCardTitle(CHAPTERS[n - 1]);
  if (document.fonts && !document.fonts.check('20px "Title Blackletter"'))
    document.fonts.load('20px "Title Blackletter"').then(() => { if (!d.hidden) drawCardTitle(CHAPTERS[n - 1]); });
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add("show")));
  let over = false;
  const end = () => {
    if (over) return; over = true; clearTimeout(timer);
    // Black behind the card first, so the room you're leaving doesn't show while the card fades.
    fade.style.transition = "none"; fade.style.opacity = 1;
    requestAnimationFrame(() => { fade.style.transition = ""; });
    d.classList.remove("show");
    setTimeout(() => { d.hidden = true; busy = false; done && done(); }, 800);
  };
  const timer = setTimeout(end, 4200);
  d.onclick = (e) => { e.stopPropagation(); end(); };
}

// Going to a room in a new chapter plays its card and song first. With the old map in hand, the
// View map journey (018-view-map.js) plays just before the card, then the card and song carry on.
const goLevelPlain = goLevel;
goLevel = function (id, from) {
  const ch = ROOM_CHAPTER[id];
  MUSIC.quiet = !!QUIET_ROOMS[id];
  if (!ch || ch === MUSIC.ch) return goLevelPlain(id, from);
  const was = L ? ROOM_CHAPTER[L.id] : MUSIC.ch;
  playTrack(ch);
  const card = () => showCard(ch, () => goLevelPlain(id, from));
  if (typeof showJourney === "function") showJourney(was, ch, card); else card();
};

// ---------- a drawing as a sprite ----------
// Like imageSprite, but only the paper around the figure goes see-through (filled in from the
// edges), so light parts inside the drawing stay solid. A picture that is already cut out
// (see-through background) keeps its own cut-out.
// The result is trimmed to the figure, so its feet sit on the floor. flip = mirror it: the engine
// expects characters drawn facing right, and mirrors them when they walk left.
async function drawnSprite(name, src, pw = 36, paper = 200, outline = "#1a1612", flip = false) {
  const img = new Image(); img.src = src; await img.decode();
  const ph = Math.round(pw * img.height / img.width);
  const c = document.createElement("canvas"); c.width = pw + 2; c.height = ph + 2;
  const x = c.getContext("2d"); x.drawImage(img, 1, 1, pw, ph);
  const cw = c.width, chh = c.height, n = cw * chh;
  const alpha = x.getImageData(0, 0, cw, chh).data, cutOut = [cw + 1, n - cw - 2].some((i) => alpha[i * 4 + 3] < 110);   // just inside the 1px border
  x.globalCompositeOperation = "destination-over"; x.fillStyle = "#fff"; x.fillRect(0, 0, cw, chh); x.globalCompositeOperation = "source-over";
  const d = x.getImageData(0, 0, cw, chh), a = d.data;
  const light = (i) => (a[i * 4] + a[i * 4 + 1] + a[i * 4 + 2]) / 3 > paper;
  const clear = new Uint8Array(n), stack = [];
  if (cutOut) for (let i = 0; i < n; i++) clear[i] = alpha[i * 4 + 3] < 110 ? 1 : 0;
  else for (let px = 0; px < cw; px++) stack.push(px, (chh - 1) * cw + px);
  if (!cutOut) for (let py = 0; py < chh; py++) stack.push(py * cw, py * cw + cw - 1);
  while (stack.length) {
    const i = stack.pop();
    if (clear[i] || !light(i)) continue;
    clear[i] = 1; const px = i % cw;
    if (px > 0) stack.push(i - 1); if (px < cw - 1) stack.push(i + 1);
    if (i >= cw) stack.push(i - cw); if (i < n - cw) stack.push(i + cw);
  }
  for (let i = 0; i < n; i++) {
    const o = i * 4;
    if (clear[i]) { a[o + 3] = 0; continue; }
    a[o + 3] = 255;
    for (let k = 0; k < 3; k++) a[o + k] = Math.round(a[o + k] / 255 * 31) / 31 * 255;
  }
  const oc = [1, 3, 5].map((i) => parseInt(outline.slice(i, i + 2), 16));
  for (let i = 0; i < n; i++) {
    if (!clear[i]) continue;
    const px = i % cw;
    if ((px > 0 && !clear[i - 1]) || (px < cw - 1 && !clear[i + 1]) || (i >= cw && !clear[i - cw]) || (i < n - cw && !clear[i + cw])) {
      const o = i * 4; a[o] = oc[0]; a[o + 1] = oc[1]; a[o + 2] = oc[2]; a[o + 3] = 255;
    }
  }
  x.putImageData(d, 0, 0);
  // Trim the empty margins (keeping a 1px edge for the outline), mirroring if asked.
  let x0 = cw, y0 = chh, x1 = -1, y1 = -1;
  for (let i = 0; i < n; i++) if (a[i * 4 + 3]) { const px = i % cw, py = (i / cw) | 0; x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); }
  const tw = x1 - x0 + 1, th = y1 - y0 + 1, t = document.createElement("canvas"); t.width = tw; t.height = th;
  const tx = t.getContext("2d");
  if (flip) { tx.translate(tw, 0); tx.scale(-1, 1); }
  tx.drawImage(c, x0, y0, tw, th, 0, 0, tw, th);
  SPR[name] = { tex: texOf(t, false), w: tw, h: th, canvas: t };
  if (location.hash.startsWith("#shot")) window.__SPR = SPR;   // for tests
}

// ---------- a plain chapter room ----------
// chapterRoom("id", { ch, name, w, d, h, wall, floor, ceil, outdoor, quiet, back: ["roomId", "place"],
//   next: ["roomId", "place"], floorColor, doorCols, light, fog, goal, onEnter }
// wall and floor are texture names: "stone" means T.stone., (L, R) => { ...things in the room... })
// Indoors: walls and doors on the left (back) and right (on). Outdoors: open ground fading into fog, with signposts.
const ROOM_GOALS = {};
function exitPost(L, x, z, hot, label) {
  const g = group(L, x, 0, z, 0, hot);
  put(L, boxG(0.1, 1.5, 0.1), mat({ map: T.wood }), 0, 0, 0, 0, null, g);
  put(L, planeG(0.25 * (label.length * 8 + 12) / 14, 0.25), mat({ map: signTex(label) }), 0, 1.15, 0.06, 0, null, g);
  return g;
}
// What the dwarf is carrying when he first walks into a chapter's room: everything picked up on the way that
// he still has. The mallet comes from the Glass Road (II), the beetle shell from the Old Road (first room of VII),
// Nevira's hairpin from the belltower (X), the spring water from Akalea (XIII), the Greenwood eye from the wedding (XVI).
function chapterKit(id, ch) {
  const kit = [];
  if (ch >= 3) kit.push("mallet");
  if (ch > 7 || (ch === 7 && id !== "beetleRoad")) kit.push("husk");
  if (ch >= 11) kit.push("hairpin");
  if (ch >= 14) kit.push("springWater");
  if (ch >= 17) kit.push("greenEye");
  return kit;
}
function chapterRoom(id, o, build) {
  ROOM_CHAPTER[id] = o.ch;
  ROOM_NAMES[id] = o.name;
  if (o.quiet) QUIET_ROOMS[id] = true;   // no song in this room (the chapter card still shows)
  if (o.goal) ROOM_GOALS[id] = o.goal;
  CHECKPOINTS.push(["Ch " + ROMAN[o.ch] + ": " + o.name, id, {}, chapterKit(id, o.ch)]);
  LV[id] = () => {
    const L = newLevel(id, o.name);
    const w = o.w || 10, d = o.d || 7, R = [w, d];
    const tx = (k) => T[k] || TEX[k];   // textures are named by string, since they're made after this file loads
    if (o.outdoor) put(L, floorG(w + 24, d + 16), mat({ map: tx(o.floor), color: o.floorColor ?? 0xffffff, rep: [(w + 24) / 2, (d + 16) / 2] }));
    else room(L, { w, d, h: o.h || 3.2, wall: tx(o.wall), floor: tx(o.floor), ceil: o.ceil ?? 0x101010, wallRep: o.wallRep || 1.4, trim: 0x16120e });
    const exit = (side, [to, place]) => {
      const x = side * (w / 2 - (o.outdoor ? 0.6 : 0)), sx = side * (w / 2 - 0.8);
      const hot = { name: (o.outdoor ? "Path to the " : "Door to the ") + place, go: to, stand: [sx, 1.2] };
      // nextOpen / nextLocked: the way on stays shut (and says nextLocked) until nextOpen() is true.
      const hots = [hot];
      if (side > 0 && o.nextOpen) {
        hot.show = o.nextOpen;
        hots.push({ name: hot.name, stand: hot.stand, show: () => !o.nextOpen(), say: o.nextLocked || [["Dwarf", "Not yet."]] });
      }
      for (const h of hots) {
        if (o.outdoor) exitPost(L, x, 1.0, h, place.toUpperCase());
        else onWall(L, side < 0 ? "left" : "right", R, doorTex(...(o.doorCols || ["#16120e", "#3e3226"])), 1.1, 2.0, 1.2, 0, h);
      }
      L.entries[to] = [side * Math.min(w / 2 - 1.3, 3.4), 1.4];
    };
    if (o.back) exit(-1, o.back);
    if (o.next) exit(1, o.next);
    // The floor is walkable right up to the bottom of the picture (indoors: or to the front edge of the floor).
    // In wide rooms the camera sits far back, so that front strip is narrower than the room: walkSide keeps
    // everyone inside the picture there. Behind the old front line (d / 2 - 0.6) nothing changes.
    const camAt = [0, 2.9 + Math.max(0, w - 10) * 0.25, d - 0.4 + Math.max(0, w - 10) * 0.9], camLook = [0, 1.0, -0.9], camFov = 52;
    const view = floorView(camAt, camLook, camFov), oldFront = d / 2 - 0.6;
    const front = Math.max(oldFront, Math.min(o.outdoor ? 99 : d / 2 - 0.15, view.front - 0.25));
    L.walk = [-w / 2 + 0.7, w / 2 - 0.7, -d / 2 + 1.6, front];
    // (A room that lays out its own L.walk afterwards is left alone.)
    L.walkSide = (z) => (L.walk[3] !== front || z <= oldFront + 0.001 ? Infinity : Math.max(1, view.half(z) - 0.45));
    L.start = [-Math.min(w / 2 - 1.3, 3.4), 1.4];
    L.light = o.light || { amb: 0x606068, dir: [0.3, -1, -0.4], dirCol: 0x505050, pts: [] };
    L.fog = o.fog || [0x080808, 9, 22]; L.bg = L.fog[0];
    cam(L, camAt, camLook, camFov);   // wider rooms: camera steps back
    L.onEnter = o.onEnter;
    if (build) build(L, R, w, d);
    return L;
  };
}
// Scatter n copies of a shape over an area: [left, right, back, front].
function scatter(L, n, area, make) {
  for (let i = 0; i < n; i++) make(area[0] + rnd() * (area[1] - area[0]), area[2] + rnd() * (area[3] - area[2]), i);
}

// ---------- recorded voices ----------
// Lines recorded by voice/make_voices.py (Piper) play from game/voice/<id>.mp3, all at the same
// loudness. Anything not recorded yet falls back to the browser's speech voices.
const lineId = (s) => {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(s)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h.toString(16).padStart(8, "0");
};
const VOICE_AUDIO = new Audio();
const speakSystem = speak, stopSystem = stopSpeaking;
speak = function (name, text) {
  if (!voicesOn) return;
  const words = text.replace(/\(.*?\)/g, "").replace(/[*]/g, "").trim();
  if (!/[A-Za-z]/.test(words)) return;   // "..." stays silent
  const id = lineId((name || "") + "|" + words);
  if (typeof VOICE_LINES === "undefined" || !VOICE_LINES.has(id)) return speakSystem(name, text);
  const done = () => {
    if (!speaking) return;
    speaking = false; clearTimeout(speakTimer);
    if (pendingNext) { pendingNext = false; next(); }
  };
  VOICE_AUDIO.onended = VOICE_AUDIO.onerror = done;
  VOICE_AUDIO.src = "game/voice/" + id + ".mp3"; VOICE_AUDIO.volume = voiceLevel();
  speaking = true;
  clearTimeout(speakTimer); speakTimer = setTimeout(done, words.length * 110 + 4000);
  VOICE_AUDIO.play().catch(done);
};
stopSpeaking = function () { VOICE_AUDIO.pause(); stopSystem(); };
if (location.hash.startsWith("#shot")) window.__voice = { lineId, has: (id) => typeof VOICE_LINES !== "undefined" && VOICE_LINES.has(id), audio: VOICE_AUDIO };

// ---------- Shift+M: song timing readout ----------
// Shows the song's time, section, energy and tempo, to help pick moments for L.cues.
{
  const hud = document.createElement("div"); hud.id = "songHud"; hud.hidden = true;
  hud.style.cssText = "position:absolute;left:8px;bottom:8px;z-index:40;background:rgba(0,0,0,.75);color:#d8f0c8;font:11px/1.5 monospace;padding:6px 9px;border-radius:4px;pointer-events:none;white-space:pre";
  $("fade").after(hud);
  window.addEventListener("keydown", (e) => { if (e.shiftKey && e.key.toLowerCase() === "m") hud.hidden = !hud.hidden; });
  const mmss = (t) => `${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, "0")}`;
  const show = () => {
    if (!hud.hidden && SONG.ch) {
      const m = SONG_MAPS[SONG.ch], s = SONG.section, si = m.sections.indexOf(s);
      const bar = "#".repeat(Math.round(SONG.energy * 20)).padEnd(20, ".");
      hud.textContent = `${ROMAN[SONG.ch]}. ${CHAPTERS[SONG.ch - 1]}\n${mmss(SONG.t)} / ${mmss(m.dur)}   ${m.bpm} bpm   ${SONG.beat < 0.15 ? "*" : " "}\n` +
        `section ${si + 1}/${m.sections.length} (${s ? s.mood : "?"})\nenergy [${bar}]`;
    }
    requestAnimationFrame(show);
  };
  requestAnimationFrame(show);
}
if (location.hash.startsWith("#shot")) window.__song = { SONG, MUSIC };

// ---------- debug panel: Skip section ----------
// Adds to the kit's debug panel (#debug in the address, or Shift+D): skip title cards and talk,
// fast walking, jump to any chapter, and move around inside the current song to test timed moments.
// Esc skips the current conversation at any time.
function skipTalk() {
  if (!talking() || choosing) return;
  stopSpeaking();
  for (let i = 0; i < 300 && talking() && !choosing; i++) { if (typing) finishType(); next(); }
  stopSpeaking();
}
window.addEventListener("keydown", (e) => { if (e.key === "Escape" && talking()) { e.preventDefault(); skipTalk(); } });
// Jump the song to t seconds without firing every event in between.
function songSeek(t) {
  const map = SONG_MAPS[MUSIC.ch]; if (!map) return;
  t = Math.max(0, Math.min(map.dur - 0.5, t));
  MUSIC.el.currentTime = t;
  const after = (list) => { const i = list.findIndex((x) => x > t); return i < 0 ? list.length : i; };
  Object.assign(songPos, { t, beat: after(map.beats), hit: after(map.hits), rise: after(map.rises), sec: after(map.sections.map((s) => s.t)) });
}
{
  const saveDbg = () => { try { localStorage.setItem(SAVE_KEY + "-debug", JSON.stringify(DBG)); } catch {} };
  const box = document.createElement("div");
  box.innerHTML = `<div class="dbgHead"><b>Skip</b></div>
    <div class="dbgRow">
      <label><input type="checkbox" data-k="skipCards"> Skip title cards</label>
      <label><input type="checkbox" data-k="skipTalk"> Skip all talk</label>
      <label><input type="checkbox" data-k="fastWalk"> Fast walk</label>
      <label><input type="checkbox" data-k="fullMap"> Complete map (every place open)</label>
      <label><input type="checkbox" id="dbgHud"> Song readout (Shift+M)</label>
    </div>
    <div class="dbgRow"><label>Chapter <select id="dbgChapter"></select></label> <button id="dbgChGo">Go</button></div>
    <div class="dbgRow"><b style="font-size:12px">Song:</b> <span id="dbgSongPos" class="dbgNote"></span>
      <button data-seek="-10">−10s</button><button data-seek="10">+10s</button>
      <button data-next="rises">Next swell</button><button data-next="hits">Next hit</button></div>
    <div class="dbgRow" id="dbgSections"></div>
    <div class="dbgNote">Esc skips the current conversation. Skip settings are remembered.</div>`;
  $("debug").appendChild(box);
  box.querySelectorAll("[data-k]").forEach((cb) => {
    cb.checked = !!DBG[cb.dataset.k];
    cb.onchange = () => { DBG[cb.dataset.k] = cb.checked; saveDbg(); if (cb.checked && cb.dataset.k === "skipTalk") skipTalk(); };
  });
  const hudBox = box.querySelector("#dbgHud");
  hudBox.onchange = () => { $("songHud").hidden = !hudBox.checked; };
  // Chapters, in order, each going to its room.
  const sel = box.querySelector("#dbgChapter");
  // Filled in once the chapter files (which load after this one) have registered their rooms.
  const fillChapters = () => Object.entries(ROOM_CHAPTER).sort((a, b) => a[1] - b[1]).forEach(([room, n]) => {
    const o = document.createElement("option"); o.value = room; o.textContent = ROMAN[n] + ". " + CHAPTERS[n - 1]; sel.appendChild(o);
  });
  box.querySelector("#dbgChGo").onclick = () => debugJump(sel.value);
  box.querySelectorAll("[data-seek]").forEach((b) => (b.onclick = () => songSeek(MUSIC.el.currentTime + +b.dataset.seek)));
  box.querySelectorAll("[data-next]").forEach((b) => (b.onclick = () => {
    const list = SONG_MAPS[MUSIC.ch]?.[b.dataset.next] || [], t = MUSIC.el.currentTime;
    const n = list.find((x) => x > t + 0.2); if (n != null) songSeek(n - 1.5);   // land just before it
  }));
  // Section buttons for whichever song is playing, plus the live position.
  let shownCh = 0;
  const mmss = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
  const refresh = () => {
    if (!sel.options.length) fillChapters();
    if (!$("debug").hidden && MUSIC.ch && SONG_MAPS[MUSIC.ch]) {
      if (shownCh !== MUSIC.ch) {
        shownCh = MUSIC.ch;
        const row = box.querySelector("#dbgSections"); row.textContent = "";
        SONG_MAPS[MUSIC.ch].sections.forEach((s, i) => {
          const b = document.createElement("button"); b.textContent = `${i + 1}: ${mmss(s.t)} ${s.mood}`;
          b.onclick = () => songSeek(s.t); row.appendChild(b);
        });
      }
      const s = SONG.section, si = s ? SONG_MAPS[MUSIC.ch].sections.indexOf(s) + 1 : 0;
      box.querySelector("#dbgSongPos").textContent = `${ROMAN[MUSIC.ch]} ${mmss(MUSIC.el.currentTime)} / ${mmss(SONG_MAPS[MUSIC.ch].dur)}, section ${si}`;
      hudBox.checked = !$("songHud").hidden;
    }
    // Skip all talk / fast walk act every frame.
    if (DBG.skipTalk && talking() && !choosing) skipTalk();
    if (L && L.player) L.player.speed = DBG.fastWalk ? 9.6 : 2.4;
    requestAnimationFrame(refresh);
  };
  requestAnimationFrame(refresh);
}

// ---------- credits ----------
// From the title screen, and at the end of the last chapter. The voice list comes from
// voice/make_voices.py (VOICE_CREDITS), so it always matches who actually speaks.
{
  const st = document.createElement("style");
  st.textContent = `#credits { position: absolute; inset: 0; z-index: 35; background: #050505; color: #d8d8d0; overflow-y: auto;
      font: calc(var(--u, 1px) * 6.5)/1.6 Georgia, serif; text-align: center; padding: 6% 8%; box-sizing: border-box; }
    #credits h1 { font: calc(var(--u, 1px) * 14) Georgia, serif; margin: 0 0 .2em; color: #f0f0e8; }
    #credits h2 { font: calc(var(--u, 1px) * 7) "Press Start 2P", monospace; color: #8a8a7a; letter-spacing: .15em; margin: 2em 0 .8em; }
    #credits .who { color: #f0e8d0; } #credits .small { color: #8a8a7a; font-size: .85em; }
    #credits p { margin: .35em 0; } #credits button { margin-top: 2em; }`;
  document.head.appendChild(st);
  const d = document.createElement("div"); d.id = "credits"; d.hidden = true;
  $("fade").after(d);
  const esc = (s) => String(s).replace(/[&<>]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[ch]);
  // Where to hear the music. Only links checked to belong to Hill Dwarf.
  // Artist pages where there is one. Amazon Music has no artist page to link, so it opens the first record.
  const LISTEN = [["Bandcamp", "https://hilldwarf.bandcamp.com"],
                  ["Subvert", "https://www.subvert.fm/hill-dwarf"],
                  ["Spotify", "https://open.spotify.com/artist/3XLO5nRtB2TDf95KzpHkWz"],
                  ["Apple Music", "https://music.apple.com/us/artist/hill-dwarf/1789614048"],
                  ["YouTube Music", "https://music.youtube.com/channel/UCRRHoN7vIVEfCKL681eRILA"],
                  ["Tidal", "https://tidal.com/browse/artist/53165390"],
                  ["Deezer", "https://www.deezer.com/artist/297474981"],
                  ["Amazon Music", "https://music.amazon.com/albums/B0FT84F9JY"],
                  ["Qobuz", "https://www.qobuz.com/us-en/interpreter/hill-dwarf/25531802"]];
  window.LISTEN = LISTEN;   // for tests/listen-menu.js
  const links = LISTEN.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join(" · ");
  // On the title screen they sit in a menu under a Listen button (styled like the song bar's menu, below).
  st.textContent += ` #credits a { color: #9a8fb0; text-decoration: none; } #credits a:hover { color: #fce890; }
    #listenWrap { position: relative; display: inline-block; }
    #title #listenMenu { left: 50%; transform: translateX(-50%); bottom: calc(100% + var(--u, 1px) * 2); z-index: 3; }`;
  window.showCredits = function () {
    const voices = (typeof VOICE_CREDITS !== "undefined" ? VOICE_CREDITS : []).map((v) =>
      `<p><span class="who">${v.characters.map(esc).join(", ")}</span><br>voice: ${esc(v.voice)}<br>
       <span class="small">${esc(v.source)} · ${esc(v.license)}</span></p>`).join("");
    d.innerHTML = `<h1>Hill Dwarf</h1><p class="small">a point-and-click adventure</p>
      <h2>MUSIC</h2><p class="who">Hill Dwarf</p>
      <p><i>Hill Dwarf</i> · Chapters I–XII</p><p><i>Wayward Wanderings on the Merchants' Highway</i> · Chapters XIII–XVIII</p>
      <p class="small">Listen: ${links}</p>
      <h2>VOICES</h2><p class="small">Spoken by Piper, open-source text-to-speech, with voices from rhasspy/piper-voices.</p>${voices}
      <h2>PICTURES</h2><p><i>Hill Dwarf</i> album art and the dwarf by Hill Dwarf</p>
      <p><i>Wayward Wanderings on the Merchants' Highway</i> artwork by <span class="who">High Priest of Saturn</span></p>
      <p class="small">Archway, princess woodcut and parchment: public-domain images via rawpixel</p>
      <h2>MADE WITH</h2><p>The point-and-click kit from <i>Mysteries of Manor Konsz</i></p>
      <p class="small">three.js · Press Start 2P font by CodeMan38 · Piper · librosa</p>
      <p style="margin-top:2.2em"><i>Thank you to Claude and Agy for the engineering assistance in making this dream a reality.</i></p>
      <button id="creditsClose">Close</button>`;
    d.hidden = false; d.scrollTop = 0;
    d.querySelector("#creditsClose").onclick = (e) => { e.stopPropagation(); d.hidden = true; };
  };
  d.addEventListener("click", (e) => e.stopPropagation());
  // A Credits button on the title screen, next to Play.
  const b = document.createElement("button"); b.id = "creditsBtn"; b.textContent = "Credits";
  b.onclick = (e) => { e.stopPropagation(); showCredits(); };
  $("playBtn").parentElement.appendChild(b);
  // A Listen button beside them opens a menu of places to hear the music. Links open a new tab, and
  // clicks and keys in it never reach the game. Escape, or a click anywhere else, closes it.
  const lw = document.createElement("span"); lw.id = "listenWrap";
  lw.innerHTML = `<div id="listenMenu" role="menu" hidden><div class="hd">Listen to Hill Dwarf on:</div>` +
    LISTEN.map(([n, u]) => `<a role="menuitem" href="${u}" target="_blank" rel="noopener">${n}</a>`).join("") +
    `</div><button id="listenBtn" type="button" aria-haspopup="menu" aria-expanded="false">Listen</button>`;
  $("playBtn").parentElement.appendChild(lw);
  const lb = lw.querySelector("#listenBtn"), lm = lw.querySelector("#listenMenu");
  const openListen = (open) => { lm.hidden = !open; lb.setAttribute("aria-expanded", open); };
  lb.onclick = () => { openListen(lm.hidden); if (!lm.hidden) lm.querySelector("a").focus(); };
  lw.addEventListener("click", (e) => e.stopPropagation());
  lw.addEventListener("keydown", (e) => {
    if (lm.hidden) { if (e.key === " " || e.key === "Enter") e.stopPropagation(); return; }
    e.stopPropagation();
    const as = [...lm.querySelectorAll("a")], i = as.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); openListen(false); lb.focus(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); as[(i + (e.key === "ArrowDown" ? 1 : as.length - 1)) % as.length].focus(); }
  });
  window.addEventListener("pointerdown", (e) => { if (!lm.hidden && !lw.contains(e.target)) openListen(false); }, true);
}

// ---------- the song's name, always at the bottom of the game window ----------
// While a song plays, its title sits in the bottom-left corner. Click it for a small menu of places
// to hear that song. One row per song, in chapter order (the services' own titles are in the comments;
// three differ a little from the chapter names):
//   [Bandcamp track, Spotify track, Apple Music album/track, Tidal track, Deezer track, Amazon Music album?track]
// "" = no page for that one song was found on that service, so the menu links to the artist or record there.
const SONG_LINKS = [
  ["a-meeting-of-heroes-at-mossy-tavern", "6qxoxdyitT3FUjAGpQHUhU", "1843396483/1843396485", "463848787", "3579341741", "B0FT84F9JY?trackAsin=B0FT831NTH"],   // 1. A Meeting of Heroes at Mossy Tavern
  ["walking-among-the-glass-columns", "3kZJ8MfaeQUlj4Gj6rdDTc", "1843396483/1843396487", "463848788", "3579341751", "B0FT84F9JY?trackAsin=B0FT84J2VS"],   // 2. Walking Among the Glass Columns
  ["poppies-on-the-hill", "2UYM5TVtt2l5UcMgTRq90i", "1843396483/1843396489", "463848789", "3579341761", ""],   // 3. Poppies on the Hill
  ["deep-in-the-cave-of-the-ice-elves", "4gMDDRqNzl1LmIIc2I3ecr", "1843396483/1843396490", "463848790", "3579341771", ""],   // 4. Deep in the Cave of the Ice Elves
  ["the-potion-masters-cabinet", "3C0JJSSkCNdVwW0PFNKOzM", "1843396483/1843396491", "463848791", "3579341781", "B0FT84F9JY?trackAsin=B0FT7ZMQNN"],   // 5. The Potion Master's Cabinet
  ["the-turnips-have-grown-appendages", "7A7SSkee0xilURat4kZWDr", "1843396483/1843396492", "463848792", "3579341791", "B0FT84F9JY?trackAsin=B0FT863G7W"],   // 6. The Turnips Have Grown Appendages
  ["procession-of-the-beetle-shelled-army", "5wOgqMwbEflXcGJGiADeTC", "1843396483/1843396493", "463848793", "3579341801", "B0FT84F9JY?trackAsin=B0FT84NWV6"],   // 7. Procession of the Beetle-shelled Army
  ["the-princess-found-a-cursed-mirror-2", "53LjkAncBwBucglcKmemd7", "1843396483/1843396734", "463848794", "3579341811", "B0DSM1STTV?trackAsin=B0DSM3DZXT"],   // 8. The Princess Found a Cursed Mirror
  ["will-the-trollocs-attack-in-the-rain", "7KlZ2P6tIyi4mQpWbsXRX4", "1843396483/1843396735", "463848795", "3579341821", "B0FT84F9JY?trackAsin=B0FT837ZX6"],   // 9. Will the Trollocs Attack in the Rain?
  ["balefire-from-the-belltower", "6kMmsoN3DrWt7f2y8zDqoy", "1843396483/1843396736", "463848796", "3579341831", "B0FT84F9JY?trackAsin=B0FT8686S2"],   // 10. Balefire from the Belltower
  ["running-through-the-moonlit-fog", "0Q2o3G2iuQB0kZKnxSiX7U", "1843396483/1843396737", "463848797", "3579341841", ""],   // 11. Running Through the Moonlit Fog
  ["raccoon-bandits-have-occupied-the-abandoned-keep", "5rgeNAz3yX0tjuVPkNZHpR", "1843396483/1843396738", "463848798", "3579341851", "B0FT84F9JY?trackAsin=B0FT831H4C"],   // 12. Raccoon Bandits Have Occupied the Abandoned Keep
  ["the-spring-of-akalea", "", "1850869321/1850869322", "471084394", "3634035802", "B0FZ3TY99P?trackAsin=B0FZ3ZVS35"],   // 13. The Spring of Akalea
  ["inhabitants-of-the-grotto-of-lost-souls", "7u8uuUOIfuAz83KDELR7Q4", "1850869321/1850869323", "471084395", "3634035812", "B0FZ3TY99P?trackAsin=B0FZ452MJW"],   // 14. Inhabitants of the Grotto of Lost Souls
  ["a-plague-of-jealousy-on-unsuspecting-villagers", "", "1850869321/1850869324", "471084396", "3634035822", "B0FZ3TY99P?trackAsin=B0FZ435RHM"],   // 15. A Plague of Jealousy on Unsuspecting Villagers
  ["the-green-kings-wedding", "1gCdZbfCvAQgkyooZ5blwr", "1850869321/1850869325", "471084397", "3634035832", "B0FZ3TY99P?trackAsin=B0FZ3ZM6RS"],   // 16. The Green King's Wedding
  ["an-arduous-climb-of-horned-mountain", "", "1850869321/1850869326", "471084398", "3634035842", "B0FZ3TY99P?trackAsin=B0FZ3X5665"],   // 17. An Arduous Climb of Horned Mountain
  ["matterlightblooming-phenomenon", "3oSCyxzk5O40KnBGHV46Ut", "1850869321/1850869327", "471084399", "3634035852", "B0FZ3TY99P?trackAsin=B0FZ3WT8B8"],   // 18. Matterlightblooming Phenomenon
];
// Each service: its name, and how to turn a song's row (r) and chapter number (n) into a link.
const SONG_SERVICES = [
  ["Bandcamp", (r) => "https://hilldwarf.bandcamp.com/track/" + r[0]],
  // Subvert and YouTube Music have no page for each song that could be checked, so they open the artist page.
  ["Subvert", () => "https://www.subvert.fm/hill-dwarf"],
  ["Spotify", (r) => r[1] ? "https://open.spotify.com/track/" + r[1] : "https://open.spotify.com/artist/3XLO5nRtB2TDf95KzpHkWz"],
  ["Apple Music", (r) => `https://geo.music.apple.com/us/album/_/${r[2].split("/")[0]}?i=${r[2].split("/")[1]}`],
  ["YouTube Music", () => "https://music.youtube.com/channel/UCRRHoN7vIVEfCKL681eRILA"],
  ["Tidal", (r) => "https://tidal.com/browse/track/" + r[3]],
  ["Deezer", (r) => "https://www.deezer.com/track/" + r[4]],
  ["Amazon Music", (r, n) => "https://music.amazon.com/albums/" + (r[5] || (n > 12 ? "B0FZ3TY99P" : "B0FT84F9JY"))],
  // Qobuz has the album pages (checked) but no page for a single track, so every song links to its record.
  ["Qobuz", (r, n) => n > 12 ? "https://www.qobuz.com/us-en/album/wayward-wanderings-on-the-merchants-highway-hill-dwarf/pbfg9b8m075ca"
                            : "https://www.qobuz.com/us-en/album/hill-dwarf-hill-dwarf/vj34siaeof8pc"],
];
{
  const st = document.createElement("style");
  // The bar is as tall as the gap under the dialogue box, so it never covers the words. The action
  // button moves up a little to sit above it.
  st.textContent = `#song { position: absolute; left: 0; bottom: 0; z-index: 33; max-width: 100%; }
    #songBtn { display: flex; max-width: 100%; overflow: hidden; white-space: nowrap; cursor: pointer;
      font: max(7px, calc(var(--u, 1px) * 4))/1.1 var(--pxf); color: #fce890; background: rgba(12, 8, 18, .82);
      border: 0; border-top: calc(var(--u, 1px) * .5) solid #9a6a1c; border-right: calc(var(--u, 1px) * .5) solid #9a6a1c; box-shadow: none;
      padding: calc(var(--u, 1px) * .5) calc(var(--u, 1px) * 3); text-shadow: calc(var(--u, 1px) * .5) calc(var(--u, 1px) * .5) 0 #000; }
    #songBtn .t { overflow: hidden; text-overflow: ellipsis; min-width: 0; } #songBtn .l { flex: none; white-space: pre; }
    #songBtn:hover, #songBtn[aria-expanded="true"] { background: #fce890; color: #2a1808; text-shadow: none; }
    #songBtn:focus-visible { outline: calc(var(--u, 1px) * .75) solid #fff; outline-offset: calc(var(--u, 1px) * -1); }
    #songMenu, #listenMenu { position: absolute; left: calc(var(--u, 1px) * 2); bottom: calc(100% + var(--u, 1px) * 2); min-width: calc(var(--u, 1px) * 96);
      padding: calc(var(--u, 1px) * 4) calc(var(--u, 1px) * 5); background: #ecd8a4; color: #2a1808; border: calc(var(--u, 1px)) solid #9a6a1c;
      box-shadow: inset calc(var(--u, 1px)) calc(var(--u, 1px)) 0 #fff4cc, inset calc(var(--u, 1px) * -1) calc(var(--u, 1px) * -1) 0 #c8a868,
        0 0 0 calc(var(--u, 1px) * .75) #0c0812, calc(var(--u, 1px) * 2) calc(var(--u, 1px) * 2) 0 rgba(0, 0, 0, .6); }
    #songMenu .hd, #listenMenu .hd { font: max(7px, calc(var(--u, 1px) * 4))/1.5 var(--pxf); color: #a02818; margin-bottom: calc(var(--u, 1px) * 2); max-width: calc(var(--u, 1px) * 120); }
    #songMenu a, #listenMenu a { display: block; font: max(9px, calc(var(--u, 1px) * 5.5))/1.5 var(--pxf); color: #2a1808; text-decoration: none; white-space: nowrap;
      padding: calc(var(--u, 1px) * 1.5) calc(var(--u, 1px) * 2); margin: 0 calc(var(--u, 1px) * -2); }
    #songMenu a::before, #listenMenu a::before { content: "▸ "; }
    #songMenu a:hover, #songMenu a:focus-visible, #listenMenu a:hover, #listenMenu a:focus-visible { color: #a02818; background: #dcc48c; outline: none; }
    #actBtn { bottom: calc(var(--u) * 12); }`;
  document.head.appendChild(st);
  const bar = document.createElement("div"); bar.id = "song"; bar.hidden = true;
  bar.innerHTML = `<div id="songMenu" role="menu" hidden></div>
    <button id="songBtn" type="button" aria-haspopup="menu" aria-expanded="false"></button>`;
  $("stage").appendChild(bar);
  const btn = bar.querySelector("#songBtn"), menu = bar.querySelector("#songMenu");
  let shown = 0;
  // Chapter n's links, as [service name, address] pairs (also used by tests/song-bar.js).
  window.songLinks = (n) => (SONG_LINKS[n - 1] ? SONG_SERVICES.map(([name, url]) => [name, url(SONG_LINKS[n - 1], n)]) : []);
  const openMenu = (open) => { menu.hidden = !open; btn.setAttribute("aria-expanded", open); };
  const show = (n) => {
    shown = n; bar.hidden = !n; openMenu(false);
    if (!n) return;
    btn.innerHTML = `<span class="t"></span><span class="l"> · listen</span>`;
    btn.firstChild.textContent = "♪ " + CHAPTERS[n - 1];
    btn.title = "Where to hear this song";
    btn.setAttribute("aria-label", CHAPTERS[n - 1] + ", listen: where to hear this song");
    menu.innerHTML = `<div class="hd"></div>` + songLinks(n).map(([name, url]) =>
      `<a role="menuitem" href="${url}" target="_blank" rel="noopener">${name}</a>`).join("");
    menu.firstChild.textContent = "Listen to " + CHAPTERS[n - 1] + " on:";
  };
  btn.onclick = () => { openMenu(menu.hidden); if (!menu.hidden) menu.querySelector("a").focus(); };
  // Clicks and keys on the bar are the bar's own: they never walk the dwarf or move the talk along.
  bar.addEventListener("click", (e) => e.stopPropagation());
  bar.addEventListener("keydown", (e) => {
    if (menu.hidden) { if (e.key === " " || e.key === "Enter") e.stopPropagation(); return; }
    e.stopPropagation();
    const links = [...menu.querySelectorAll("a")], i = links.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); openMenu(false); btn.focus(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); links[(i + (e.key === "ArrowDown" ? 1 : links.length - 1)) % links.length].focus(); }
  });
  window.addEventListener("pointerdown", (e) => { if (!menu.hidden && !bar.contains(e.target)) openMenu(false); }, true);
  // Follow whichever song is playing (or about to), and stay out of the way on the title screen.
  // Also hidden under a chapter card, the credits and the player screen, and (without a sound) while the
  // dwarf's feet are in the strip of floor the bar sits over, so it never covers where he stands.
  const feet = new THREE.Vector3();
  setInterval(() => {
    const cover = !$("card").hidden || (document.getElementById("credits") || {}).hidden === false || (document.getElementById("players") || {}).hidden === false;
    const n = $("title").hidden && !cover && !MUSIC.quiet ? (MUSIC.next || MUSIC.ch) : 0;
    if (n !== shown) show(SONG_LINKS[n - 1] ? n : 0);
    let low = false;
    try {
      if (n && menu.hidden && typeof L !== "undefined" && L.player && L.player.body && curCam) {
        L.player.body.getWorldPosition(feet); feet.project(curCam);
        const sr = $("stage").getBoundingClientRect(), br = btn.getBoundingClientRect();
        low = (1 - feet.y) / 2 * sr.height > br.top - sr.top - 2;
      }
    } catch (e) {}
    bar.style.visibility = low ? "hidden" : "";
  }, 100);
}

// ---------- debug panel placement ----------
// The kit puts the panel below the game, where it opens off-screen. Float it over the right side
// instead, with its own scrollbar and a solid background (in full screen it sits over the picture), and open it
// when #debug is added to the address (no reload needed). It is inside #game, so it shows in real full screen too.
{
  const st = document.createElement("style");
  st.textContent = `#debug { position: fixed; top: 10px; right: 10px; width: 360px; max-width: calc(100vw - 20px);
    max-height: calc(var(--vh, 100vh) - 20px); overflow-y: auto; margin: 0; z-index: 60; box-shadow: 0 6px 24px rgba(0,0,0,.6);
    padding: 8px 10px; background: var(--bg1); border: var(--p) solid var(--k0); box-sizing: border-box; }`;
  document.head.appendChild(st);
  window.addEventListener("hashchange", () => { if (/debug/.test(location.hash)) $("debug").hidden = false; });
  // A Debug button in the menu bar, and the panel remembers whether it was open.
  const dbg = $("debug"), btn = document.createElement("button");
  btn.id = "debugBtn"; btn.textContent = "Debug";
  const sync = () => { btn.setAttribute("aria-pressed", !dbg.hidden); try { localStorage.setItem(SAVE_KEY + "-debugOpen", dbg.hidden ? "0" : "1"); } catch {} };
  btn.onclick = (e) => { e.stopPropagation(); dbg.hidden = !dbg.hidden; sync(); };
  $("restartBtn").after(btn);
  try { if (localStorage.getItem(SAVE_KEY + "-debugOpen") === "1") dbg.hidden = false; } catch {}
  new MutationObserver(sync).observe(dbg, { attributes: true, attributeFilter: ["hidden"] });
}
if (location.hash.startsWith("#shot")) window.__showCard = showCard;   // tests: show a title card
