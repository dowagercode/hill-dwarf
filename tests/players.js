// Players: each one has their own save. Run on any room, e.g.
// python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/players "$(cat tests/players.js)"
(async () => { try {
  const M = window.__game, P = M.PLAYERS, log = [], ok = (what, cond) => log.push((cond ? "ok   " : "FAIL ") + what);
  const stored = (id) => JSON.parse(localStorage.getItem(M.playerKey(id)) || "null");
  ok("starts with one player", P.list.length === 1 && P.cur === 1);
  M.S.flags.started = true; M.S.flags.mark1 = true; M.add("whetstone");
  ok("player 1 saves under the old key", stored(1).flags.mark1 === true);
  const ann = M.addPlayer("  Ann  ");
  ok("new player is picked, name trimmed", P.cur === ann && P.list[1].name === "Ann");
  ok("new player starts empty", !M.S.flags.mark1 && !M.S.items.length && !M.playerStarted(ann));
  M.S.flags.started = true; M.S.flags.markAnn = true; M.save();
  M.pickPlayer(1);
  ok("back to player 1: their flags and items", M.S.flags.mark1 && !M.S.flags.markAnn && M.S.items.includes("whetstone"));
  M.pickPlayer(ann);
  ok("back to Ann: her flags, no items", M.S.flags.markAnn && !M.S.flags.mark1 && !M.S.items.length);
  ok("list is stored", JSON.parse(localStorage.getItem(M.playerKey(1) + "-players")).list.length === 2);
  const blank = M.addPlayer("");
  ok("blank name gets a default", P.list[2].name === "Player 3");
  M.removePlayer(blank);
  M.removePlayer(ann);
  ok("removing wipes the save and falls back to player 1", !stored(ann) && P.cur === 1 && P.list.length === 1 && M.S.flags.mark1);
  M.removePlayer(1);
  ok("removing the last player leaves a fresh one", P.list.length === 1 && P.cur !== 1 && !stored(1) && !M.S.flags.mark1);
  // The title screen's list.
  document.getElementById("whoBtn").click();
  const box = document.getElementById("players");
  ok("the list opens", !box.hidden && document.querySelectorAll("#playerList .who").length === 1);
  document.getElementById("playerName").value = "Bo"; document.getElementById("playerAdd").click();
  ok("adding from the list picks them and closes it", box.hidden && P.list.length === 2 && document.getElementById("whoBtn").textContent === "Player: Bo");
  ok("Play, not Continue, for a new player", document.getElementById("playBtn").textContent === "Play");
  return log.join("\n");
} catch (e) { return "ERROR " + e.message + "\n" + e.stack; } })()
