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
