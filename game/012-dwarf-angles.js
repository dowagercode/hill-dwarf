// The dwarf's other angles (same 14x15 size and palette as SPR.dwarf, the front view in 010-settings.js).
// Engine: a character whose sprite has SPR[key + "_side" | "_back" | "_q" | "_qback"] shows the one that
// matches the way it walks. All are drawn facing screen-right; the engine mirrors them for left.
function dwarfAngles() {
  const pal = { h: "#3e3028", d: "#241a14", r: "#b03a22", s: "#e0b090", k: "#1a1410", n: "#c89070",
    o: "#d8742a", O: "#b85a20", t: "#56603e", v: "#7a5232", b: "#2a1c12", l: "#8a7a62", w: "#6a4a2a" };
  // Side: hood behind, face and beard pushed forward (right), staff held in front.
  pixelSprite("dwarf_side", [
    "....hhhhh...w.",
    "...hhhhhhh..w.",
    "..hhhhhhhhh.w.",
    "..hhhhdrsss.w.",
    "..hhhhdsskn.w.",
    "..hhhhdsssn.w.",
    "..hhhhdooooow.",
    "..hhhtoOoOoow.",
    "..hhhtooottsw.",
    "..hhhtbOObbow.",
    "..hhhttootthw.",
    "..hhhhllllhhw.",
    "..hhhhll.lhhw.",
    "...h.kkk.kkhw.",
    "....kkk..kkkw.",
  ], pal);
  // Back: hood and long cloak, staff now on the other side of him, a hint of beard at each side, no face.
  pixelSprite("dwarf_back", [
    ".w...hhhh.....",
    ".w..hhhhhh....",
    ".w.hhhhhhhh...",
    ".w.hhhhhhhh...",
    ".w.hhhhhhhh...",
    ".w.hhhhhhhh...",
    ".w.ohhrrhho...",
    ".w.hohddhoh...",
    ".whhhhhddhhhh.",
    ".whhhhvddvhhh.",
    ".whhhhhddhhhh.",
    ".whhlllllllhh.",
    ".whhhllllllhhh",
    ".w.hhkk..kkh..",
    ".w..kkk..kkk..",
  ], pal);
  // Three-quarter front (to the right): face turned, beard swung forward.
  pixelSprite("dwarf_q", [
    "....hhhh....w.",
    "...hhhhhh...w.",
    "..hhhhhhhh..w.",
    "..hhhdrsss..w.",
    "..hhhdsksk..w.",
    "..hhhdssnn..w.",
    "..hhhdooooo.w.",
    ".hhhtoOoOooow.",
    ".hhhtoooootsw.",
    ".hhhtbOObbhhw.",
    ".hhhttootthhw.",
    ".hhhllllllhhw.",
    "hhhhll..llhhw.",
    ".h.hkk..kkh.w.",
    "...kkk..kkk.w.",
  ], pal);
  // Three-quarter back: mostly hood, a sliver of cheek and beard on the front side.
  pixelSprite("dwarf_qback", [
    ".w...hhhh.....",
    ".w..hhhhhh....",
    ".w.hhhhhhhh...",
    ".w.hhhhhhhs...",
    ".w.hhhhhhdsn..",
    ".w.hhhhhdhhs..",
    ".w.hhhhhdhoo..",
    ".w.hhhhhdhooo.",
    ".whhhhhhdhhoh.",
    ".whhhhhhdhhhh.",
    ".whhhhhhdhhhh.",
    ".whhlllllllhh.",
    ".whhhllllllhhh",
    ".w.hhkk..kkh..",
    ".w..kkk..kkk..",
  ], pal);
}
