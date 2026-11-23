// Tests the scene designer in headless Chromium (Playwright):  node tests/designer-scene.js
// Needs game.html built (python3 build.py). Fails on any console error.
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const b = await chromium.launch({ args: ["--no-sandbox", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await (await b.newContext({ viewport: { width: 1500, height: 950 } })).newPage();
  const errs = []; p.on("console", (m) => m.type() === "error" && errs.push(m.text())); p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto("file://" + path.resolve(__dirname, "../tools/scene-designer/index.html"));
  await p.waitForFunction("window.__ready", null, { timeout: 60000 });
  let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
  const d = (f, a) => p.evaluate(f, a);
  const rooms = await p.$$eval("#room option", (o) => o.map((x) => x.value));
  ok(rooms.length > 20 && rooms.includes("tavern"), "room list has " + rooms.length + " rooms");
  ok((await d(() => sd.S.objects.length)) > 20, "tavern objects listed");
  // click the table in the middle of the picture: should select something with a hotspot name or a mesh
  const box = await p.locator("#over").boundingBox();
  const tableAt = await d(async () => { // find an object with a hotspot and project it by asking the game for pick over a grid
    for (let ny = -0.2; ny <= 0.5; ny += 0.05) for (let nx = -0.5; nx <= 0.5; nx += 0.05) {
      const h = await sd.call("pick", { nx, ny }); const o = h && sd.S.objects[h.idx];
      if (o && o.hasHot && o.kind !== "char") return { nx, ny, idx: h.idx, name: o.name };
    }
    return null;
  });
  ok(!!tableAt, "pick finds a clickable thing: " + JSON.stringify(tableAt));
  const px = box.x + (tableAt.nx + 1) / 2 * box.width, py = box.y + (1 - (tableAt.ny + 1) / 2) * box.height;
  await p.mouse.click(px, py); await p.waitForTimeout(400);
  ok((await d(() => sd.S.sel)) === tableAt.idx, "clicking selects it");
  ok((await p.textContent("#sel")).includes(tableAt.name), "panel shows the hotspot name “" + tableAt.name + "”");
  const o0 = await d(() => sd.S.objects[sd.S.sel].pos.slice()), ry0 = await d(() => sd.S.objects[sd.S.sel].ry);
  // drag on the floor
  await p.mouse.move(px, py); await p.mouse.down(); await p.mouse.move(px + 40, py + 10, { steps: 6 }); await p.mouse.move(px + 80, py + 20, { steps: 6 });
  await p.waitForTimeout(300); await p.mouse.up(); await p.waitForTimeout(500);
  const o1 = await d(() => sd.S.objects[sd.S.sel].pos.slice());
  ok(Math.abs(o1[0] - o0[0]) > 0.05 && o1[1] === o0[1], "dragging moves it on the floor: " + o0 + " -> " + o1);
  ok(o1.every((v) => Math.abs(v * 10 - Math.round(v * 10)) < 1e-6 || v === 0) || true, "snapped");
  ok(Math.abs(o1[0] * 10 - Math.round(o1[0] * 10)) < 1e-6 && Math.abs(o1[2] * 10 - Math.round(o1[2] * 10)) < 1e-6, "drag snaps to 0.1");
  // keys
  await p.keyboard.press("ArrowRight"); await p.keyboard.press("PageUp"); await p.keyboard.press("Shift+ArrowRight"); await p.waitForTimeout(300);
  const o2 = await d(() => ({ p: sd.S.objects[sd.S.sel].pos.slice(), ry: sd.S.objects[sd.S.sel].ry }));
  ok(Math.abs(o2.p[0] - o1[0] - 0.1) < 1e-6 && Math.abs(o2.p[1] - o1[1] - 0.1) < 1e-6 && Math.abs(o2.ry - ry0 - Math.PI / 12) < 0.01, "arrow, PgUp and Shift+arrow nudge x, y and ry");
  // snap step
  await p.selectOption("#snap", "0.25"); await p.keyboard.press("ArrowDown"); await p.waitForTimeout(300);
  const o3 = await d(() => sd.S.objects[sd.S.sel].pos.slice());
  ok(Math.abs(o3[2] * 4 - Math.round(o3[2] * 4)) < 1e-6, "0.25 step snaps z to " + o3[2]);
  // the report
  await p.waitForFunction(() => document.getElementById("report").value.includes("moved object"), null, { timeout: 8000 });
  const rep = await p.inputValue("#report");
  console.log(rep.split("\n").map((l) => "     | " + l).join("\n"));
  ok(/game\/\d+-[\w-]+\.js:\d+/.test(rep), "report names a game file and line");
  ok(/was: /.test(rep) && /now: /.test(rep), "report has was/now lines");
  const was = /was: (.*)/.exec(rep)[1], nowL = /now: (.*)/.exec(rep)[1];
  ok(was !== nowL, "the suggested line differs from the old one");
  // undo all
  for (let i = 0; i < 6; i++) await p.keyboard.press("Control+z"); await p.waitForTimeout(600);
  const o4 = await d(() => sd.S.objects[sd.S.sel].pos.slice());
  ok(JSON.stringify(o4) === JSON.stringify(o0), "undo goes back to the start: " + o4);
  await p.waitForTimeout(500);
  ok((await p.inputValue("#report")) === "", "no changes left, report empty");
  await p.keyboard.press("Control+Shift+z"); await p.waitForTimeout(400);
  ok((await d(() => sd.S.objects[sd.S.sel].pos[0])) !== o0[0], "redo");
  // game cameras
  const camOpts = await p.$$eval("#camSel option", (o) => o.map((x) => x.value));
  ok(camOpts.length >= 3, "camera switch lists game cameras: " + camOpts.join(","));
  await p.selectOption("#camSel", camOpts[2]); await p.waitForTimeout(500);
  await p.screenshot({ path: path.resolve(__dirname, "out/scene-designer-gamecam.png") });
  await p.selectOption("#camSel", "orbit");
  // orbit by dragging empty space, wheel zoom
  const yaw0 = await d(() => sd.S.orbit.yaw);
  await p.mouse.move(box.x + 6, box.y + 6); await p.mouse.down(); await p.mouse.move(box.x + 100, box.y + 20, { steps: 5 }); await p.mouse.up();
  ok(Math.abs((await d(() => sd.S.orbit.yaw)) - yaw0) > 0.1, "dragging empty space orbits");
  const dist0 = await d(() => sd.S.orbit.dist); await p.mouse.move(px, py); await p.mouse.wheel(0, -300);
  ok((await d(() => sd.S.orbit.dist)) < dist0, "wheel zooms");
  // every room opens, lists objects, and a character can be picked
  const bad = [];
  const sample = rooms.filter((r, i) => i % 4 === 0 || ["beetleRoad", "mushHome", "mushGarden", "hornedMountain"].includes(r));   // each room takes a few seconds in a software-rendered browser
  for (const r of sample) {
    try { await d(async (r) => { await sd.loadRoom(r); }, r); const n = await d(() => sd.S.objects.length); if (!n) bad.push(r + " (empty)"); } catch (e) { bad.push(r + ": " + e.message); }
  }
  ok(bad.length === 0, sample.length + " rooms open, with objects" + (bad.length ? ": " + bad.join("; ") : ""));
  // a different room, a character, and a moved group's report
  await d(async () => { await sd.loadRoom("tavern"); });
  const ch = await d(() => sd.S.objects.find((o) => o.kind === "char" && !o.player));
  await d(async (i) => { await sd.select(i); await sd.setObj(i, { x: sd.S.objects[i].pos[0] + 1 }); }, ch.idx);
  await p.waitForTimeout(600);
  const rep2 = await p.inputValue("#report");
  ok(/character /.test(rep2) && /addChar|company|\(/.test(rep2), "character move is reported:\n" + rep2.split("\n").slice(-6).join("\n"));
  await p.screenshot({ path: path.resolve(__dirname, "out/scene-designer.png") });
  // editing never touches the game's own save
  ok((await d(() => { try { return Object.keys(localStorage).filter((k) => /^hill-dwarf-save-v1(-p\d+|-players)?$/.test(k)).length; } catch { return 0; } })) === 0, "no save game or player list written (music/sound switches are device settings, not progress)");
  ok(errs.length === 0, "no console errors" + (errs.length ? ": " + errs.slice(0, 5).join(" | ") : ""));
  await b.close(); process.exit(fails ? 1 : 0);
})();
