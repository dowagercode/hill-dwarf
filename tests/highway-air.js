// Renders 40 seconds of the Merchants' Highway's birds and wind (highwayAir in game/135-merchants-highway.js)
// without playing it, and reports how loud it is: all of it, the wind alone (under 1.5 kHz), the birds' band.
// The last line of the result is "WAV:" and the sound as a 16-bit mono WAV in base64, to listen to or measure.
// Run:  python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=highway" tests/out/air-$RANDOM "$(cat tests/highway-air.js)"
(async () => { try {
  const w = (ms) => new Promise((r) => setTimeout(r, ms));
  for (let i = 0; i < 300 && !window.__air; i++) await w(100);
  const SECS = 40, RATE = 44100;
  const render = async (band) => {
    const ac = new OfflineAudioContext(2, SECS * RATE, RATE), out = ac.createGain();
    if (band) { const fl = ac.createBiquadFilter(); fl.type = band[0]; fl.frequency.value = band[1]; out.connect(fl).connect(ac.destination); } else out.connect(ac.destination);
    window.__air.highwayAir(ac, out)(SECS);
    return ac.startRendering();
  };
  const db = (buf) => {
    let sum = 0, peak = 0; const n = buf.length;
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) { sum += d[i] * d[i]; peak = Math.max(peak, Math.abs(d[i])); } }
    return (10 * Math.log10(sum / (2 * n))).toFixed(1) + " dB RMS, peak " + (20 * Math.log10(peak)).toFixed(1);
  };
  const all = await render();
  const log = ["all:   " + db(all), "wind:  " + db(await render(["lowpass", 1500])), "birds: " + db(await render(["highpass", 2000]))];
  const pcm = new Int16Array(all.length), l = all.getChannelData(0), r = all.getChannelData(1);
  for (let i = 0; i < pcm.length; i++) pcm[i] = Math.max(-1, Math.min(1, (l[i] + r[i]) / 2)) * 32767;
  const head = new DataView(new ArrayBuffer(44)), str = (o, s) => [...s].forEach((ch, i) => head.setUint8(o + i, ch.charCodeAt(0)));
  str(0, "RIFF"); head.setUint32(4, 36 + pcm.byteLength, true); str(8, "WAVEfmt "); head.setUint32(16, 16, true); head.setUint16(20, 1, true); head.setUint16(22, 1, true);
  head.setUint32(24, RATE, true); head.setUint32(28, RATE * 2, true); head.setUint16(32, 2, true); head.setUint16(34, 16, true); str(36, "data"); head.setUint32(40, pcm.byteLength, true);
  const bytes = new Uint8Array(44 + pcm.byteLength); bytes.set(new Uint8Array(head.buffer)); bytes.set(new Uint8Array(pcm.buffer), 44);
  let bin = ""; for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
  log.push("RESULT: PASS", "WAV:" + btoa(bin));
  return log.join("\n");
} catch (e) { return "RESULT: FAIL threw: " + (e && e.stack || e); } })()
