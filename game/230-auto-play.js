// 230-auto-play.js: Auto play, in the debug panel (Shift+D, or #debug in the address).
// The game plays itself from wherever the dwarf is, on to the end of the story: it reads the talk,
// picks the choices, walks over and clicks things, uses items, goes through the doors, and gets
// through the action parts. Slow is for watching (with voices on it waits for each line), Medium is
// brisk, Fast skips the cards and runs.
//
// Each room's solution is a small script near the bottom of this file:
//   AUTO.room("tavern", async (bot) => { if (!bot.has("map")) await bot.click("Map above the hearth"); ... }, { pick: ["I'll clean it"] });
// A script is run again and again while the dwarf is in that room, so every step checks the story
// (flags, items) first and skips what's done. That way auto play can start in the middle of a puzzle.
// It stops by itself at the credits, if a room has no script, or if nothing changes for a while.
// Any click or key in the game stops it too, and so does the indicator at the top of the picture.

const AUTO = {
  rooms: {},     // room id -> async (bot) => {}
  picks: {},     // room id -> choice texts to prefer there (a part of the button's text)
  room(id, fn, o = {}) { this.rooms[id] = fn; if (o.pick) this.picks[id] = o.pick; },
};
// Choices to prefer anywhere, after the room's own; otherwise the first choice is picked.
const AUTO_PICKS = ["Come with us"];
const AUTO_SPEEDS = {
  //       pause between steps, time per letter of talk, least time a line stays, wait for the voice
  slow:   { step: 900, perChar: 55, line: 1800, voice: true, choice: 1400, card: 0, walk: 1 },
  medium: { step: 350, perChar: 22, line: 700, voice: false, choice: 500, card: 1500, walk: 1 },
  fast:   { step: 60, perChar: 0, line: 0, voice: false, choice: 0, card: 1, walk: 4 },
};

{
  const A = { on: false, speed: "medium", run: 0, msg: "", pick: null, room: "", why: "", saved: null, done: new Set(), lineAt: 0, lineText: "", chAt: 0, cardAt: 0, jnyAt: 0, peekAt: 0 };
  const SP = () => AUTO_SPEEDS[A.speed];
  class Stop extends Error {}
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const alive = (run) => { if (!A.on || A.run !== run) throw new Stop("off"); };
  const shown = (h) => !h.show || h.show();
  const roomName = (id) => (built[id] && built[id].name) || ROOM_NAMES[id] || id;

  // ---------- the indicator ----------
  const st = document.createElement("style");
  st.textContent = `#autoTag { position: absolute; left: 50%; top: calc(var(--u) * 3); transform: translateX(-50%); z-index: 34;
      font: max(7px, calc(var(--u) * 4.5))/1.3 var(--pxf); color: #fce890; background: rgba(12, 8, 18, .86); white-space: nowrap;
      border: calc(var(--u) * .5) solid #9a6a1c; padding: calc(var(--u) * 1.5) calc(var(--u) * 3); cursor: pointer;
      box-shadow: calc(var(--u)) calc(var(--u)) 0 rgba(0, 0, 0, .6); text-shadow: calc(var(--u) * .5) calc(var(--u) * .5) 0 #000; }
    #autoTag.off { color: #f0b0a0; border-color: #a02818; white-space: normal; max-width: 86%; text-align: center; }
    #autoTag .dot { display: inline-block; width: calc(var(--u) * 2.5); height: calc(var(--u) * 2.5); background: #e04030;
      margin-right: calc(var(--u) * 2); vertical-align: middle; animation: autoBlink 1s steps(2) infinite; }
    @keyframes autoBlink { 50% { opacity: 0; } }
    #dbgAuto button[aria-pressed="true"] { background: #fce890; color: #2a1808; }`;
  document.head.appendChild(st);
  const tag = document.createElement("div"); tag.id = "autoTag"; tag.hidden = true;
  tag.setAttribute("role", "status");
  $("stage").appendChild(tag);
  let tagTimer = null;
  const showTag = () => {
    clearTimeout(tagTimer);
    if (A.on) {
      tag.className = ""; tag.hidden = false;
      tag.innerHTML = `<span class="dot"></span>`;
      tag.append("AUTO PLAY · " + A.speed + " · click to stop");
    } else if (A.msg) {
      tag.className = "off"; tag.hidden = false; tag.textContent = A.msg;
      tagTimer = setTimeout(() => { tag.hidden = true; }, 9000);
    } else tag.hidden = true;
  };
  tag.addEventListener("click", (e) => { e.stopPropagation(); if (A.on) stopAuto("Auto play stopped."); else tag.hidden = true; });

  // ---------- the debug panel row ----------
  const row = document.createElement("div");
  row.id = "dbgAuto";
  row.innerHTML = `<div class="dbgHead"><b>Auto play</b></div>
    <div class="dbgRow"><button data-sp="">Off</button><button data-sp="slow">Slow</button><button data-sp="medium">Medium</button><button data-sp="fast">Fast</button>
    <span class="dbgNote" id="dbgAutoNote"></span></div>
    <div class="dbgNote">Plays on from here to the end. Any click or key in the game stops it.</div>`;
  $("debug").querySelector(".dbgHead").after(row);
  const syncRow = () => {
    row.querySelectorAll("[data-sp]").forEach((b) => b.setAttribute("aria-pressed", A.on ? b.dataset.sp === A.speed : b.dataset.sp === ""));
    row.querySelector("#dbgAutoNote").textContent = A.on ? "running" : A.msg;
  };
  row.querySelectorAll("[data-sp]").forEach((b) => (b.onclick = (e) => {
    e.stopPropagation();
    if (b.dataset.sp) startAuto(b.dataset.sp); else stopAuto(A.on ? "Auto play stopped." : "");
  }));

  // ---------- on and off ----------
  function setSpeed(sp) {
    A.speed = sp;
    // Fast borrows the debug skips (put back as they were when auto play stops; never saved).
    if (!A.saved) A.saved = { skipCards: DBG.skipCards, fastWalk: DBG.fastWalk };
    DBG.skipCards = sp === "fast" ? true : A.saved.skipCards;
    DBG.fastWalk = sp === "fast" ? true : A.saved.fastWalk;
  }
  function startAuto(sp) {
    if (!AUTO_SPEEDS[sp]) return;
    setSpeed(sp); A.msg = "";
    if (!A.on) { A.on = true; A.run++; A.done = new Set(); loop(A.run); }
    showTag(); syncRow();
  }
  function stopAuto(msg) {
    const was = A.on;
    A.on = false; A.run++; A.msg = msg || ""; A.pick = null;
    if (A.saved) { DBG.skipCards = A.saved.skipCards; DBG.fastWalk = A.saved.fastWalk; A.saved = null; }
    heldBot.forEach((k) => window.dispatchEvent(new KeyboardEvent("keyup", { key: k }))); heldBot.clear();
    if (was || msg) showTag();
    syncRow();
  }
  // A real click or key in the game (not in the debug panel) hands the game back to the player.
  const userStop = (e) => {
    if (!A.on || !e.isTrusted) return;
    if (e.target && e.target.closest && (e.target.closest("#debug") || e.target.closest("#autoTag"))) return;
    if (e.type === "keydown" && (["Shift", "Control", "Alt", "Meta"].includes(e.key) || (e.shiftKey && /^d$/i.test(e.key)))) return;
    stopAuto("Auto play stopped: you took over.");
  };
  window.addEventListener("pointerdown", userStop, true);
  window.addEventListener("keydown", userStop, true);

  // ---------- the talk, cards and close-ups, while auto play is on ----------
  const pickChoice = () => {
    const bs = choiceBtns(); if (!bs.length) return false;
    const prefs = [...(A.pick || []), ...(AUTO.picks[L && L.id] || []), ...AUTO_PICKS].map((p) => p.toLowerCase());
    let b = null;
    for (const p of prefs) { b = bs.find((x) => x.textContent.toLowerCase().includes(p)); if (b) break; }
    (b || bs[0]).click();
    return true;
  };
  setInterval(() => {
    if (!A.on) return;
    const sp = SP(), now = performance.now();
    if (peekOpen) {   // a close-up picture: look at it a moment, then close it
      if (!A.peekAt) A.peekAt = now;
      if (now - A.peekAt > (sp.line + 400)) { peekOpen = false; $("peek").hidden = true; A.peekAt = 0; }
      return;
    }
    A.peekAt = 0;
    if (!$("card").hidden) {   // a title card: Slow lets it time out, the others click it away
      if (!A.cardAt) A.cardAt = now;
      if (sp.card && now - A.cardAt > sp.card) $("card").click();
    } else A.cardAt = 0;
    if (window.viewMap && window.viewMap.playing) {   // the map journey before a card
      if (!A.jnyAt) A.jnyAt = now;
      if (A.speed !== "slow" && now - A.jnyAt > (A.speed === "fast" ? 0 : 2500)) window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    } else A.jnyAt = 0;
    if (!talking()) { A.lineText = ""; A.chAt = 0; return; }
    if (choosing) {
      if (!A.chAt) A.chAt = now;
      if (now - A.chAt >= sp.choice) { A.chAt = 0; pickChoice(); }
      return;
    }
    if (A.speed === "fast") { for (let i = 0; i < 4 && talking() && !choosing; i++) advance(); return; }
    const txt = boxName.textContent + "|" + fullText;
    if (txt !== A.lineText) { A.lineText = txt; A.lineAt = now; }
    if (typing) return;   // let the letters finish
    if (now - A.lineAt < sp.line + fullText.length * sp.perChar) return;
    if (sp.voice && speaking) return;   // Slow: let the voice finish
    A.lineText = ""; advance();
  }, 50);

  // ---------- the bot: what a room script can do ----------
  const heldBot = new Set();
  const makeBot = (run) => {
    const bot = {
      get f() { return S.flags; },
      get L() { return L; },
      get speed() { return A.speed; },
      has: (id) => S.items.includes(id),
      // Wait ms (shorter at the faster speeds when scaled).
      wait: async (ms) => { const end = Date.now() + ms; while (Date.now() < end) { alive(run); await sleep(Math.min(100, end - Date.now())); } },
      // Wait until cond() is true; ms = how long before giving up (that stops auto play, saying what it was waiting for).
      until: async (cond, ms = 60000, what = "waiting") => {
        const end = Date.now() + ms;
        for (;;) { alive(run); if (cond()) return true; if (Date.now() > end) throw new Error(what); await sleep(80); }
      },
      // Nobody talking, no card, no fade, no journey.
      idle: async (ms = 120000) => {
        let calm = 0;
        await bot.until(() => {
          const quiet = !busy && !talking() && $("card").hidden && !peekOpen && !(window.viewMap && window.viewMap.playing);
          calm = quiet ? calm + 1 : 0;
          return calm >= 3;
        }, ms, "the scene to finish");
      },
      step: async () => { await bot.idle(); await bot.wait(SP().step); },
      pause: () => bot.wait(SP().step),
      // A clickable thing by name (or a test on its hot), shown right now.
      find: (name) => {
        const test = typeof name === "function" ? name : (h) => h.name === name;
        const all = L.hots.filter((o) => test(o.userData.hot) && shown(o.userData.hot));
        return all.find((o) => isExit(o.userData.hot) && o.userData.hot.go) || all[0] || null;
      },
      sees: (name) => !!bot.find(name),
      // Walk over and click it (with an item: use the item on it). o.pick = choices to prefer while its talk lasts.
      click: async (name, o = {}) => {
        await bot.step();
        const item = o.item || null, label = typeof name === "string" ? name : "the way on";
        if (item && !S.items.includes(item)) throw new Error("no " + item + " to use");
        if (item) { S.sel = item; renderHud(); await bot.wait(Math.min(600, SP().step)); }   // picked in the drawer first (some things only show then)
        let obj = bot.find(name);
        if (!obj && o.wait !== false) { await bot.until(() => (obj = bot.find(name)), o.waitMs || 20000, "\"" + label + "\" to show"); }
        if (!obj) throw new Error("no \"" + label + "\" here");
        const h = obj.userData.hot, id = L.id;
        A.pick = o.pick ? [].concat(o.pick) : null;
        S.sel = item; useHot(obj);
        const P = L.player, slow = 18000 / SP().walk;
        const t0 = Date.now();
        while (P.target && L.id === id && !talking() && Date.now() - t0 < slow) { alive(run); await sleep(80); }
        if (P.target && L.id === id && !talking()) {   // couldn't get there: step up to it and do it
          P.target = null; P.onArrive = null; if (h.stand) P.pos.set(...h.stand);
          if (item && h.use && h.use[item]) say(h.use[item]()); else act(h);
        }
        if (o.idle !== false) await bot.idle();
        A.pick = null;
      },
      use: (item, name, o = {}) => bot.click(name, { ...o, item }),
      combine: async (a, b) => { await bot.step(); combine(a, b); renderHud(); await bot.idle(); },
      // Go through the way out to room `to` and wait to be there.
      exit: async (to, o = {}) => {
        if (L.id === to) return;
        const test = o.hot || (o.name ? (h) => h.go === to || h.name === o.name : (h) => h.go === to);
        const from = L.id;
        await bot.click(test, { ...o, waitMs: o.waitMs || 30000 });
        await bot.until(() => L.id !== from && !busy, 40000, "the way to " + roomName(to));
        await bot.idle();
      },
      // Keys, for the rooms that are played with them. press = down and up; hold = down for ms.
      key: (k, type = "keydown") => window.dispatchEvent(new KeyboardEvent(type, { key: k, bubbles: true, cancelable: true })),
      press: async (k) => { bot.key(k); bot.key(k, "keyup"); await sleep(30); },
      down: (k) => { heldBot.add(k); bot.key(k); },
      up: (k) => { heldBot.delete(k); bot.key(k, "keyup"); },
      hold: async (k, ms) => { bot.down(k); try { await bot.wait(ms); } finally { bot.up(k); } },
      // Walk the dwarf to a spot on the floor.
      walk: async (x, z, ms = 15000) => {
        walkTo(new THREE.Vector2(x, z));
        const t0 = Date.now(); while (L.player.target && Date.now() - t0 < ms) { alive(run); await sleep(80); }
      },
      // Lines played straight from a hot (for things that aren't clicked, like a choice under a sub-menu).
      say: async (lines) => { say(lines); await bot.idle(); },
      pick: (...p) => { A.pick = p; },
      held: heldBot,
      // True the first time it's asked for each key (while auto play stays on): for steps that change no flag.
      once: (k) => !A.done.has(k) && !!A.done.add(k),
    };
    return bot;
  };

  // ---------- the loop ----------
  const sig = () => L.id + "|" + S.items.join(",") + "|" + JSON.stringify(S.flags);
  async function loop(run) {
    const bot = makeBot(run);
    let same = 0;
    try {
      await bot.until(() => L && $("title").hidden, 600000, "the game to start");
      for (;;) {
        alive(run);
        await bot.idle(180000);
        if (!$("credits").hidden || AUTO.ended()) { stopAuto("Auto play: the end."); return; }
        const id = L.id, fn = AUTO.rooms[id];
        if (!fn) { stopAuto("Auto play stopped: no route for " + roomName(id) + "."); return; }
        const s0 = sig();
        A.room = id;
        await fn(bot);
        await bot.idle(180000);
        if (L.id === id && sig() === s0) {
          if (++same >= 4) { stopAuto("Auto play stopped: stuck in " + roomName(id) + "."); return; }
          await bot.wait(600);
        } else same = 0;
      }
    } catch (e) {
      if (e instanceof Stop) return;
      console.warn("auto play:", e);
      stopAuto("Auto play stopped in " + roomName(L ? L.id : "") + ": " + (e && e.message || e) + ".");
    }
  }
  // The story is over once the dwarf has woken at home (in his armchair, or in the garden if Nevira came along).
  AUTO.ended = () => !!(S.flags.homeOwned && S.flags.tripped && !S.flags.dozing && L && /^mush(Home|Garden)$/.test(L.id));
  AUTO.start = startAuto; AUTO.stop = stopAuto; AUTO.state = A;
  if (location.hash.startsWith("#shot")) window.__auto = { start: startAuto, stop: stopAuto, get on() { return A.on; }, get msg() { return A.msg; }, get room() { return A.room; }, AUTO };
}

// ================= the rooms, in story order =================

// Prologue: the stormy wood plays by itself; then in at the tavern door.
AUTO.room("stormWood", async (bot) => {
  await bot.until(() => bot.f.woodDone, 120000, "the storm scene");
  await bot.exit("tavern", { name: "Tavern door" });
});

// I. The Mossy Tavern: the knife on the whetstone, the moss off the map, the map to Wendeline.
AUTO.room("tavern", async (bot) => {
  const f = bot.f;
  if (!f.ch1done) {
    if (!f.metHeroes) await bot.click("Sir Wendeline", { pick: "I'll clean it" });
    if (!f.mapClean && !bot.has("map")) {
      if (!bot.has("sharpKnife")) {
        if (!bot.has("whetstone") && !f.got_whetstone) await bot.click("Whetstone");
        if (!bot.has("oldKnife") && !f.got_oldKnife) await bot.click("Dagger stuck in the table");
        await bot.combine("whetstone", "oldKnife");
      }
      await bot.use("sharpKnife", "Map above the hearth");
    }
    if (!bot.has("map")) await bot.click("Map above the hearth");
    await bot.use("map", "Sir Wendeline");
  }
  await bot.exit("glassHall");
});

// II. The Glass Road: the mallet from the cairn, the map to the arch, then ring mountain, anvil, star.
AUTO.room("glassHall", async (bot) => {
  const f = bot.f;
  if (!f.glassSolved) {
    if (!bot.has("mallet")) await bot.click("Waymark cairn");
    if (!bot.has("map") && !f.runesRead) await bot.click("Sir Wendeline", { pick: ["Can I see the map", "The map, please"] });
    if (!f.runesRead) await bot.use("map", "Glass archway");
    for (const k of ["a mountain", "an anvil", "a star"]) await bot.click("Column with " + k + " rune");
    await bot.until(() => f.glassSolved, 8000, "the arch to open");
  }
  if (!f.got_glassLight) await bot.use("mallet", "Cracked column");   // the light, for later
  await bot.exit("poppyHill");
});

// III. The Poppy Hill: Orrin's scarf, wet in the brook (it goes on his nose), the mallet on Wendeline's helmet.
AUTO.room("poppyHill", async (bot) => {
  const f = bot.f;
  if (!f.got_wetScarf) {
    if (!bot.has("scarf")) await bot.click("Orrin");
    await bot.use("scarf", "Brook");
  }
  if (!f.scarfOn && bot.has("wetScarf")) await bot.use("wetScarf", "The dwarf");
  if (!f.wendelineAwake) await bot.use("mallet", "Sir Wendeline");
  await bot.exit("caveMouth");
});

// IV. The cave mouth, then the ice cave: Wendeline clears the slit, and each mirror turns to its fourth step.
AUTO.room("caveMouth", async (bot) => { await bot.exit("iceCave", { name: "Into the cave" }); });
AUTO.room("iceCave", async (bot) => {
  const f = bot.f;
  if (!f.iceDoorOpen) {
    if (!f.lightIn) await bot.click("Sir Wendeline", { pick: "Can you reach" });
    for (let i = 0; i < 3; i++) {
      const name = ["First", "Second", "Third"][i] + " ice mirror";
      for (let n = 0; n < 4 && f.mirrorSteps[i] !== 3; n++) await bot.click(name);
    }
    await bot.until(() => f.iceDoorOpen, 15000, "the ice door to melt");
  }
  await bot.exit("hutWood");
});

// V. The crooked wood: knock. The lab: the rhyme, then seed, spider legs, rooster's crow, glow-worms.
AUTO.room("hutWood", async (bot) => { await bot.exit("potionShop", { name: "The potion master's door" }); });
AUTO.room("potionShop", async (bot) => {
  const f = bot.f;
  if (!f.potionDone) {
    if (!f.cabinetOpen) await bot.click("Master Thistlebone");
    await bot.click("The Potion Master's Cabinet", { idle: false });
    await bot.until(() => document.querySelector("#cabinet:not([hidden])"), 10000, "the cabinet to open");
    for (const id of RECIPE) {
      await bot.pause();
      document.querySelector(`#cabinet .cabBtn[data-id="${id}"]`).click();
    }
    await bot.idle();
  }
  await bot.exit("turnipField");
});

// VI. The turnip field. Wait behind the fence for the hunt, then dash scarecrow, barrow, gate while
// that furrow's turnip is far down its row. If the song goes quiet (the freeze), just walk on.
AUTO.room("turnipField", async (bot) => {
  const f = bot.f, L = bot.L;
  if (!f.turnipsPassed) {
    if (L.phase === "calm" || !L.phase) {
      if (bot.speed === "fast") L.seek = 60;   // Fast: skip the calm part of the song (as the debug panel's song seek does)
      await bot.until(() => L.phase && L.phase !== "calm", 150000, "the turnips to turn");
      await bot.idle();
    }
    const turnips = L.chars.filter((c) => c.body.userData.hot && c.body.userData.hot.name === "Turnip");
    const clear = (lane) => turnips.filter((c) => Math.abs(c.pos.x - lane) < 0.7).every((c) => {
      const z = c.pos.y, tz = c.target ? c.target.y : z;
      return z < -0.4 && tz <= z + 0.01;   // well down its row, and not coming back up yet
    });
    const p = L.player.pos;
    const leg = [[-1.4, 1.3, -2.9], [1.6, 1.3, 0.1], [4.5, 1.25, 3.1]].find(([x]) => p.x < x - 0.3);
    if (!leg) return;
    if (L.phase === "freeze") { await bot.walk(4.5, 1.25, 20000); await bot.idle(); return; }
    await bot.until(() => L.phase === "freeze" || bot.speed === "fast" || clear(leg[2]), 70000, "a gap in the turnips");
    await bot.walk(leg[0], leg[1]);
    await bot.idle();
    return;
  }
  await bot.exit("beetleRoad");
});

// VII. The old road: help Wendeline right the stuck soldier, wear its shell, knock twice with the mallet.
AUTO.room("beetleRoad", async (bot) => {
  const f = bot.f;
  if (!f.beetlesPassed) {
    if (!f.beetleRighted) {
      if (!f.triedFlip) await bot.click("Soldier on its back");
      await bot.click("Sir Wendeline");
    }
    if (!f.huskOn && !bot.has("husk")) await bot.click("Empty shell");
    if (!f.huskOn) await bot.use("husk", "The dwarf");
    await bot.use("mallet", "The old road");
    await bot.until(() => f.beetlesPassed, 15000, "the column to halt");
  }
  if (f.huskOn) await bot.click("The dwarf");   // the shell off, into the drawer
  await bot.exit("castleWalls");
});

// VIII. Under the walls: a damp sheet over the latch, then the mallet. The passage: let the others in,
// up the back stair. The storeroom: the music lets the company in; Wendeline fetches the sheet; eyes shut.
AUTO.room("castleWalls", async (bot) => {
  const f = bot.f;
  if (!f.hatchOpen) {
    if (!f.hatchMuffled) {
      if (!bot.has("sheet")) await bot.click("Washing line");
      await bot.use("sheet", "Coal hatch");
    }
    await bot.use("mallet", "Coal hatch");
  }
  await bot.exit("castleStair");
});
AUTO.room("castleStair", async (bot) => {
  const f = bot.f;
  if (!f.companyIn) await bot.click("Barred side door");
  if (!f.princessDoor) await bot.click("Door to the back stair", { pick: "Open it" });
  await bot.exit("princessRoom");
});
AUTO.room("princessRoom", async (bot) => {
  const f = bot.f;
  if (!f.rescued) {
    await bot.until(() => bot.L.portalPhase() === "play", 120000, "the company to burst in");
    if (!bot.has("dustSheet")) {
      if (!f.triedSheet) await bot.click("Dust sheet on the wardrobe");
      await bot.click("Sir Wendeline");
    }
    await bot.use("dustSheet", "Cursed mirror", { pick: "Shut your eyes" });
    return;
  }
  await bot.exit("rainCamp");
});

// IX. The castle walls in the rain. From dark patch to dark patch (crates, tarp, alcove, tower doorway),
// setting off only when the way there looks out of every torch's wedge for as long as the walk takes.
// Caught? Marched back to the start, and try again. At the door Nevira unlocks it; then the rope.
AUTO.room("rainCamp", async (bot) => {
  const f = bot.f, L = bot.L, C = L.ch9;
  if (f.crossed) { await bot.exit("belltower"); return; }
  if (C.basketOn) await bot.click("Dwarf", { pick: "Take the basket off" });
  const P = C.player, HIDE = C.HIDE;
  const wrapA = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  // Would orc o see the point (x, z) in t seconds? Patrols walk on along their beat; the big one keeps his pose.
  const sees = (o, x, z, t) => {
    let ox = o.x, ang = o.ang;
    if (o.kind === "patrol" && !(o.wait > t)) {
      const run = Math.max(0, t - Math.max(0, o.wait));
      ox = Math.max(o.x0, Math.min(o.x1, o.x + o.dir * o.speed * run));
      ang = o.wait > 0 ? ang : o.dir > 0 ? 0 : Math.PI;
    }
    const dx = x - ox, dz = z - o.z0, dd = Math.hypot(dx, dz);
    if (dd < 0.9) return true;
    return dd < o.Rnow * 1.12 + 0.35 && Math.abs(wrapA(Math.atan2(dz, dx) - ang)) < 1.0;
  };
  const speed = () => Math.max(1, P.speed || 2.4);
  // Is the straight way from here to (x, z) clear for the whole walk (and a little after, for Nevira behind)?
  const clear = (x, z) => {
    const ax = P.pos.x, az = P.pos.y, len = Math.hypot(x - ax, z - az), n = Math.max(2, Math.ceil(len / 0.3));
    for (let i = 0; i <= n; i++) {
      const k = i / n, px = ax + (x - ax) * k, pz = az + (z - az) * k, t = (len * k) / speed();
      if (C.inHide(px, pz) && i > 0 && i < n) continue;
      if (C.orcs.some((o) => sees(o, px, pz, t) || sees(o, px, pz, t + 0.5))) return false;
    }
    return true;
  };
  const go = async (x, z) => {
    if (Math.hypot(P.pos.x - x, P.pos.y - z) < 0.3) return;
    await bot.until(() => !C.lockedUp && C.orcs.every((o) => o.grace <= 0) && clear(x, z), 90000, "a gap in the torchlight");
    const c0 = f.catches || 0;
    await bot.walk(x, z, 20000);
    await bot.idle();
    if ((f.catches || 0) > c0) throw new Retry();
  };
  try {
    const at = (h) => Math.hypot(P.pos.x - h.x, P.pos.y - h.z) < h.r - 0.15;
    // the furthest dark patch he has reached so far (the start counts as -1)
    let k = HIDE.findIndex(at);
    if (k < 0 && P.pos.x > HIDE[2].x + 1) k = 3;
    if (!f.unlocked) {
      for (let i = k + 1; i <= 3; i++) await go(HIDE[i].x, HIDE[i].z);
      await bot.click("Tower stair door");
      return;
    }
    // Unlocked: back along to the alcove, and up to the rope.
    if (P.pos.x > HIDE[2].x + 1) await go(HIDE[2].x, HIDE[2].z);
    await go(3.35, -1.3);
    await bot.click("Rope");
  } catch (e) { if (!(e instanceof Retry)) throw e; }
});
class Retry extends Error {}

// X. The belltower. Up the stair on the keys: duck into a niche or let Nevira stab a beetle on the way
// down, jump each gap when its loose stone is steady. At the top: the louvre, the hairpin, the spark.
AUTO.room("belltower", async (bot) => {
  const f = bot.f, T = bot.L.tower;
  if (T.mode === "climb" && !f.beaconLit) {
    const btn = (cls) => { const b = document.querySelector("." + cls); return b && !b.hidden && b.offsetParent !== null ? b : null; };
    const PL = T.PL;
    await bot.until(() => {
      if (T.mode !== "climb" || busy) return true;
      if (talking()) return false;
      const b = T.beetles.filter((q) => q.active && q.state === "walk" && q.s > PL.s - 0.6).sort((a, c) => a.s - c.s)[0];
      const d = b ? b.s - PL.s : 99;
      let want = "up";
      if (PL.air || PL.fall > 0) want = "";
      else if (PL.alc) want = b && d > -0.6 ? "" : "up";   // in a niche: wait till the beetle is by
      else if (b && d < 4.5) {
        const duck = btn("tDuck"), stab = btn("tStab");
        if (duck && d > 0.6) { duck.click(); want = ""; }
        else if (stab && d < 1.9) { stab.click(); want = ""; }
        else if (d < 1.2 && PL.cool > 0) want = "down";   // Nevira's not ready: back off
        else if (d < 2.2 && !stab) want = "";
      } else {
        const jump = btn("tJump");
        const g = T.GAPS.find((q) => !q.crossed && q.lo - PL.s < 1.0 && q.lo - PL.s > -0.1);
        if (jump && g) { want = ""; if (T.stable(g)) jump.click(); }
      }
      for (const [k, on] of [["ArrowUp", want === "up"], ["ArrowDown", want === "down"]]) {
        if (on && !bot.held.has(k)) bot.down(k);
        if (!on && bot.held.has(k)) bot.up(k);
      }
      return false;
    }, 600000, "the top of the stair");
    bot.up("ArrowUp"); bot.up("ArrowDown");
    await bot.idle();
    return;
  }
  if (!f.beaconLit) {
    if (!f.shutterShut) await bot.click("Open louvre");
    if (!bot.has("hairpin")) await bot.click("Princess Nevira");
    await bot.use("hairpin", "Balefire");
    await bot.until(() => f.cutDone || f.beaconLit, 60000, "the balefire");
    await bot.idle();
  }
  await bot.exit("fogMoor", { pick: "Come with us" });   // the door asks about Nevira first: she comes along
});

// XI. The moors in the fog: follow the standing stones (ahead, then left, then right) to the keep gate.
AUTO.room("fogMoor", async (bot) => { await bot.exit("fogMoor2", { hot: (h) => h.way === "ahead" }); });
AUTO.room("fogMoor2", async (bot) => { await bot.exit("fogMoor3", { hot: (h) => h.way === "left" }); });
AUTO.room("fogMoor3", async (bot) => { await bot.exit("keepGate", { hot: (h) => h.way === "right" }); });

// XII. The keep: polish the old shield in the rain barrel, flash moonlight to lead the raccoons out, rest.
AUTO.room("keepGate", async (bot) => { await bot.exit("keep", { name: "Into the keep" }); });
AUTO.room("keep", async (bot) => {
  const f = bot.f;
  if (!f.raccoonsGone) {
    if (!bot.has("oldShield") && !bot.has("brightShield")) await bot.click("Old shield");
    if (bot.has("oldShield")) await bot.use("oldShield", "Rain barrel");
    await bot.use("brightShield", "Moonlight");
  }
  if (!f.rested) await bot.click("The fire", { pick: "Do you miss home" });
  await bot.exit(LV.highway ? "highway" : "akalea");
});

// The Merchants' Highway: follow the glints (each shows once the one before is found) to the path into the wood.
AUTO.room("highway", async (bot) => {
  const f = bot.f;
  if (!f.hwCoin1) await bot.click("Something shiny in the road");
  if (!f.hwCoin2) await bot.click("Another glint, off the road");
  if (!f.foundSpring) await bot.click("A glint under the brambles");
  await bot.exit("akalea");
});

// XIII. The Spring of Akalea: the satyr wants the reed that hums like a sleepy bumblebee.
AUTO.room("akalea", async (bot) => {
  const f = bot.f;
  if (!f.drankAkalea) {
    if (!f.springSings) {
      if (!f.metNaiad) await bot.click("Nymph of the spring");
      if (!f.satyrAsked) await bot.click("Satyr");
      if (!bot.has("reed")) await bot.use("mallet", "Reeds", { pick: ["The fat ones", "Snap it off"] });
      await bot.use("reed", "Satyr");
    }
    if (f.springSings) await bot.click("The spring");
  }
  await bot.exit("bracketTree");
});

// XIII. The bracket tree: down the spiral of shelf mushrooms. Grey shelves at the forks (Sir Wendeline can't
// stand on the pale ones), the hazelnut from the bark, hops just after the puffballs burst, the nut to the squirrel.
AUTO.room("bracketTree", async (bot) => {
  const f = bot.f, T = bot.L.tree, PL = T.PL;
  if (!f.treeDown) {
    let nutAsked = false;
    await bot.until(() => {
      if (f.treeDown) return true;
      if (busy || talking()) return false;
      let want = "on";
      const k = PL.k;
      if (PL.air || PL.fall > 0) want = "";
      else if (k === T.NUT_K && !f.got_hazelnut) {   // the nut in the bark, on the way past
        want = "";
        if (!nutAsked) { nutAsked = true; T.goTo(T.NUT_S, () => { const h = bot.find("Something in the bark"); if (h) act(h.userData.hot); }); }
      } else if (k === T.SQ_K && !f.squirrelPaid) {
        want = "";
        if (bot.has("hazelnut")) { const h = bot.find("Red squirrel"); if (h) say(h.userData.hot.use.hazelnut()); }
      } else if (T.atEdge() && PL.s >= T.SH[k].b - 0.3) {
        want = "";
        const nx = k + 1;
        if (T.safe()) T.jump(T.isFork(nx) ? T.woodyPick(nx) : 0);
      }
      for (const [key, on] of [["ArrowDown", want === "on"]]) {
        if (on && !bot.held.has(key)) bot.down(key);
        if (!on && bot.held.has(key)) bot.up(key);
      }
      return false;
    }, 600000, "the foot of the tree");
    bot.up("ArrowDown");
    await bot.idle();
  }
  await bot.exit("grottoMouth", { name: "The merchants' road" });
});

// XIV. The grotto: meet the souls, find the things hidden behind the stalagmites, give each its own, then a drop of spring water.
AUTO.room("grottoMouth", async (bot) => {
  await bot.exit("grotto", { name: "Under the arch" });
});
AUTO.room("grotto", async (bot) => {
  const f = bot.f, L = bot.L;
  const soul = (i) => (h) => h === L.souls[i].userData.hot;
  if (!f.soulsFreed) {
    if (!f.metSouls) await bot.click(soul(0));
    for (const [i, s] of GROTTO_SOULS.entries()) {
      if (f["thing_" + s.id]) continue;
      if (!bot.has(s.item) && !f["got_" + s.item]) await bot.click((h) => h.thing === s.item);
      if (!bot.has(s.item)) { await bot.exit("grottoMouth"); return; }
      await bot.use(s.item, soul(i));
    }
    for (const [i, s] of GROTTO_SOULS.entries()) if (!f["named_" + s.id]) await bot.use("springWater", soul(i));
    await bot.until(() => f.soulsFreed, 10000, "the souls to go free");
  }
  await bot.exit("village");
});

// XV. The village: three clues, the yellow house, then tell each villager about the peddler's sack.
AUTO.room("village", async (bot) => {
  const f = bot.f, L = bot.L;
  if (!f.villageCured) {
    const folk = L.chars.filter((c) => c.speaker === "Villager").map((c) => c.body.userData.hot);
    const v = (i) => (h) => h === folk[i];
    for (const [i, k] of ["clueW", "clueS", "clueF"].entries()) if (!f.foundPeddler && !f[k]) await bot.click(v(i));
    if (!f.foundPeddler) await bot.click("Yellow house");
    for (let i = 0; i < 3; i++) if (!f["gone" + i]) await bot.click(v(i));
    if (!f.villageCured && f.gone0 && f.gone1 && f.gone2) await bot.click("Yellow house");
    await bot.until(() => f.villageCured, 30000, "the village to be cured");
  }
  await bot.exit("weddingWood");
});

// XVI. The tangled wood: right, then left, then follow the frog up the middle. The hall: on to the mountain.
AUTO.room("weddingWood", async (bot) => {
  const f = bot.f, step = () => (f.mazeDone ? 3 : Number(f.mazeStep || 0));
  const s = step();
  if (s === 0) await bot.click("Right path");
  else if (s === 1) await bot.click("Left path");
  else if (s === 2) {
    if (!f.frogGone) { await bot.click("Frog in a hat"); await bot.until(() => f.frogGone, 15000, "the frog to hop off"); }
    await bot.click("Middle path");
  } else await bot.exit("greenHall");
  await bot.idle();
});
// The hall: sing the Green King the story-song, each verse the true way, for the Greenwood eye.
AUTO.room("greenHall", async (bot) => {
  if (!bot.f.songDone) { await bot.click("Green King"); await bot.until(() => bot.f.songDone, 60000, "the song to be sung"); }
  await bot.exit("hornedMountain");
}, { pick: GREEN_SONG.map((v) => v.true[0]) });

// XVII. Horned Mountain: the lichen holds, the gorse (it rips out, keep it), the crack behind it; the goat's
// scuffed holds and the juniper; the gorse for the ram; up the gully.
AUTO.room("hornedMountain", async (bot) => {
  const f = bot.f;
  const hold = (id) => bot.click((h) => h.holdId === id);
  if (!f.climbDone) {
    if (!f.climb1) {
      for (const id of ["a", "c"]) await hold(id);
      if (!f.gorsePulled) await hold("e");
      await hold("e");
      await bot.click("Broad ledge");
      return;
    }
    if (!f.climb2) {
      await bot.until(() => f.scuff_w1, 90000, "the goat to scuff the wet rock");
      await hold("w1");
      await hold("jn");
      await bot.until(() => f.scuff_w3, 90000, "the goat to scuff the wet rock");
      await hold("w3");
      await bot.click("Narrow shelf");
      return;
    }
    if (!f.ramLured && !f.ramPassed && bot.has("gorse")) await bot.use("gorse", "Ram");
    await bot.click("Gully to the summit");
    await bot.until(() => f.climbDone, 30000, "the summit");
  }
  await bot.exit("mountaintop");
});

// XVIII. The mountaintop: the Eye blooms, Orrin attacks. The ice mirror turns his beam, the glass columns
// wake Wendeline, the poppies put him to sleep. Then into the light.
AUTO.room("mountaintop", async (bot) => {
  const f = bot.f;
  if (!f.revealed) await bot.click("Bloominglightmatter");
  if (!f.orrinGone) {
    if (!f.beamBack) await bot.click("Memory: the cave of ice mirrors");
    if (!f.knightFree) await bot.click("Memory: the glass columns");
    await bot.click("Memory: the poppies on the hill");
  } else await bot.click("Bloominglightmatter", { pick: "Step into the light" });
  await bot.idle();
});
// Inside the bloom, and waking at home: they play by themselves, up to the credits.
AUTO.room("bloomInside", async (bot) => { await bot.until(() => bot.L.id !== "bloomInside", 240000, "the light to fade"); });
AUTO.room("mushHome", async (bot) => { await bot.until(() => !$("credits").hidden || AUTO.ended(), 60000, "the credits"); });
AUTO.rooms.mushGarden = AUTO.rooms.mushHome;
