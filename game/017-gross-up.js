// 017-gross-up.js: gross-ups. A hard cut from the scene to a full-frame drawing, much more detailed than
// the voxel world (a ghastly turnip, Thistlebone's teeth...), held for a moment with a slow push-in, then a
// hard cut back. Like the peek close-up (engine), but timed, and no caption. Silent by default: the song carries it.
//
//   grossUp("grossup-turnip", () => say([...]))           the picture is game/art/grossup-turnip.png
//   grossUp("grossup-turnip", done, { hold: 2600, sting: true, zoom: 1.12, at: "50% 40%" })
//
// Draw them at 320x240 (the game picture is 4:3) and export a 1x PNG. They're shown pixelated, cropped to fill.
// A click (or any key) cuts back early. The game is busy while it's up, so nothing walks or talks over it.

const GROSS = { el: null, ctx: null };

function grossEl() {
  if (GROSS.el) return GROSS.el;
  const css = document.createElement("style");
  css.textContent = `
    #gross { position: absolute; inset: 0; background: #000; overflow: hidden; cursor: pointer; z-index: 5; }
    #gross img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; image-rendering: pixelated;
      transform-origin: 50% 45%; }
    #gross.go img { transition: transform var(--hold) cubic-bezier(.2,.6,.3,1); transform: scale(var(--zoom)); }
    #gross.shake img { animation: grossShake .18s steps(2) 2; }
    @keyframes grossShake { 0% { translate: calc(var(--u) * -2) 0; } 50% { translate: calc(var(--u) * 2) calc(var(--u) * 1); } 100% { translate: 0 0; } }`;
  document.head.appendChild(css);
  const d = document.createElement("div");
  d.id = "gross"; d.hidden = true; d.innerHTML = '<img alt="">';
  $("fade").before(d);   // under the fade and the title, over the scene
  return (GROSS.el = d);
}

// The sting: a low, sour cluster that swells and snaps off. Quiet, under the song. Off when the music is off.
function grossSting(hold) {
  if (typeof MUSIC !== "undefined" && !MUSIC.on) return;
  try {
    const c = GROSS.ctx || (GROSS.ctx = new (window.AudioContext || window.webkitAudioContext)());
    if (c.state === "suspended") c.resume();
    const t = c.currentTime, end = t + hold / 1000;
    [[55, 0.5], [58.3, 0.4], [82.4, 0.3], [116.5, 0.2], [174.6, 0.12]].forEach(([hz, v]) => {
      const o = c.createOscillator(), g = c.createGain();
      o.type = "sawtooth"; o.frequency.setValueAtTime(hz, t); o.frequency.linearRampToValueAtTime(hz * 0.97, end);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(v * 0.05, t + 0.03);
      g.gain.linearRampToValueAtTime(v * 0.09, end - 0.05);
      g.gain.linearRampToValueAtTime(0, end);
      o.connect(g); g.connect(c.destination); o.start(t); o.stop(end + 0.05);
    });
  } catch (e) {}
}

function grossUp(name, done, opt = {}) {
  const hold = opt.hold || 2200, src = IMAGES[name];
  if (!src || DBG.skipCards) { if (done) done(); return; }
  const d = grossEl(), img = d.querySelector("img");
  img.src = src; img.style.objectPosition = opt.at || "50% 50%";
  d.style.setProperty("--hold", hold + "ms"); d.style.setProperty("--zoom", opt.zoom || 1.08);
  d.className = ""; d.hidden = false; busy = true;
  window.__grossUp = name;   // for tests: the last one shown
  requestAnimationFrame(() => requestAnimationFrame(() => (d.className = "go shake")));
  if (opt.sting) grossSting(hold);
  let over = false;
  const end = () => {
    if (over) return; over = true; clearTimeout(timer);
    removeEventListener("keydown", key, true);
    d.hidden = true; d.className = ""; busy = false;
    if (done) done();
  };
  const key = (e) => { e.preventDefault(); e.stopPropagation(); end(); };
  const timer = setTimeout(end, hold);
  d.onclick = (e) => { e.stopPropagation(); end(); };
  addEventListener("keydown", key, true);
}
