// Tests the character designer page in headless Chromium (Playwright):  node tests/designer-char.js
// Fails on any console error, then checks import, export, paint, undo, resize, compare and the reference image.
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const b = await chromium.launch({ args: ["--no-sandbox"] });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 1000 } })).newPage();
  const errs = []; p.on("console", (m) => m.type() === "error" && errs.push(m.text())); p.on("pageerror", (e) => errs.push(String(e)));
  const url = "file://" + path.resolve(__dirname, "../tools/character-designer/index.html");
  await p.goto(url); await p.waitForFunction("window.__ready");
  let fails = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails++; };
  const d = (f) => p.evaluate(f);
  ok(await d(() => designer.SPRITES().length) > 50, "sprite list loaded");
  const exp0 = await p.inputValue("#exp");
  ok(exp0.startsWith("  const dwarfRows = [") && exp0.includes('pixelSprite("dwarf", dwarfRows, dwarfPal);'), "dwarf exports in source format");
  // export of the unedited dwarf equals the text in game/010-settings.js
  const src = require("fs").readFileSync(path.resolve(__dirname, "../game/010-settings.js"), "utf8");
  ok(src.includes(exp0.split("\n").slice(0, 17).join("\n")), "dwarf rows export identical to game/010-settings.js");
  // paint, undo, redo
  const box = await p.locator("#grid").boundingBox(); const z = await d(() => designer.A.zoom);
  const cell = (i, j) => [box.x + (i + .5) * z, box.y + (j + .5) * z];
  await p.mouse.click(...cell(0, 0));   // pencil with current key
  const key = await d(() => designer.A.key);
  ok(await d(() => designer.cur().rows[0][0]) === key, "pencil paints a pixel");
  await p.keyboard.press("Control+z"); ok(await d(() => designer.cur().rows[0][0]) === ".", "undo");
  await p.keyboard.press("Control+Shift+z"); ok(await d(() => designer.cur().rows[0][0]) === key, "redo");
  await p.click('[data-tool=eraser]'); await p.mouse.click(...cell(0, 0)); ok(await d(() => designer.cur().rows[0][0]) === ".", "eraser");
  await p.click('[data-tool=fill]'); await p.mouse.click(...cell(0, 0));
  ok(await d(() => designer.cur().rows[0].includes("."))=== true && await d(() => designer.cur().rows[3][0]) === key, "fill fills the open area");
  await p.keyboard.press("Control+z");
  await p.click('[data-tool=picker]'); await p.mouse.click(...cell(5, 3)); // a skin pixel row 3 'd'
  ok(await d(() => designer.A.key) !== key, "picker takes the colour under the cursor");
  // resize on every side, then undo
  const rows0 = await d(() => designer.cur().rows.join());
  const w0 = await d(() => designer.cur().rows[0].length), h0 = await d(() => designer.cur().rows.length);
  for (const id of ["rt+", "rb+", "cl+", "cr+"]) await p.click("#" + id.replace("+", "\\+"));
  ok(await d(() => designer.cur().rows.length) === h0 + 2 && await d(() => designer.cur().rows[0].length) === w0 + 2, "grid grows on all sides");
  for (const id of ["rt-", "rb-", "cl-", "cr-"]) await p.click("#" + id);
  ok(await d(() => designer.cur().rows.join()) === rows0, "grid shrinks back to the same pixels");
  // palette: add, recolour, rename (rows follow), reserved '.', remove
  const n0 = await d(() => Object.keys(designer.cur().pal).length);
  await p.click("#addKey");
  ok(await d(() => Object.keys(designer.cur().pal).length) === n0 + 1, "add colour");
  await p.locator(".pal input.k").last().fill("."); await p.locator(".pal input.k").last().dispatchEvent("change");
  ok(!(await d(() => "." in designer.cur().pal)), "'.' refused as a key");
  await p.locator(".pal input.k").last().fill("Q"); await p.locator(".pal input.k").last().dispatchEvent("change");
  ok(await d(() => "Q" in designer.cur().pal), "key renamed");
  await p.locator(".pal button", { hasText: "×" }).last().click(); ok(!(await d(() => "Q" in designer.cur().pal)), "colour removed");
  // import: paste the real knight source and export it back
  const knight = await d(() => designer.SPRITES().find((s) => s.id === "knight"));
  const IO = "tools/character-designer/sprite-io.js";
  const text = await p.evaluate((k) => SpriteIO.exportSource(k.name, k.rows, k.pal), knight);
  await p.fill("#imp", text); await p.click("#impNew");
  ok(await d(() => designer.cur().name) === "knight", "import as new tab");
  ok((await p.inputValue("#exp")) === text, "import then export is identical");
  await p.fill("#imp", "pixelSprite('x', foo(), {})"); await p.click("#impNew");
  ok((await p.textContent("#status")).includes("can't be read"), "bad paste gives a message");
  // compare: dwarf + knight + peddler (tall), shared baseline
  await p.selectOption("#cmpAddSel", "peddler"); await p.click("#cmpAdd");
  ok(await d(() => designer.A.chars.filter((c) => c.compare).length) === 3, "3 in compare");
  ok((await p.locator("#cmp").boundingBox()).width > 200, "compare canvas drawn");
  await p.screenshot({ path: path.resolve(__dirname, "out/char-designer.png") });
  // reference image
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFklEQVQI12P4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==", "base64");
  await p.setInputFiles("#refFile", { name: "r.png", mimeType: "image/png", buffer: png });
  await p.waitForFunction("designer.REF.img");
  const before = await d(() => designer.cur().rows.join());
  await p.fill("#refOp", "80"); await p.fill("#refX", "2"); await p.evaluate(() => { $("refSx").value = 150; $("refSx").dispatchEvent(new Event("input")); });
  ok(await d(() => designer.REF.sx === 1.5 && designer.REF.sy === 1.5), "lock aspect ties both scales");
  await p.uncheck("#refLock"); await p.evaluate(() => { $("refSy").value = 200; $("refSy").dispatchEvent(new Event("input")); });
  ok(await d(() => designer.REF.sx === 1.5 && designer.REF.sy === 2), "unlocked scales are separate");
  await p.uncheck("#refShow"); ok(await d(() => designer.REF.show === false), "hide toggle");
  await p.check("#refShow"); await p.mouse.click(...cell(1, 1));
  ok(await d(() => designer.REF.img.width) === 2, "painting leaves the image alone");
  ok(!(await p.inputValue("#exp")).includes("data:image"), "image is not exported");
  // reload keeps the work
  await p.waitForTimeout(500); await p.reload(); await p.waitForFunction("window.__ready");
  ok(await d(() => designer.A.chars.length) === 3, "work survives a reload");
  await p.waitForTimeout(300); ok(await d(() => !!designer.REF.img), "reference image restored after reload");
  ok(errs.length === 0, "no console errors" + (errs.length ? ": " + errs.join(" | ") : ""));
  await b.close(); process.exit(fails ? 1 : 0);
})();
