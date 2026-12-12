// designer.js: a remote control for tools/scene-designer/. It does nothing in the normal game.
//
// It switches on only when the page is inside another page (an iframe) and the address has "designer" in
// its #hash, for example game.html#shot=tavern&designer. Then:
//   - the picture fills the whole frame (the story page around it is hidden);
//   - nothing is saved (no save-game writes, so opening the designer never touches anyone's progress);
//   - the page answers messages from its parent: list the rooms, go to a room, list the objects in it, pick
//     one with a click, move or turn one, highlight one, and use another camera.
// The designer talks by postMessage, so it works from file:// too (where a page can't reach into an iframe).
let designCam = null;   // when set, frame() in runtime.js draws from this camera instead of the room's own
const DESIGN = window.parent !== window && /[#&]designer\b/.test(location.hash);
const DESIGN_CAL = DESIGN ? new Error("x").stack : "";   // @@calibrate@@ (a line whose number we know, to match stack lines to the code text)
if (DESIGN) {
  const st = document.createElement("style");
  st.textContent = "html,body{margin:0;padding:0;overflow:hidden;background:#000}body>*:not(#stage){display:none!important}" +
    "#stage{position:fixed!important;inset:0;width:100vw!important;height:100vh!important;margin:0!important;aspect-ratio:auto!important;z-index:99999}" +
    "#stage>*:not(#c){display:none!important}";
  document.head.appendChild(st);
  document.body.appendChild(stage);   // out from the page around it
  save = () => {};                     // never write the save game from the designer
  savePlayers = () => {};
  // Remember where in the code each object was made, so the designer can say which line to edit.
  const stamp = (o) => { o.userData.sdStack = new Error("x").stack; return o; };
  const plainPut = put, plainGroup = group, plainAddChar = addChar;
  put = (L, geo, m, x, y, z, ry, hot, parent) => { const o = plainPut(L, geo, m, x, y, z, ry, hot, parent); return parent ? o : stamp(o); };
  group = (...a) => stamp(plainGroup(...a));
  addChar = (...a) => { const c = plainAddChar(...a); stamp(c.root); return c; };
}
function designerInit() {
  if (!DESIGN) return;
  const rc = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), tmp = new THREE.Vector3(), nd = new THREE.Vector2();
  let helper = null, helperScene = null, helped = null;
  // The things you can pick: whatever hangs straight off the room's scene (shapes, groups, characters).
  const objs = () => L.scene.children.filter((o) => !o.userData.designer);
  const charOf = (o) => L.chars.find((c) => c.root === o);
  const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const r3 = (v) => Math.round(v * 1e5) / 1e5;
  const info = (o, i) => {
    const c = charOf(o), box = new THREE.Box3().setFromObject(o), sz = box.getSize(new THREE.Vector3());
    const hot = o.userData.hot || (c && c.body.userData.hot) || null;
    return { idx: i, kind: c ? "char" : o.isGroup ? "group" : o.isMesh ? "mesh" : o.type, name: hot ? hot.name || "" : "", hasHot: !!hot,
      go: hot && hot.go || "", charKey: c ? c.key : "", player: !!c && c === L.player, visible: shown(o),
      geo: o.geometry ? o.geometry.type.replace("Geometry", "") : "", kids: o.children.length,
      pos: c ? [r3(c.pos.x), 0, r3(c.pos.y)] : [r3(o.position.x), r3(o.position.y), r3(o.position.z)], ry: c ? 0 : r3(o.rotation.y),
      size: [r3(sz.x), r3(sz.y), r3(sz.z)], src: frames(o.userData.sdStack) };
  };
  // ---- where was it made? Stack lines say "line:column of game.html"; the code text in this very page, with the
  // "// ==== game/xx.js ====" lines build.py puts in, turns that into a file and a line of that file.
  const script = [...document.scripts].find((s) => s.type === "module" && s.textContent.includes("@@cali" + "brate@@"));
  const codeLines = script ? script.textContent.split("\n") : [];
  const lineCol = (frame) => { const m = /(\d+):(\d+)\)?\s*$/.exec(frame); return m ? [+m[1], +m[2]] : null; };
  const calRel = codeLines.findIndex((l) => l.includes("@@cali" + "brate@@")) + 1, calDoc = lineCol((DESIGN_CAL.split("\n").find((l) => lineCol(l) && !/^Error/.test(l)) || "")), shift = calDoc && calRel ? calDoc[0] - calRel : null;
  const marks = []; codeLines.forEach((l, i) => { const m = /^\/\/ ==== (\S+) ====$/.exec(l); if (m) marks.push({ file: m[1], at: i }); });
  const fileLine = (rel) => { let k = marks.length - 1; while (k >= 0 && marks[k].at >= rel - 1) k--; return k < 0 ? null : { file: marks[k].file, line: rel - 1 - marks[k].at }; };
  const frames = (stack) => {
    if (!stack || shift == null || !marks.length) return [];
    return stack.split("\n").map((l) => { const lc = lineCol(l); const fl = lc && fileLine(lc[0] - shift); return fl && { ...fl, col: lc[1] }; })
      .filter((f) => f && f.file.startsWith("game/")).slice(0, 8);
  };
  const aim = (nx, ny) => { nd.set(nx, ny); rc.setFromCamera(nd, designCam || curCam); };
  const unhelp = () => { if (helper) { helperScene.remove(helper); helper.geometry.dispose(); helper = null; } helped = null; };
  const wait = async (f, ms = 60000) => { const t0 = performance.now(); while (!f() && performance.now() - t0 < ms) await new Promise((r) => setTimeout(r, 40)); return f(); };

  const ops = {
    hello: () => ({ rooms: Object.keys(LV), points: DEBUG_POINTS.map((p) => p.name), room: L ? L.id : null }),
    state: () => ({ room: L ? L.id : null, busy }),
    // Go to a room. point = the index of a story checkpoint (sets the story flags that room needs to look as it does then).
    async enter({ room, point }) {
      if (!LV[room]) throw new Error("No room called " + room);
      unhelp();
      const p = point == null ? null : DEBUG_POINTS[point];
      debugJump(room, p && p.flags, p && p.items);
      await new Promise((r) => setTimeout(r, 120));
      if (!(await wait(() => !busy && L && L.id === room))) throw new Error("The room did not open (see the game's console)");
      return { room: L.id, name: L.name };
    },
    scene: () => ({ room: L.id, name: L.name, walk: L.walk, objects: objs().map(info) }),
    // The text of lines from..to (1-based) of one game file, as built into this page.
    code({ file, from, to }) {
      const k = marks.findIndex((m) => m.file === file); if (k < 0) throw new Error("No code for " + file);
      const a = marks[k].at + Math.max(1, from), b = Math.min(k + 1 < marks.length ? marks[k + 1].at : codeLines.length, marks[k].at + to + 1);
      return { start: Math.max(1, from), text: codeLines.slice(a, b).join("\n") };
    },
    cams: () => ({ cams: L.cams.map((c, i) => { const d = c.c.getWorldDirection(new THREE.Vector3()); return { i, pos: c.c.position.toArray().map(r3), dir: d.toArray().map(r3), fov: c.c.fov, follows: !!c.follow }; }) }),
    // mode "orbit": pos, target, fov from the designer. mode "game": index of a room camera, or -1 for the game's own choice.
    cam({ mode, pos, target, fov, index }) {
      if (mode === "orbit") {
        const c = new THREE.PerspectiveCamera(fov || 50, 4 / 3, 0.1, 400);
        c.position.set(...pos); c.lookAt(...target); c.updateMatrixWorld(true); designCam = c;
      } else if (index >= 0 && L.cams[index]) {
        const cc = L.cams[index]; if (cc.follow) cc.follow(cc.c, L.player.pos); cc.c.updateMatrixWorld(true); designCam = cc.c;
      } else designCam = null;
      return true;
    },
    // Which object is under the cursor? (nx, ny: -1 to 1 across the picture.) Returns its index and where the ray meets the floor level of the object.
    pick({ nx, ny }) {
      aim(nx, ny);
      let best = null;
      objs().forEach((o, i) => {
        if (!shown(o)) return;
        for (const h of rc.intersectObject(o, true)) {
          if (!h.object.isMesh || !shown(h.object)) continue;
          if (!best || h.distance < best.d) best = { d: h.distance, i, p: h.point.toArray().map(r3) };
          break;
        }
      });
      return best && { idx: best.i, point: best.p };
    },
    // Where does the ray through (nx, ny) cross the flat plane at height y?
    ground({ nx, ny, y }) {
      aim(nx, ny); plane.constant = -(y || 0);
      return rc.ray.intersectPlane(plane, tmp) ? tmp.toArray().map(r3) : null;
    },
    set({ idx, x, y, z, ry }) {
      const o = objs()[idx]; if (!o) throw new Error("No object " + idx);
      const c = charOf(o);
      if (c) { c.pos.set(x, z); c.target = null; c.route = null; o.position.x = x; o.position.z = z; }
      else { o.position.set(x, y, z); o.rotation.y = ry; }
      o.updateMatrixWorld(true); if (helper) helper.update();
      return info(o, idx);
    },
    select({ idx }) {
      unhelp();
      const o = idx == null ? null : objs()[idx]; if (!o) return null;
      helper = new THREE.BoxHelper(o, 0xffe000); helper.userData.designer = true;
      helper.material.depthTest = false; helper.renderOrder = 999; helper.frustumCulled = false;
      helperScene = L.scene; helped = o; L.scene.add(helper);
      return info(o, idx);
    },
  };
  (function keepBox() { requestAnimationFrame(keepBox); if (helper && helped && helperScene === L.scene) helper.update(); })();
  window.addEventListener("message", async (e) => {
    const m = e.data;
    if (e.source !== window.parent || !m || m.sd !== 1 || !ops[m.op]) return;
    let result, error;
    try { result = await ops[m.op](m); } catch (err) { error = String(err && err.message || err); }
    window.parent.postMessage({ sd: 1, id: m.id, result, error }, "*");
  });
  window.parent.postMessage({ sd: 1, ready: true }, "*");
}
