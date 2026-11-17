"""Records every spoken line in the game with Piper (open-source, offline text-to-speech).

Finds each ["Speaker", "line"] in game/*.js, speaks it in that character's voice, levels every
clip to the same loudness, and saves it as game/voice/<id>.mp3. It also writes
game/005-voice-lines.js, the list the game checks before playing a clip. Lines with no clip
(new ones, or ones built from code) fall back to the browser's own voices.

Only new or changed lines are recorded, so it's quick to run again after editing dialogue:

    voice/.venv/bin/python voice/make_voices.py
    python3 build.py

It also writes the voice credits (voice/CREDITS.md, and VOICE_CREDITS for the game's credits screen),
listing each voice with the characters that actually speak with it.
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

# Ready-made sound effects for CAST. Use a name ("ghost"), join several with "+" ("radio+cave"),
# or write any ffmpeg audio filter by hand. Hear them all with: voice/try_voice.py --effects
EFFECTS = {
    "echo": "aecho=0.8:0.7:60:0.3",                      # a little ring, like an icy room
    "cave": "aecho=0.8:0.85:90|180|300:0.45|0.3|0.2",    # deep, rocky echo
    "hall": "aecho=0.8:0.9:400|800:0.25|0.12",           # huge stone hall, for giants and gods
    "ghost": "aecho=0.8:0.8:120|240:0.4|0.25",           # faraway, hollow
    "quaver": "vibrato=f=5.5:d=0.25",                    # old and thin
    "tremble": "tremolo=f=7:d=0.4",                      # scared, or very cold
    "whisper": "afftfilt=real='hypot(re,im)*cos((random(0)*2-1)*2*3.14)':imag='hypot(re,im)*sin((random(1)*2-1)*2*3.14)':win_size=128:overlap=0.8",
    "robot": "afftfilt=real='hypot(re,im)*sin(0)':imag='hypot(re,im)*cos(0)':win_size=512:overlap=0.75",  # flat, buzzing: golems, clockwork
    "radio": "highpass=f=400,lowpass=f=3200",            # thin and small, like through a horn or a wall
    "muffled": "lowpass=f=700",                          # underwater, inside a jar, behind a door
    "swarm": "chorus=0.5:0.9:50|60|40:0.4|0.32|0.3:0.25|0.4|0.3:2|2.3|1.3",   # many voices at once
    "magic": "flanger=delay=3:depth=4:speed=0.3",        # shimmering, enchanted
    "crunchy": "acrusher=bits=8:mode=log:aa=1",          # gravelly, broken
}


def effect_filter(extra):
    """Turns "radio+cave" into the ffmpeg filters for each named effect (other text is used as-is)."""
    return ",".join(EFFECTS.get(part.strip(), part.strip()) for part in extra.split("+")) if extra else None


# Speaker name in the dialogue -> (Piper voice, pitch shift in semitones, speed: >1 is slower, effect from EFFECTS or an ffmpeg filter)
# Changing a speaker's recipe here re-records all of that speaker's lines next run.
CAST = {
    "": ("en_GB-northern_english_male-medium", -1, 1.05, None),       # the narrator: the dwarf's voice, 1 up (Norman stuttered)
    "Dwarf": ("en_GB-northern_english_male-medium", -2, 1.05, None),
    "Sir Wendeline": ("en_GB-cori-medium", 0, 1.0, None),
    "Orrin": ("en_US-john-medium", -1, 1.15, None),
    "Old Moss": ("en_US-joe-medium", -3, 1.1, None),
    "Ice elf": ("en_GB-alba-medium", 3, 1.3, "aecho=0.8:0.7:60:0.3"),
    "Princess": ("en_GB-southern_english_female-low", 0, 1.05, None),
    "Nevira": ("en_GB-southern_english_female-low", 0, 1.05, None),
    "Raccoon bandit": ("en_US-joe-medium", 5, 0.9, None),
    "Turnip": ("en_GB-alba-medium", 7, 0.85, None),
    "Beetle": ("en_GB-northern_english_male-medium", -7, 1.3, None),
    "Lost soul": ("en_GB-cori-medium", 2, 1.2, "aecho=0.8:0.8:120|240:0.4|0.25"),
    "Villager": ("en_US-john-medium", 1, 1.0, None),
    "Peddler": ("en_GB-northern_english_male-medium", 4, 0.8, None),   # oily and quick
    "Green King": ("en_US-norman-medium", -3, 1.1, None),
    "The bride": ("en_GB-southern_english_female-low", 2, 1.0, None),
    "Master Thistlebone": ("en_US-norman-medium", 4, 1.2, "vibrato=f=5.5:d=0.25"),   # old, thin, quavering
    "Frog": ("en_US-john-medium", 6, 0.85, "radio"),                 # small, quick, a bit croaky
    "Nymph": ("en_GB-alba-medium", 2, 1.0, "magic"),            # light and shimmering
    "Satyr": ("en_US-joe-medium", 1, 0.95, "vibrato=f=6:d=0.12"),   # a little goatish bleat
    "Orc": ("en_US-joe-medium", -6, 1.25, "crunchy"),               # a bog orc: low, slow, gravelly
    "Big orc": ("en_US-norman-medium", -9, 1.35, "crunchy"),        # the big one: lower and slower still
    "Wulfric": ("en_US-joe-medium", 2, 0.9, "radio"),                # Wulfric the Loud, on the Balefire Wireless: quick, bright, tinny
    "Squirrel": ("en_GB-alba-medium", 6, 0.8, None),                 # the red squirrel on the bracket tree: small, quick, cross
}


# Where each voice comes from, for the credits. Only voices that allow commercial use.
VOICE_INFO = {
    "en_US-norman-medium": ("Norman", "Bryce Beattie, from public-domain LibriVox recordings", "Public domain"),
    "en_GB-northern_english_male-medium": ("Northern English Male", "Crowdsourced UK and Ireland English Dialect speech data set (Google, OpenSLR 83)", "CC BY-SA 4.0"),
    "en_GB-cori-medium": ("Cori", "Bryce Beattie, from public-domain LibriVox recordings", "Public domain"),
    "en_US-john-medium": ("John", "Bryce Beattie, from public-domain LibriVox recordings", "Public domain"),
    "en_US-joe-medium": ("Joe", "OHF-Voice voice datasets", "CC0"),
    "en_GB-alba-medium": ("Alba", "University of Edinburgh DataShare (datashare.ed.ac.uk/handle/10283/3270)", "CC BY 4.0"),
    "en_GB-southern_english_female-low": ("Southern English Female", "Crowdsourced UK and Ireland English Dialect speech data set (Google, OpenSLR 83)", "CC BY-SA 4.0"),
}


def write_credits(lines):
    """Credits for the voices actually used, each with the characters that speak with it."""
    used = {}
    for speaker, _ in lines:
        used.setdefault(CAST[speaker][0], set()).add(speaker or "Narrator")
    order = list(CAST)
    credits = []
    for model in VOICE_INFO:
        if model not in used:
            continue
        name, source, lic = VOICE_INFO[model]
        chars = sorted(used[model], key=lambda c: order.index("" if c == "Narrator" else c))
        credits.append({"voice": name, "model": model, "characters": chars, "source": source, "license": lic})
    md = ["# Voice credits", "",
          "Written by `voice/make_voices.py`. Dialogue is spoken by [Piper](https://github.com/OHF-Voice/piper1-gpl), "
          "an open-source text-to-speech engine, with voices from [rhasspy/piper-voices](https://huggingface.co/rhasspy/piper-voices). "
          "Only voices that allow commercial use were picked. Voices nobody speaks with are left out.", "",
          "| Characters | Voice | From | License |", "|---|---|---|---|"]
    md += [f"| {', '.join(c['characters'])} | {c['voice']} (`{c['model']}`) | {c['source']} | {c['license']} |" for c in credits]
    md += ["", "The CC BY and CC BY-SA voices need this credit wherever the game is shared. The game shows it on its credits screen."]
    (ROOT / "voice" / "CREDITS.md").write_text("\n".join(md) + "\n")
    return credits


def clean(text):
    """The same clean-up the game does before speaking a line."""
    return re.sub(r"\(.*?\)", "", text).replace("*", "").strip()


# Bump this when spoken() or SAY changes: lines they rewrite are then recorded again (see main()).
TEXT_RULES = 6

# Words the voice gets wrong, and what it is given instead. Left: a pattern for the word as written
# (any capitals). Right: another spelling, or the exact sounds in [[ ]] (IPA, as Piper reads them).
# A third part, if there, names the voices (or speakers) the rule is for; put it above the rule for
# everyone else. Each voice has its own quirks, found by ear:
#   Norman  turns a last "uh" into "er" and blurs "ah-kah", so Akalea ends in an open "a" and starts "ock".
#   Alba    says Akalea best with Norman's sounds too.
#   Joe     is the only voice that reads "drawer" right unaided; it runs "sateer" together better than "sahteer".
#   The rest say "draw" for "drawer" (unless a vowel follows). Norman wants "draw-er", John "draw-uh", and
#           the British voices "droor". They all say Akalea well from the plain sounds.
# The voice spells out anything with no vowels ("Hm" comes out as "aitch em"), so those are all here.
# To check a word: voice/.venv/bin/python -c "import sys; sys.path.insert(0,'voice'); import make_voices as m; print(m.spoken('Hm. Akalea.', 'Nymph'))"
NORMAN, ALBA, JOE, JOHN = "en_US-norman-medium", "en_GB-alba-medium", "en_US-joe-medium", "en_US-john-medium"
SAY = [
    (r"Akalea's", "[[ ˌɒkəlˈeɪjʌz ]]", {NORMAN, ALBA}),   # ah-kah-LAY-uh (not "a-KAY-lee-a")
    (r"Akalea", "[[ ˌɒkəlˈeɪa ]]", {NORMAN, ALBA}),
    (r"Akalea's", "[[ ɑːkɑːlˈeɪəz ]]"),
    (r"Akalea", "[[ ɑːkɑːlˈeɪə ]]"),
    (r"Satyr", "sateer", {JOE}),              # sah-TEER (not "SAT-er")
    (r"Satyrs", "sateers", {JOE}),
    (r"Satyr's", "sateer's", {JOE}),
    (r"Satyr", "[[ sætˈɪə ]]", {""}),        # the narrator (Northern English Male, 1 up): sa-TEER
    (r"Satyrs", "[[ sætˈɪəz ]]", {""}),
    (r"Satyr's", "[[ sætˈɪəz ]]", {""}),
    (r"Satyr", "sahteer"),
    (r"Satyrs", "sahteers"),
    (r"Satyr's", "sahteer's"),
    (r"drawers?", None, {JOE}),               # None: leave the word as written
    (r"drawer", "draw-er", {NORMAN}),
    (r"drawers", "draw-ers", {NORMAN}),
    (r"drawer", "[[ dɹˈɔːə ]]", {JOHN}),      # "draw-uh"
    (r"drawers", "[[ dɹˈɔːəz ]]", {JOHN}),
    (r"drawer", "[[ dɹˈɔːɹ ]]"),              # the British voices: "droor"
    (r"drawers", "[[ dɹˈɔːɹz ]]"),
    (r"stalagmite", "stuhlagmite", {NORMAN}),       # stuh-LAG-mite (Norman says STAL-ag-mite; hyphens make him stutter)
    (r"stalagmites", "stuhlagmites", {NORMAN}),
    (r"Tink", "Ring", {NORMAN}),                    # "Tink." makes Norman stutter on the next words
    (r"winds", "whinds"),                   # the path winds, like a clock (not the breeze); "wind" is always the breeze
    (r"Hm", "Hmm"),                           # "Hmm" is read as a hum; "Hm" is spelled out
    (r"Hm{3,}", "[[ hˈəmː ]]"),               # a long hum
    (r"Hmph", "Humph"),
    (r"Hs{2,}", "Hiss"),
    (r"Mm+", "[[ mmmmmmmm ]]"),               # a closed-mouth hum. With a vowel in front it sounds like the letter M;
                                              # length marks (mː) come out as a vowel too, so the m is repeated
    (r"Mm+f", "[[ ˈəmf ]]"),
    (r"Br{2,}", "[[ bɹːɹ ]]"),
    (r"Shh+|Ssh", "[[ ʃːʃ ]]"),
    (r"Rr+ip", "Rip"),
    (r"Fwee+", "[[ fwˈiː ]]"),
    (r"sc(?=\.\.\.)", "[[ sk ]]"),            # "a spare sc..." (scarf, cut short)
]


def spoken(words, speaker=None):
    """What the voice is given to read. SHOUTED words are spelled out letter by letter (or mangled) by the
    voice, so they go in as ordinary lower-case words; words in SAY are swapped for a spelling or sounds
    it reads properly. The clip is still filed under the line as written."""
    out = re.sub(r"\b[A-Z][A-Z']*[A-Z]\b", lambda m: m.group(0).lower(), words)
    out = re.sub(r"\bi\b", "I", out)                                    # I, I'm, I'll
    out = re.sub(r"(^|[.!?]\s+)([a-z])", lambda m: m.group(1) + m.group(2).upper(), out)   # sentence starts
    voice = CAST[speaker][0] if speaker in CAST else None
    done = []                                 # words a rule has already dealt with: later rules leave them be
    for word, say, *who in SAY:
        if who and speaker not in who[0] and voice not in who[0]:
            continue
        if say is None:
            done.append(word)
            continue
        if any(re.fullmatch(d, re.sub(r"\\|\?", "", word), re.I) for d in done):
            continue
        out = re.sub(r"(?<![\w'\[])(?:" + word + r")(?![\w'])", say, out, flags=re.I)
    # A mark straight after exact sounds goes inside the brackets. Left outside, the voice says "!" as the
    # word "exclamation" and drops any other mark, so the pause is lost.
    out = re.sub(r"\s*\]\]([.,!?;:]+)", r"\1 ]]", out)
    return out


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
        # Coming back to a room: the game says "Back in the <room name>." (engine/runtime.js), so every
        # room's name is recorded too. Otherwise the browser's own voice reads it, much more quietly.
        names = re.findall(r'\bnewLevel\(\s*"\w+"\s*,\s*"([^"]+)"', src)
        names += re.findall(r'^(?:chapterRoom|approachScene)\("\w+",\s*\{\s*(?:ch: \d+,\s*)?name: "([^"]+)"', src, re.M)
        names += re.findall(r'^fogScreen\(\d+,\s*"\w+",\s*"([^"]+)"', src, re.M)
        for name in names:
            lines.add(("", "Back in the " + re.sub(r"^The ", "", name) + "."))
        # Items: ITEMS = {...} in the settings, and Object.assign(ITEMS, {...}) in the chapters. Picking one
        # up, take("id") says "<item name>! It goes in your item drawer."; using it on the wrong thing says
        # "The <item name> doesn't work there."
        for block in re.findall(r'\bITEMS(?: = |, )\{(.*?)\}', src, re.S):
            for name in re.findall(r'\w+: \["[^"]*", "([^"]+)"\]', block):
                lines.add(("", name + "! It goes in your item drawer."))
                lines.add(("", "The " + name.lower() + " doesn't work there."))
    return lines


def main():
    OUT.mkdir(exist_ok=True)
    lines = find_lines()
    # Each speaker's recipe from last time. A speaker whose recipe changed gets all their lines re-recorded.
    recipes_file = ROOT / "voice" / "recipes.json"
    recipes = {s or "Narrator": list(r) for s, r in CAST.items()}
    old = json.loads(recipes_file.read_text()) if recipes_file.exists() else recipes
    changed = {s for s in CAST if old.get(s or "Narrator") != recipes[s or "Narrator"]}
    respeak = old.get("_text", 1) != TEXT_RULES   # the reading rules changed: redo the lines they rewrite
    recipes["_text"] = TEXT_RULES
    voices = {}
    made = 0
    with tempfile.TemporaryDirectory() as tmp:
        for speaker, words in sorted(lines):
            out = OUT / (line_id(speaker, words) + ".mp3")
            if out.exists() and speaker not in changed and not (respeak and spoken(words, speaker) != words):
                continue
            model, semis, speed, extra = CAST[speaker]
            if model not in voices:
                voices[model] = PiperVoice.load(str(MODELS / (model + ".onnx")))
            voice = voices[model]
            wav = Path(tmp) / "line.wav"
            with wave.open(str(wav), "wb") as w:
                voice.synthesize_wav(spoken(words, speaker), w, syn_config=SynthesisConfig(length_scale=speed))
            rate = voice.config.sample_rate
            f = 2 ** (semis / 12)
            filters = [f"asetrate={rate * f:.0f}", f"aresample={rate}", f"atempo={1 / f:.4f}"] if semis else []
            if extra:
                filters.append(effect_filter(extra))
            filters.append(f"loudnorm=I={LOUDNESS}:TP=-1.5:LRA=11")
            subprocess.run(["ffmpeg", "-nostdin", "-loglevel", "error", "-y", "-i", str(wav), "-af", ",".join(filters),
                            "-ac", "1", "-ar", "22050", "-codec:a", "libmp3lame", "-b:a", "48k", str(out)], check=True)
            made += 1
            print(f"  {speaker or 'Narrator'}: {words[:60]}")

    keep = {line_id(s, w) for s, w in lines}
    stale = [p for p in OUT.glob("*.mp3") if p.stem not in keep]
    for p in stale:
        p.unlink()
    recipes_file.write_text(json.dumps(recipes, indent=1) + "\n")
    credits = write_credits(lines)
    (ROOT / "game" / "005-voice-lines.js").write_text(
        "// 005-voice-lines.js: written by voice/make_voices.py. Which lines have a recorded clip in game/voice/,\n"
        "// and the voice credits (each voice with the characters that speak with it).\n"
        "const VOICE_LINES = new Set(" + json.dumps(sorted(keep)) + ");\n"
        "const VOICE_CREDITS = " + json.dumps(credits, indent=1) + ";\n")
    print(f"{len(lines)} lines: {made} recorded now, {len(stale)} old clips removed.")


if __name__ == "__main__":
    sys.exit(main())
