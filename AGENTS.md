# Hill Dwarf: rules for coding assistants

Shared by Claude Code (`CLAUDE.md`) and Gemini CLI (`GEMINI.md`). Both point here, so change the rules in this file only.

## What this is

A point-and-click adventure for the dungeon synth album *Hill Dwarf* and its EP *Wayward Wanderings on the Merchants' Highway*: one chapter per song, 18 chapters. Built on the point-and-click kit. **Read `GUIDE.md` before making rooms or dialogue**, then look at `game/`.

## Where things are

- `game/`: the story. Files are joined in name order.
  - `010-settings.js`: title, cast, items, combos, checkpoints, `loadArt()`.
  - `015-chapters.js`: chapter titles, music loudness, title cards.
  - `020-tavern.js` is Chapter I. `030-…` to `190-…` are Chapters II–XVIII, one file each.
  - `005-voice-lines.js`: **written by `voice/make_voices.py`. Never edit it by hand.**
  - `art/`, `music/` (NN.mp3 per chapter), `voice/` (recorded clips).
- `engine/`: the shared engine. Leave it alone unless the task is to change how the engine works.
- `tools/character-designer/` and `tools/scene-designer/`: browser tools (open the `index.html` in each; see their READMEs). The scene designer drives `game.html` through `engine/designer.js` (it does nothing in the normal game). `build.py` puts a `// ==== game/xxx.js ====` line before each file for it; keep that.
- `game.html`: **built output. Never edit it.** Regenerate it with `build.py`.

## Every time you change something

1. Edit files in `game/` (or `engine/`, `template.html`).
2. If you added or changed dialogue: `voice/.venv/bin/python voice/make_voices.py`
3. `python3 build.py`
4. Test Chapter I:
   `CDP_PORT=$((9400 + RANDOM % 500)) python3 tests/cdp.py "file://$PWD/game.html#shot=tavern" tests/out/run-$RANDOM "$(cat tests/play.js)"`

   Always give each test run its own random `CDP_PORT`, as above. Another session may be testing at the same time, and on the shared default port the two runs drive the same browser: you get the other session's chapter, odd errors, or empty results. (`cdp.py` already gives each run its own throwaway browser profile, so the port is the only thing you need to vary.)

5. If dialogue changed and it's on `main`: update the Google Doc of all dialogue (the author edits the
   script there). Edit the same doc in place, and bring in the author's own edits from it first. How:
   `tools/dialogue_doc/README.md`.

## Working alongside another assistant

Claude Code and Gemini both work in this project, sometimes at the same time.

- Each session works in its own folder (a git worktree), never two in the same folder. `~/Code/DowagerCode/hill-dwarf` is the main one; `~/Code/DowagerCode/hill-dwarf-2` is the second. If another session's changes show up in your `git status`, you're sharing a folder: stop and say so.
- To make another folder: `git worktree add ../hill-dwarf-N -b <branch>`, then link the voice tools git doesn't track: `ln -s ~/Code/DowagerCode/hill-dwarf/voice/.venv ../hill-dwarf-N/voice/.venv` (and the same for `voice/models`). Remove it when done with `git worktree remove ../hill-dwarf-N`.
- A branch can only be checked out in one folder at a time. Merge finished work into `main`; if `game.html` conflicts, don't fix it by hand, just run `python3 build.py` again.
- Work on your own git branch. Commit small, finished steps with clear messages.
- Stick to the chapter files your task is about. Don't reformat or tidy files you weren't asked to touch.
- `010-settings.js`, `015-chapters.js` and `005-voice-lines.js` are shared by every chapter. Change them only when the task needs it, and say so in your commit message.
- Before starting, run `git status` and `git log --oneline -5` to see what changed since you last looked.

## Style

- Plain, short lines of dialogue. The narrator speaker is `""`.
- Every new speaker needs a voice in `CAST` (`voice/make_voices.py`) and in `010-settings.js`.
- Add a `CHECKPOINTS` entry for each room before and after its puzzle.
- When the dwarf comes back to a room after solving its puzzle, the room should look different, and it should have a small optional bonus to play with. Use `solvedRoom()` in `017-scene-helpers.js` (it sets `S.flags.back_<room>`), and add a checkpoint for the return visit.
