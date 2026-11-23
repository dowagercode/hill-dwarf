# Character designer

Draw and compare the pixel sprites that `pixelSprite(name, rows, pal)` makes (see `engine/textures.js`). One web page, no build step, no installs.

## Open it

Double-click `tools/character-designer/index.html` (works straight from disk), or serve the repo (`python3 -m http.server`) and open `/tools/character-designer/`.

## Use it

1. **Pick a sprite.** The right-hand list has every sprite found in `game/*.js` (55 at the time of writing). Select one and press *Open to edit*, or *Add to compare*. Or paste code into **Import** (a `pixelSprite("x", rows, pal)` call with its `const xRows` / `const xPal`, or just the rows list and the palette object) and press *Import as new* or *Replace this sprite*.
2. **Paint.** Tools: Pencil, Eraser, Fill, Picker (keys `P` `E` `F` `I`; right-click also picks). Click a palette swatch to choose the colour. `Ctrl+Z` / `Ctrl+Shift+Z` (or the Undo / Redo buttons) step through every stroke, palette change and resize. Zoom slider and grid lines are on the left.
3. **Palette.** *Add colour* adds a key; the little box is the colour, the next box is the key letter (one character, `.` is reserved for transparent). Changing a letter renames it in the rows too. × removes a colour; its pixels become transparent (undo brings them back). A letter used in the rows but missing from the palette shows pink (the game draws it see-through).
4. **Grid size.** `+ row` / `− row` on the top and bottom, `+ col` / `− col` on the left and right. Removing a row or column that has pixels in it is allowed (and can be undone). *Flip left/right* and *Clear all* are there too.
5. **Preview** (right): game size (1 pixel per sprite pixel), enlarged, and each mirrored for the left-facing view. Pick the enlargement and background.
6. **Compare** (under the grid). Every tab with its box ticked is drawn at the same pixel scale, with a shared baseline (the dashed line; by default the lowest painted pixel, so feet line up. Untick it to align on the bottom row of the grid instead). Tick or untick a tab to add or remove it, use the × on a chip, add any game sprite from the drop-down, or press *Compare all tabs*. Click a sprite in the picture to edit it; the others redraw live as you paint. Colour swatches under each name show its palette. Scale, background and *mirror all* are above the picture.
7. **Reference image.** *Choose File* under *Reference image* puts a drawing or photo *beneath* the grid. Opacity, scale, x / y offset (in grid cells), show/hide, and *lock aspect ratio* (untick it to get a separate vertical scale). Alt+drag on the grid moves the image. Adding or removing rows or columns on the top or left keeps the image lined up with your pixels. The *sprite opacity* slider under the grid lets the image show through the paint. Painting never changes the image, and it is never exported.
8. **Export.** The **Export** box always shows the current sprite in the same layout as the game source:

   ```js
   const dwarfRows = [ "…", … ];
   const dwarfPal = { h: "#3e3028", … };
   pixelSprite("dwarf", dwarfRows, dwarfPal);
   ```

   Press *Copy JS*. Key letters and their order are kept exactly, so an unedited sprite exports identically to the source. Use the name box at the top to rename it (the const names follow).
9. **Your work is saved** in this browser (localStorage) as you go, so a reload brings back all tabs, the palette, and the reference image (if small enough for the browser to keep).

## Refreshing the sprite list

```
python3 tools/character-designer/extract_sprites.py
```

This runs the story files once in a sandbox (`extract_sprites.js`, needs `node`) and records every `pixelSprite` call, including sprites whose rows are made by code (turnips, beetles, orcs…). It writes `sprites.json` and `sprites.js` (the same list as a script, so the page also works from disk, where browsers refuse to `fetch` a JSON file). Sprites that share a name but differ get the file as a suffix (`frog@200-mushroom-home`). The note about `LV.mushHome` timing out is harmless: no sprite is made after that point.

## Testing

- `node tools/character-designer/test-roundtrip.js` reads and writes every sprite in `sprites.json` and checks the output is identical (rows, palette values, key order), and that the dwarf as written in `game/010-settings.js` parses.
- `node tests/designer-char.js` (needs Playwright) drives the page in headless Chromium: import, export, paint, undo, resize, palette, compare, reference image, reload, and no console errors.

## Limits

- Import reads literals only. Rows that are computed (`rows.map(...)`, `turnipRows(...)`) can't be pasted; use the sprite list, which has the computed result.
- The tool writes the sprite out but doesn't change `game/*.js`: paste the export where you want it.
- The reference image is kept in localStorage only if it fits (a few MB at most); otherwise only its settings are.
