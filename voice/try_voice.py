"""Try out a voice recipe before giving it to a character. Nothing in the game changes.

    voice/try_voice.py --voices                       hear every voice you have, plain
    voice/try_voice.py --effects                      hear every effect in EFFECTS
    voice/try_voice.py --cast "Orrin"                 hear a character from CAST
    voice/try_voice.py en_US-joe-medium -6 1.25 cave  try a recipe: voice, pitch, speed, effect
    voice/try_voice.py ... --say "Who goes there?"    pick the words

Run it like make_voices.py: PATH="$PWD/voice/.venv/bin:$PATH" voice/.venv/bin/python voice/try_voice.py ...
Clips are also saved in voice/tries/ (not part of the game) so you can play them again.
When you like a recipe, copy it into CAST in make_voices.py, e.g. "Cave troll": ("en_US-joe-medium", -6, 1.25, "cave").
"""
import argparse
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

from piper import PiperVoice, SynthesisConfig

from make_voices import CAST, EFFECTS, MODELS, effect_filter

TRIES = Path(__file__).resolve().parent / "tries"
SAY = "Halt, traveller! None may cross the bridge without paying the toll."


def speak(model, semis, speed, extra, words, name):
    voice = PiperVoice.load(str(MODELS / (model + ".onnx")))
    with tempfile.TemporaryDirectory() as tmp:
        wav = Path(tmp) / "line.wav"
        with wave.open(str(wav), "wb") as w:
            voice.synthesize_wav(words, w, syn_config=SynthesisConfig(length_scale=speed))
        rate = voice.config.sample_rate
        f = 2 ** (semis / 12)
        filters = [f"asetrate={rate * f:.0f}", f"aresample={rate}", f"atempo={1 / f:.4f}"] if semis else []
        if extra:
            filters.append(effect_filter(extra))
        filters.append("loudnorm=I=-20:TP=-1.5:LRA=11")
        out = TRIES / (re.sub(r"[^\w+-]+", "_", name) + ".mp3")
        subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(wav), "-af", ",".join(filters),
                        "-ac", "1", "-codec:a", "libmp3lame", "-b:a", "64k", str(out)], check=True)
    print(f"  {name}:  (\"{model}\", {semis}, {speed}, {extra!r})")
    subprocess.run(["afplay", str(out)])


def main():
    a = argparse.ArgumentParser(description="Try out a voice recipe.")
    a.add_argument("recipe", nargs="*", help="voice [pitch] [speed] [effect]")
    a.add_argument("--say", default=SAY, help="the words to speak")
    a.add_argument("--voices", action="store_true", help="hear every voice in voice/models")
    a.add_argument("--effects", action="store_true", help="hear every effect")
    a.add_argument("--cast", help="hear a character from CAST (\"Narrator\" for the narrator)")
    args = a.parse_args()
    TRIES.mkdir(exist_ok=True)

    if args.voices:
        for m in sorted(p.stem for p in MODELS.glob("*.onnx")):
            speak(m, 0, 1.0, None, args.say, m)
    elif args.effects:
        model = args.recipe[0] if args.recipe else "en_US-joe-medium"
        for name in EFFECTS:
            speak(model, 0, 1.0, name, args.say, name)
    elif args.cast is not None:
        key = "" if args.cast == "Narrator" else args.cast
        if key not in CAST:
            sys.exit(f"No \"{args.cast}\" in CAST. Characters: Narrator, " + ", ".join(c for c in CAST if c))
        speak(*CAST[key], args.say, args.cast)
    elif args.recipe:
        r = args.recipe
        model = r[0]
        if not (MODELS / (model + ".onnx")).exists():
            sys.exit(f"No voice \"{model}\". You have: " + ", ".join(sorted(p.stem for p in MODELS.glob("*.onnx"))))
        semis = float(r[1]) if len(r) > 1 else 0
        speed = float(r[2]) if len(r) > 2 else 1.0
        extra = r[3] if len(r) > 3 else None
        speak(model, semis, speed, extra, args.say, "_".join(r))
    else:
        a.print_help()


if __name__ == "__main__":
    main()
