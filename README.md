# Hill Dwarf

A point-and-click adventure for the dungeon synth album *Hill Dwarf*, one chapter per song. Built on `../point-and-click-kit` (see GUIDE.md).

- Open **`game.html`** to play. Keep the `game/music/` and `game/voice/` folders next to it: the songs and voices load from there.
- After changing anything in `game/`, run `python3 build.py`.
- Chapters, title cards and music: `game/015-chapters.js`. Chapter I is `020-tavern.js`; chapters II–XVIII are `030-…` to `190-…`, one plain room each made with `chapterRoom()`.
- Test Chapter I: `python3 build.py && python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/run "$(cat tests/play.js)"`

## Voices

Every line is recorded ahead of time with Piper (open-source, offline). After adding or changing dialogue:

    voice/.venv/bin/python voice/make_voices.py   # records only new or changed lines into game/voice/
    python3 build.py

Characters are cast in `CAST` at the top of `voice/make_voices.py`. Lines without a recording use the browser's voices. Licenses and the credits the voices need: `voice/CREDITS.md`.
First-time setup: `python3 -m venv voice/.venv && voice/.venv/bin/pip install piper-tts`, then download the models listed in CREDITS.md into `voice/models/`.
The recorder also needs `ffmpeg` on the PATH. Without Homebrew: `voice/.venv/bin/pip install imageio-ffmpeg`, link its binary to `voice/.venv/bin/ffmpeg`, and run the recorder with `PATH="$PWD/voice/.venv/bin:$PATH"`. The models download with `voice/.venv/bin/python -m piper.download_voices --data-dir voice/models <name> …`.

## Timing scenes to the music

`tools/song_maps.py` (needs librosa, installed in `voice/.venv`) maps every song's beats, hits, swells, sections and energy into `game/006-song-maps.js`, and lists the timings in `game/music/MAPS.md`. Rerun it if a song changes:

    voice/.venv/bin/python tools/song_maps.py && python3 build.py

Rooms react with `L.onBeat`, `L.onHit`, `L.onRise`, `L.onSection`, `L.cues = [[seconds, fn]]`, and can read `SONG.energy` in `L.update` (details at the top of the song-events part of `game/015-chapters.js`). In the game, Shift+M shows where the song is.

## Debug view

Add `#debug` to the address (or press Shift+D) for the debug panel: story checkpoints, any room or chapter, add items, and a Skip section (skip title cards, skip all talk, fast walk, jump around inside the current song). Esc skips the current conversation. Arrow keys or h/j/k/l walk the dwarf (hold two for diagonals).

## The 3D dwarf (Blender)

"Dwarf: 3D" in the menu swaps the drawing for a 3D model. The model is made in Blender:

    blender -b --factory-startup -P tools/blender/make_dwarf.py   # builds art-src/dwarf.blend, renders a turnaround, exports
    python3 build.py

Or edit `art-src/dwarf.blend` in Blender yourself (each mesh has a `part` property; `pivot_*` empties mark where legs, head, arm and staff turn), then export:

    blender -b art-src/dwarf.blend -P tools/blender/export_model.py -- game/017-dwarf-model.js DWARF_MODEL
    python3 build.py
