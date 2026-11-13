// 220-wip.js: a little "still growing" sign for scenes that aren't built out yet.
//
// To mark a scene, add its room id to WIP_ROOMS below. To clear it, delete the line.
// The value is a short note for the sign's second line ("" gives the plain "work in progress").
// Room ids are the names used in ROOM_NAMES (tavern, glassHall, poppyHill, caveMouth, iceCave, hutWood,
// potionShop, turnipField, beetleRoad, castleWalls, castleStair, princessRoom, rainCamp, belltower,
// fogMoor, fogMoor2, fogMoor3, keepGate, keep, akalea, grottoMouth, grotto, village, weddingWood,
// greenHall, hornedMountain, mountaintop, bloomInside, mushHome, mushGarden, stormWood).
//
// The sign only hangs in the corner of the picture: it never blocks a click and changes nothing in the story.
// To look at it in every room, open the game with "wip=all" in the address (game.html#wip=all).

const WIP_ROOMS = {
  // The rooms that don't have a puzzle yet (2026-11-13). Leave out on purpose: the prologue, inside the Eye,
  // the toadstool house and garden, and the fog moor screens (they're the Chapter XI chase).
  caveMouth: "",     // Ch IV: walk into the cave
  hutWood: "",       // Ch V: knock on the potion master's door
  keepGate: "",      // Ch XII: walk into the keep
  grottoMouth: "",   // Ch XIV: walk under the arch
  greenHall: "",     // Ch XVI: the wedding feast, nothing to solve yet
};

{
  const css = document.createElement("style");
  css.textContent = `
  #wipSign { position: absolute; top: 0; right: calc(var(--u) * 7); pointer-events: none; transform-origin: 50% 0;
    padding-top: calc(var(--u) * 7); animation: wipSwing 3.2s ease-in-out infinite; }
  /* the two strings it hangs from */
  #wipSign::before, #wipSign::after { content: ""; position: absolute; top: 0; width: calc(var(--u)); height: calc(var(--u) * 7); background: #c8a868; }
  #wipSign::before { left: calc(var(--u) * 7); } #wipSign::after { right: calc(var(--u) * 7); }
  #wipBoard { display: flex; align-items: center; gap: calc(var(--u) * 3); padding: calc(var(--u) * 3) calc(var(--u) * 5) calc(var(--u) * 3) calc(var(--u) * 3);
    color: #2a1808; background: #ecd8a4; border: calc(var(--u)) solid #9a6a1c; font-family: var(--pxf);
    box-shadow: inset calc(var(--u)) calc(var(--u)) 0 #fff4cc, inset calc(var(--u) * -1) calc(var(--u) * -1) 0 #c8a868,
      0 0 0 calc(var(--u) * .75) #0c0812, calc(var(--u) * 2) calc(var(--u) * 2) 0 rgba(0, 0, 0, .5); }
  #wipShroom { font-size: calc(var(--u) * 11); line-height: 1; animation: wipGrow 1.6s ease-in-out infinite; transform-origin: 50% 100%; }
  #wipBig { font-size: calc(var(--u) * 6); line-height: 1.5; color: #a02818; white-space: nowrap; }
  #wipSmall { font-size: calc(var(--u) * 4.5); line-height: 1.5; white-space: nowrap; }
  @keyframes wipSwing { 0%, 100% { transform: rotate(-2.5deg); } 50% { transform: rotate(2.5deg); } }
  @keyframes wipGrow { 0%, 100% { transform: scale(.82, .9); } 50% { transform: scale(1.06, 1.1); } }
  @media (prefers-reduced-motion: reduce) { #wipSign, #wipShroom { animation: none; } }`;
  document.head.appendChild(css);

  const sign = document.createElement("div");
  sign.id = "wipSign"; sign.hidden = true;
  sign.setAttribute("role", "note");
  sign.innerHTML = `<div id="wipBoard"><span id="wipShroom" aria-hidden="true">🍄</span><span><div id="wipBig">STILL GROWING</div><div id="wipSmall"></div></span></div>`;
  // After the door tags and before the dialogue box, so talk, close-ups, fades and the title screen all cover it.
  const tags = document.getElementById("tags");
  tags.parentNode.insertBefore(sign, tags.nextSibling);

  const wipAll = /wip=all/.test(location.hash);
  let shown;
  const wipCheck = () => {
    const id = typeof L !== "undefined" && L ? L.id : null;
    const key = id && (wipAll || id in WIP_ROOMS) ? id : null;
    if (key === shown) return;
    shown = key;
    sign.hidden = !key;
    if (key) document.getElementById("wipSmall").textContent = WIP_ROOMS[key] || "work in progress";
  };
  setInterval(wipCheck, 300);
  if (location.hash.startsWith("#shot")) window.__wip = { WIP_ROOMS, wipCheck };   // for tests
}
