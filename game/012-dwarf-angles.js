// The dwarf's other angles (same 14x15 size and palette as SPR.dwarf, the front view in 010-settings.js).
// Engine: a character whose sprite has SPR[key + "_side" | "_back" | "_q" | "_qback"] shows the one that
// matches the way it walks. A sprite with a "_l" version (dwarf_side_l, ...) uses that, unmirrored, when
// it faces left; without one, the engine mirrors the right-facing drawing.
// The staff is always in his RIGHT hand. That is why front and back are never mirrored (dwarf_l and
// dwarf_back_l are the same drawings), and why the side and three-quarter views have their own left-facing drawing:
//   front          staff on the viewer's left
//   back           staff on the viewer's right
//   side, right    his right hand is the near one: hand showing, staff planted ahead of him
//   side, left     his right hand is the far one: no hand showing, the staff just beyond the beard
//   q, right       near hand on the viewer's left, hand showing
//   q, left        far hand, staff beyond the body on the viewer's left
//   qback, right   near hand on the viewer's right, hand showing
//   qback, left    far hand, staff beyond the body on the viewer's right
function dwarfAngles() {
  const pal = { h: "#3e3028", d: "#241a14", r: "#b03a22", s: "#e0b090", k: "#1a1410", n: "#c89070",
    o: "#d8742a", O: "#b85a20", t: "#56603e", v: "#7a5232", b: "#2a1c12", l: "#8a7a62", w: "#6a4a2a" };
  const sprite = (name, rows) => pixelSprite(name, rows, pal);
  // Side, facing right: hood behind, face and beard pushed forward (right).
  sprite("dwarf_side", [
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
  ]);
  // Side, facing left: the staff is in the far hand now, so no hand shows.
  sprite("dwarf_side_l", [
    ".w...hhhhh....",
    ".w..hhhhhhh...",
    ".w.hhhhhhhhh..",
    ".w.sssrdhhhh..",
    ".w.nkssdhhhh..",
    ".w.nsssdhhhh..",
    ".wooooodhhhh..",
    ".wooOoOothhh..",
    ".whttooothhh..",
    ".wobbOObthhh..",
    ".whttootthhh..",
    ".whhllllhhhh..",
    ".whhl.llhhhh..",
    ".whkk.kkk.h...",
    ".wkkk..kkk....",
  ]);
  // Back: hood and long cloak, a hint of beard at each side, no face.
  const back = [
    ".....hhhh...w.",
    "....hhhhhh..w.",
    "...hhhhhhhh.w.",
    "...hhhhhhhh.w.",
    "...hhhhhhhh.w.",
    "...hhhhhhhh.w.",
    "...ohhrrhho.w.",
    "...hohddhoh.w.",
    ".hhhhddhhhhhw.",
    ".hhhvddvhhhhw.",
    ".hhhhddhhhhhw.",
    ".hhlllllllhhw.",
    "hhhllllllhhhw.",
    "..hkk..kkhh.w.",
    "..kkk..kkk..w.",
  ];
  sprite("dwarf_back", back);
  sprite("dwarf_back_l", back);
  // Three-quarter front, facing right: face turned, beard swung forward, near hand on the staff.
  sprite("dwarf_q", [
    "w....hhhh.....",
    "w...hhhhhh....",
    "w..hhhhhhhh...",
    "w..hhhdrsss...",
    "w..hhhdsksk...",
    "w..hhhdssnn...",
    "w..hhhdooooo..",
    "w.hhhtoOoOooo.",
    "wshhhtoooooth.",
    "w.hhhtbOObbhh.",
    "w.hhhttootthh.",
    "w.hhhllllllhh.",
    "whhhhll..llhh.",
    "w.h.hkk..kkh..",
    "w...kkk..kkk..",
  ]);
  sprite("dwarf_q_l", [
    ".w....hhhh....",
    ".w...hhhhhh...",
    ".w..hhhhhhhh..",
    ".w..sssrdhhh..",
    ".w..ksksdhhh..",
    ".w..nnssdhhh..",
    ".w.ooooodhhh..",
    ".woooOoOothhh.",
    ".whtooooothhh.",
    ".whhbbOObthhh.",
    ".whhttootthhh.",
    ".whhllllllhhh.",
    ".whhll..llhhhh",
    ".w.hkk..kkh.h.",
    ".w.kkk..kkk...",
  ]);
  // Three-quarter back: mostly hood, a sliver of cheek and beard on the front side.
  sprite("dwarf_qback", [
    "....hhhh.....w",
    "...hhhhhh....w",
    "..hhhhhhhh...w",
    "..hhhhhhhs...w",
    "..hhhhhhdsn..w",
    "..hhhhhdhhs..w",
    "..hhhhhdhoo..w",
    "..hhhhhdhooo.w",
    ".hhhhhhdhhohsw",
    ".hhhhhhdhhhh.w",
    ".hhhhhhdhhhh.w",
    ".hhlllllllhh.w",
    ".hhhllllllhhhw",
    "..hhkk..kkh..w",
    "...kkk..kkk..w",
  ]);
  sprite("dwarf_qback_l", [
    ".....hhhh...w.",
    "....hhhhhh..w.",
    "...hhhhhhhh.w.",
    "...shhhhhhh.w.",
    "..nsdhhhhhh.w.",
    "..shhdhhhhh.w.",
    "..oohdhhhhh.w.",
    ".ooohdhhhhh.w.",
    ".hohhdhhhhhhw.",
    ".hhhhdhhhhhhw.",
    ".hhhhdhhhhhhw.",
    ".hhlllllllhhw.",
    "hhhllllllhhhw.",
    "..hkk..kkhh.w.",
    "..kkk..kkk..w.",
  ]);
}
