# Scene designer

Moves and turns things in a room and writes down what changed. **Layout only**: it doesn't edit hotspots, dialogue or puzzle logic, and it never changes `game/*.js` itself. It loads the real, built `game.html`, so it shows exactly what the game builds.

## Open it

1. `python3 build.py` (the designer shows what is in `game.html`; rebuild after you change rooms).
2. Double-click `tools/scene-designer/index.html`, or serve the repo (`python3 -m http.server`) and open `/tools/scene-designer/`. Add `?room=highway` to start in another room.

It talks to the game with `postMessage`, so it works from disk too (where a page can't reach into an iframe). It never writes the save game.

## Use it

1. **Pick a room** (left; every room in the game). *Story point* picks which version of the room you see (the same list as the debug menu, for example *after the puzzle*). Changing it rebuilds the game's rooms; earlier moves in that room are kept only if the room still has the same objects.
2. **Look around.** *Free camera*: drag empty space to orbit, right-drag or Shift+drag to pan, wheel to zoom, *Reset view*, *Look at selection* (or double-click a row in the object list). The camera box also switches to the room's own game cameras (*the game's own choice*, or camera 1, 2, …). With a game camera the view stays put, but picking and dragging still work.
3. **Select.** Click a shape, group or character: it gets a yellow box, and the right panel shows its position, `ry`, size and the name of its hotspot (and the room it opens, for a door). Hovering shows what is under the mouse. The list on the left has everything in the room (“clickable only” shows just things with hotspots); click a row to select.
4. **Move.** Drag it on the floor (it moves in x and z at its own height). Dragging snaps to the *Move step* (0.05, 0.1 or 0.25); hold Alt for free movement. Arrow keys nudge by the step (← → is x, ↑ ↓ is z); `PgUp` / `PgDn` (or `+` / `−`) raise and lower; `Shift+←/→` (or `,` `.`) turn around y by the *Turn step*. The buttons and the x / y / z / ry boxes on the right do the same. *Put it back* undoes one object. `Ctrl+Z` / `Ctrl+Shift+Z` undo and redo (per room). Esc deselects.
5. **Export.** The **Changes** box lists every moved object, room by room:

   ```
   1. group "Corner table"  at game/020-tavern.js:101
      x -2.6 -> -1,  z 0.6 -> 1.2
      was: const table = group(L, -2.6, 0, 0.6, 0, { name: "Corner table", … });
      now: const table = group(L, -1, 0, 1.2, 0, { name: "Corner table", … });
   ```

   *Copy* it and paste it to the author or an assistant, or paste the `now:` line over the `was:` line. Rotations use `Math.PI` forms for the usual angles.

## How source lines are found

While you use the designer, the game remembers which line of code made each object (`put`, `group` and `addChar`; see `engine/designer.js`). `build.py` writes a `// ==== game/020-tavern.js ====` line before each file in `game.html`, which is how a line of the built page becomes a file and a line number. The designer then reads that call's arguments and matches them against the object's original position. A position written as `-RW / 2` is worked out from the room's own constants. If the call is inside a helper (`menhir(L, 2, -1.5, …)`), the line that passes the numbers in is reported. If the position is made by a loop or a list, the report says so and gives the numbers only.

## Testing

`node tests/designer-scene.js` (needs Playwright and a built `game.html`) opens the page in headless Chromium and checks: no console errors; rooms open and list objects; click selects (hotspot name shown); drag, arrow keys, `PgUp` and `Shift+arrow` move and turn with snapping; the report has file, line, `was:` and `now:`; undo and redo; game cameras; orbit and zoom; a character move; and that no save game is written.

## Limits

- Only things made with `put`, `group` and `addChar` get a source line; things added to the scene any other way are listed (with their numbers) but not located. Children inside a group move with the group; they can't be picked on their own.
- Characters are positioned by the engine each frame: moving one changes where it stands (x, z), but not its height or turn. Following characters stay where you put them until the dwarf walks.
- Objects that a room animates (`L.update`) can fight you; the position you read is the one at that moment.
- Moving a mesh doesn't move its hotspot's walking-to point (`stand`), its solid footprint (`solid(...)`) or lights; those are in the room code and you have to update them yourself.
- The first time a room is opened it is built, which takes a moment (a few seconds in software-rendered browsers).
- The `was:` / `now:` lines are suggestions. Check the file and line before pasting.
