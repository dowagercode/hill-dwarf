# Point-and-click kit: how to make a game

The engine from *Mysteries of Manor Konsz*, with the story taken out: low-poly 3D rooms with a PS1 look, flat pixel characters, clicking and walking, talking and choices, an item drawer, saving, voices, and a debug menu.

**For Claude:** read this page, then `game/` (the sample). You don't need to read `engine/` to make a game. Only open it to change how the engine works.

## Files

- `game/`: **your game.** Files are joined in name order (`10-settings.js`, then `20-…`, `30-…`). Use one file per place.
  - `10-settings.js`: title, cast and voices, items, item combos, intro, goal line, return-visit lines, debug checkpoints, and `loadArt()` for textures and sprites.
  - `20-cottage.js`, `30-garden.js`: sample rooms. Replace them with your own.
  - `art/`: drawings and pictures. Each one becomes `IMAGES["file-name"]`. Add `cover.png` (or `.jpg`) to get a title picture.
- `engine/`: the shared engine. You don't need to touch it.
- `build.py`: run `python3 build.py` and it writes **`game.html`**, one file that works offline.
- `tests/`: `play.js` plays the sample start to finish in a headless browser (see the top of that file).

## A room

```js
LV.myRoom = () => {
  const L = newLevel("myRoom", "My room");
  const R = [8, 6];                                    // width, depth
  room(L, { w: 8, d: 6, wall: T.plaster, floor: T.wood, trim: 0x5a3a22 });
  onWall(L, "back", R, doorTex("#5a3a22", "#a8743e"), 1.15, 2.1, 2.4, 0,
    { name: "Door to the hall", go: "hall", stand: [2.4, -1.4] });
  L.walk = [-3.2, 3.2, -1.5, 2.4];                     // walkable area: left, right, back, front
  L.start = [0, 1];  L.entries = { hall: [2.4, -1.0] }; // where you appear, from each room
  cam(L, [0, 3, 6.2], [0, 1, -1.2], 52);               // camera position, look-at point, zoom
  L.onEnter = [["", "First-visit story."]];             // or a function, for a room that changes
  return L;
};
```

Room settings: `L.light = { amb, dir, dirCol, pts: [[[x,y,z], color, radius], …up to 8] }`, `L.fog = [color, start, end]`, `L.fogHeight = [from, to]` (things fade into the fog colour going up from height `from` to `to`, for a roof lost in the dark), `L.bg`, and `L.update = (t, dt) => {}`, which runs every frame for animation.

## Building things

| Helper | What it does |
|---|---|
| `put(L, geometry, material, x, y, z, turn, hot, parent)` | Places one shape |
| `group(L, x, y, z, turn, hot)` | An empty holder; `put` shapes into it with `parent` |
| `boxG(w,h,d)`, `planeG(w,h)`, `floorG(w,d)` | Box, standing panel, and flat floor (they sit on the ground) |
| `mat({ map, color, em, alpha, rep, side })` | PS1 material. `map` = texture, `em` = 0–1 glow, `rep` = [x,y] tiling |
| `onWall(L, "back"/"left"/"right", R, tex, w, h, along, y, hot, frameColor)` | A picture or door on a wall |
| `addChar(L, sprite, x, z, height, hot)` | A character (faces the camera, walks, hops when talking) |
| `C(w, h, (x) => {…})` | A pixel texture drawn with canvas commands; `noise(x,w,h,colors,n)` adds speckles |
| `solid(L, x, z, w, d)`, `solidCircle(L, x, z, r)`, `solidOf(L, object, pad)` | Makes floor area solid: the dwarf and his friends walk around it (box centred on x,z, round footprint, or the footprint of a group). An optional last argument `show` switches it off while it returns false. Or put `solid: true` in a `hot` object to use its own footprint. `menhir`, `cairn`, `fallenStone` and `dolmen` are solid already |
| `doorTex(edge, fill)`, `signTex("TEXT")`, `label(lines, w, h, bg, fg, border)` | Doors, signs, and labels |
| `drawingTex(IMAGES.x, width)` | A scanned drawing as a texture (in `loadArt`) |
| `pixelSprite(name, rows, palette)`, `imageSprite(name, IMAGES.x, width)` | Character sprites, from text rows or from a drawing |

Starter textures: `T.wood`, `T.plaster`, `T.stone`, `T.grass`, `T.checker`, `T.crate`. Add your own in `loadArt()`.

### Solid things

Characters walk straight through anything that is not solid. Mark furniture, pillars and so on with `solid(...)` or `solidCircle(...)` (floor x,z, same units as `L.walk`). Click-walking plans a route around them, keys slide along them, followers go round too, and a click on a solid goes to the nearest free spot. Use the footprint of the table top, not its benches, if people should be able to sit there. **Keep every `stand` point (and `L.start`, `L.entries`) at least 0.2 clear of a solid**: `tests/solid.js` walks every room and fails if a stand point is inside one or can't be reached.

## Clickable things (the `hot` object)

```js
{ name: "Well",                         // shown on hover
  say: [...lines] or () => [...lines],  // what clicking does
  go: "roomId",                         // or: makes it a door (it gets a button and a tag)
  run: () => {},                        // or: any code
  use: { itemId: () => [...lines] },    // using an item from the drawer on it
  show: () => !S.flags.got_x,           // only there while this is true
  solid: true,                          // optional: its footprint blocks walking (see Solid things)
  stand: [x, z] }                       // where the player walks to first
```

## Lines (dialogue)

A list of any mix of:
- `["Name", "Text"]`: someone talks. `""` is the narrator. The name picks the voice from `CAST`.
- `() => { … }`: code that runs when that line is reached.
- `{ choices: [["Button", () => [...lines]], …] }`: the player picks one.

Helpers: `...take("id")` (gets an item and says so), `flag("name")` (marks something as done), `add(id, flag)`, `remove(id)`, `has(id)`, and `S.flags.x` (everything that has happened; it's saved automatically when you call `save()`, `add`, or `flag`).

## Story rules already built in

- **Coming back to a place:** the first visit plays `L.onEnter`. Later visits play `RETURNS[roomId]`, short new lines, so the story doesn't repeat. If `onEnter` gives different lines than last time (the room changed), those play again.
- **"After" versions in the debug menu:** **Shift+D** (or `#debug` at the end of the address) opens it. Add a `CHECKPOINTS` entry for every point worth jumping to, including each room after its puzzle is solved.
- **Items:** open the drawer (the chest in the top-left corner of the picture), click an item, then click a thing (uses `use`) or another item (uses `COMBOS`).

## Starting a new game from the kit

1. Copy this whole folder to a new name.
2. In `game/10-settings.js`, change `TITLE`, **`SAVE_KEY`**, `CAST`, `ITEMS`, and so on.
3. Replace the sample rooms, put the pictures in `game/art/`, and run `python3 build.py`.
