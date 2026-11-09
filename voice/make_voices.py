"""Records every spoken line in the game with Piper (open-source, offline text-to-speech).

Finds each ["Speaker", "line"] in game/*.js, speaks it in that character's voice, levels every
clip to the same loudness, and saves it as game/voice/<id>.mp3. It also writes
game/005-voice-lines.js, the list the game checks before playing a clip. Lines with no clip
(new ones, or ones built from code) fall back to the browser's own voices.

Only new or changed lines are recorded, so it's quick to run again after editing dialogue:

    voice/.venv/bin/python voice/make_voices.py
    python3 build.py

Voices (all free to use; see voice/CREDITS.md):
"""
import json
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from piper import PiperVoice, SynthesisConfig

ROOT = Path(__file__).resolve().parent.parent
MODELS = ROOT / "voice" / "models"
OUT = ROOT / "game" / "voice"
LOUDNESS = -20  # LUFS. Every clip ends up this loud; the music is set to sit under it.

# Speaker name in the dialogue -> (Piper voice, pitch shift in semitones, speed: >1 is slower, extra ffmpeg filter)
CAST = {
    "": ("en_US-norman-medium", 0, 1.05, None),                       # the narrator
    "Dwarf": ("en_GB-northern_english_male-medium", -2, 1.05, None),
    "Sir Wendeline": ("en_GB-cori-medium", 0, 1.0, None),
    "Orrin": ("en_US-john-medium", -1, 1.15, None),
    "Old Moss": ("en_US-joe-medium", -3, 1.1, None),
    "Ice elf": ("en_GB-alba-medium", 3, 1.3, "aecho=0.8:0.7:60:0.3"),
    "Princess": ("en_GB-southern_english_female-low", 0, 1.05, None),
    "Raccoon bandit": ("en_US-joe-medium", 5, 0.9, None),
    "Turnip": ("en_GB-alba-medium", 7, 0.85, None),
    "Beetle": ("en_GB-northern_english_male-medium", -7, 1.3, None),
    "Lost soul": ("en_GB-cori-medium", 2, 1.2, "aecho=0.8:0.8:120|240:0.4|0.25"),
    "Villager": ("en_US-john-medium", 1, 1.0, None),
    "Green King": ("en_US-norman-medium", -3, 1.1, None),
    "The bride": ("en_GB-southern_english_female-low", 2, 1.0, None),
}


def clean(text):
    """The same clean-up the game does before speaking a line."""
    return re.sub(r"\(.*?\)", "", text).replace("*", "").strip()


def line_id(speaker, words):
    """FNV-1a hash of 'speaker|words' (UTF-8). The game works out the same id."""
    h = 0x811C9DC5
    for b in (speaker + "|" + words).encode("utf-8"):
        h = ((h ^ b) * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def js_string(s):
    return json.loads('"' + s.replace("\\'", "'") + '"')


def find_lines():
    lines = set()
    pair = re.compile(r'\[\s*"((?:[^"\\]|\\.)*)"\s*,\s*"((?:[^"\\]|\\.)*)"\s*\]')
    for f in sorted((ROOT / "game").glob("*.js")):
        src = f.read_text()
        for m in pair.finditer(src):
            speaker, text = js_string(m.group(1)), js_string(m.group(2))
            if speaker in CAST and re.search(r"[A-Za-z]", clean(text)):  # "..." stays silent
                lines.add((speaker, clean(text)))
        # Picking something up: take("id") says "<item name>! It goes in your item drawer."
        if f.name.endswith("settings.js"):
            for name in re.findall(r'^\s*\w+: \["[^"]*", "([^"]+)"\],', src, re.M):
                lines.add(("", name + "! It goes in your item drawer."))
    return lines


def main():
    OUT.mkdir(exist_ok=True)
    lines = find_lines()
    voices = {}
    made = 0
    with tempfile.TemporaryDirectory() as tmp:
        for speaker, words in sorted(lines):
            out = OUT / (line_id(speaker, words) + ".mp3")
            if out.exists():
                continue
            model, semis, speed, extra = CAST[speaker]
            if model not in voices:
                voices[model] = PiperVoice.load(str(MODELS / (model + ".onnx")))
            voice = voices[model]
            wav = Path(tmp) / "line.wav"
            with wave.open(str(wav), "wb") as w:
                voice.synthesize_wav(words, w, syn_config=SynthesisConfig(length_scale=speed))
            rate = voice.config.sample_rate
            f = 2 ** (semis / 12)
            filters = [f"asetrate={rate * f:.0f}", f"aresample={rate}", f"atempo={1 / f:.4f}"] if semis else []
            if extra:
                filters.append(extra)
            filters.append(f"loudnorm=I={LOUDNESS}:TP=-1.5:LRA=11")
            subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(wav), "-af", ",".join(filters),
                            "-ac", "1", "-ar", "22050", "-codec:a", "libmp3lame", "-b:a", "48k", str(out)], check=True)
            made += 1
            print(f"  {speaker or 'Narrator'}: {words[:60]}")

    keep = {line_id(s, w) for s, w in lines}
    stale = [p for p in OUT.glob("*.mp3") if p.stem not in keep]
    for p in stale:
        p.unlink()
    (ROOT / "game" / "005-voice-lines.js").write_text(
        "// 005-voice-lines.js: written by voice/make_voices.py. Which lines have a recorded clip in game/voice/.\n"
        "const VOICE_LINES = new Set(" + json.dumps(sorted(keep)) + ");\n")
    print(f"{len(lines)} lines: {made} recorded now, {len(stale)} old clips removed.")


if __name__ == "__main__":
    sys.exit(main())
