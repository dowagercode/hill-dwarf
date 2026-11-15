// Checks the song bar at the bottom of the game window: it names the song that is playing, its menu
// lists the listening links for that song, and clicking it never moves the game along.
// Run: python3 build.py && CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/song-bar "$(cat tests/song-bar.js)"
(async () => { try {
  const M = window.__game, w = (ms) => new Promise((r) => setTimeout(r, ms)), log = [];
  M.setVoices(false);
  const btn = document.getElementById("songBtn"), menu = document.getElementById("songMenu"), bar = document.getElementById("song");
  for (let i = 0; i < 40 && (bar.hidden || M.busy); i++) await w(150);
  log.push("bar: " + (bar.hidden ? "HIDDEN" : btn.textContent) + " | wording ok=" + /^♪ .+ · listen$/.test(btn.textContent));
  log.push("services: " + songLinks(1).map((x) => x[0]).join(", "));
  // Every song has a full row of links, and each service gives a link for it.
  const link = (n, name) => (songLinks(n).find((x) => x[0] === name) || [])[1];
  const bad = [];
  for (let n = 1; n <= 18; n++) { const l = songLinks(n); if (l.length !== 9) bad.push("chapter " + n); l.forEach(([name, url]) => { if (!/^https:\/\/[^ ]+[^/]$/.test(url)) bad.push(name + " " + n); }); }
  log.push("bad links=" + (bad.join(",") || "none") + " | ch 13 Spotify " + link(13, "Spotify") + " | ch 3 Amazon " + link(3, "Amazon Music") + " | ch 13 Qobuz " + link(13, "Qobuz") + " | ch 5 Subvert " + link(5, "Subvert") + " | ch 5 YouTube " + link(5, "YouTube Music"));
  // Start a talk, then click the bar: the talk must stay on the same line and the menu must open.
  const h = M.L.hots.find((o) => o.userData.hot.name === "Sir Wendeline").userData.hot;
  M.act(h); await w(2500);   // let the line finish typing
  const line = document.getElementById("boxText").textContent;
  btn.click(); await w(200);
  log.push("heading: " + menu.querySelector(".hd").textContent);
  log.push("talking=" + M.talking() + " same line=" + (document.getElementById("boxText").textContent === line) + " menu open=" + !menu.hidden);
  log.push([...menu.querySelectorAll("a")].map((a) => a.textContent + " " + a.href + " " + a.target).join("\n"));
  const ab = document.getElementById("actBtn").getBoundingClientRect();
  log.push("action button overlaps bar=" + !(ab.bottom <= btn.getBoundingClientRect().top || ab.top >= btn.getBoundingClientRect().bottom || ab.right <= btn.getBoundingClientRect().left || ab.left >= btn.getBoundingClientRect().right));
  const rb = btn.getBoundingClientRect(), bb = document.getElementById("box").getBoundingClientRect(), sb = document.getElementById("stage").getBoundingClientRect();
  log.push("bar top " + Math.round(rb.top - sb.top) + " box bottom " + Math.round(bb.bottom - sb.top) + " stage h " + Math.round(sb.height));
  // Escape closes the menu (and does not skip the talk); clicking elsewhere closes it too.
  menu.querySelector("a").dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await w(100);
  log.push("after Escape: menu open=" + !menu.hidden + " talking=" + M.talking());
  btn.click(); await w(100);
  // Hidden while the dwarf's feet are in the bar's strip (try spots across the room), and during a chapter card.
  btn.click(); await w(100);   // close the menu again
  const P = M.L.player, keep = P.pos.clone(), res = [];
  for (const dy of [0, 1, 2, 3, 4, 8]) { P.pos.set(keep.x, keep.y + dy); P.target && P.target.copy(P.pos); await w(350);
    res.push(dy + ":" + (bar.style.visibility === "hidden" ? "hidden" : "shown")); }
  P.pos.copy(keep); P.target && P.target.copy(keep); await w(350);
  log.push("bar vs dwarf spot " + res.join(" ") + " | restored=" + (bar.style.visibility === "hidden" ? "hidden" : "shown"));
  window.__showCard(2, () => {}); await w(700);
  log.push("during card bar hidden=" + bar.hidden);
  document.getElementById("card").click(); await w(1500);
  // Hidden on the title screen.
  log.push("title hidden=" + document.getElementById("title").hidden + " bar hidden=" + bar.hidden);
  return log.join("\n");
} catch (e) { return "ERROR " + e.stack; } })()
