# Training your own voices (for later)

Not set up yet. This is the plan for when there's time.

## What to record

- **Use a ready-made reading list, not your own.** Piper Recording Studio
  (github.com/rhasspy/piper-recording-studio) runs in the browser, shows one sentence at a time, and
  saves each clip with its text in the format Piper training expects. Its sentences cover all the
  sounds of English, which a random script won't.
- **How much:** about 300–500 sentences (roughly 30–60 minutes of audio). More is better.
- **Add your own lines at the end:** a few dozen game lines read in character help the voice sound
  right for Hill Dwarf. (`make_voices.py`'s `find_lines()` already lists every line by speaker.)
- **Sound:** a quiet room, the same mic and distance every session, no music, no echo. Read naturally
  and steadily. Don't rush.

## One voice per character

Each character voice is its own recording set and its own trained model. Reading 400 sentences as a
gruff dwarf and 400 more as a squeaky turnip gives two voices. Stay in character for the whole set,
or the voice will drift. The pitch and effect presets in `EFFECTS` still work on top of a trained
voice, so one good "character actor" voice can cover several small parts.

## Training

Start from an existing medium voice (fine-tuning) instead of from scratch: hours instead of days.
It needs an NVIDIA graphics card, which this Mac doesn't have, so use a cloud machine (Google Colab
or a rented GPU). Piper's training guide is in github.com/OHF-Voice/piper1-gpl. The result is an
`.onnx` + `.onnx.json` pair: drop it in `voice/models/`, add it to `VOICE_INFO` for the credits, and
use it in `CAST` like any other voice.

Only train on voices whose owner has agreed to it.
