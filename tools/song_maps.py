"""Makes an event map of every song, so scenes can change in time with the music.

For each game/music/NN.mp3 it finds:
  beats     the beat grid (and tempo)
  energy    how loud the song is over time, 0-1, four values a second
  hits      the strongest attacks (big notes, drum hits)
  rises     moments where the song swells up
  sections  where the music changes character, each marked quiet / middle / loud

Writes game/006-song-maps.js (read by the game) and game/music/MAPS.md (to read yourself).

    voice/.venv/bin/python tools/song_maps.py      # needs librosa (in voice/.venv)
    python3 build.py
"""
import json
from pathlib import Path

import librosa
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
MUSIC = ROOT / "game" / "music"
SR, HOP = 22050, 512
FPS = SR / HOP  # analysis frames per second


def chapter_titles():
    src = (ROOT / "game" / "015-chapters.js").read_text()
    block = src[src.index("const CHAPTERS = ["):src.index("];", src.index("const CHAPTERS = ["))]
    return [line.strip().rstrip(",").strip('"') for line in block.splitlines()[1:] if line.strip().startswith('"')]


def smooth(x, n):
    return np.convolve(x, np.ones(n) / n, mode="same") if n > 1 else x


def analyse(path):
    y, _ = librosa.load(str(path), sr=SR, mono=True)
    dur = len(y) / SR
    onset = librosa.onset.onset_strength(y=y, sr=SR, hop_length=HOP)

    # Beats and tempo.
    tempo, beat_frames = librosa.beat.beat_track(onset_envelope=onset, sr=SR, hop_length=HOP)
    beats = librosa.frames_to_time(beat_frames, sr=SR, hop_length=HOP)

    # Energy: loudness, scaled so the loud parts of this song are near 1, four samples a second.
    rms = librosa.feature.rms(y=y, hop_length=HOP)[0]
    rms = smooth(rms, int(FPS * 0.5))
    norm = np.percentile(rms, 97) or 1
    energy = np.clip(rms / norm, 0, 1)
    step = int(round(FPS / 4))
    energy4 = energy[::step]

    # Hits: onset peaks well above the song's usual level, at least 0.75 s apart.
    o = onset / (onset.max() or 1)
    thresh = float(np.mean(o) + 2.5 * np.std(o))
    hit_frames = librosa.util.peak_pick(o, pre_max=10, post_max=10, pre_avg=40, post_avg=40, delta=thresh * 0.5, wait=int(FPS * 0.75))
    hit_frames = [f for f in hit_frames if o[f] >= thresh]
    hits = librosa.frames_to_time(np.array(hit_frames, dtype=int), sr=SR, hop_length=HOP)

    # Rises: the 4-second average energy jumps well above the 4 seconds before it.
    avg = smooth(energy, int(FPS * 4))
    lag = int(FPS * 4)
    rise = np.zeros_like(avg)
    rise[lag:] = avg[lag:] - avg[:-lag]
    rises, last = [], -99.0
    for f in np.argsort(-rise):
        t = f / FPS
        if rise[f] < 0.18:
            break
        if all(abs(t - r) > 10 for r in rises):
            rises.append(t)
    rises.sort()

    # Sections: group similar stretches of harmony and timbre.
    chroma = librosa.feature.chroma_cqt(y=y, sr=SR, hop_length=HOP)
    mfcc = librosa.feature.mfcc(y=y, sr=SR, hop_length=HOP, n_mfcc=13)
    feats = np.vstack([librosa.util.normalize(chroma, axis=0), librosa.util.normalize(mfcc, axis=1)])
    sec = int(FPS)  # average into one-second blocks so it's quick and steady
    blocks = np.array([feats[:, i:i + sec].mean(axis=1) for i in range(0, feats.shape[1], sec)]).T
    k = int(np.clip(round(dur / 35), 3, 10))
    bounds = librosa.segment.agglomerative(blocks, k)
    starts = sorted(set([0.0] + [float(b) for b in bounds if b > 0]))
    sections = []
    for i, s in enumerate(starts):
        e = starts[i + 1] if i + 1 < len(starts) else dur
        a, b = int(s * FPS), max(int(s * FPS) + 1, int(e * FPS))
        level = float(energy[a:b].mean())
        sections.append({"t": round(s, 2), "end": round(e, 2), "energy": round(level, 2),
                         "mood": "loud" if level > 0.6 else "quiet" if level < 0.3 else "middle"})

    r2 = lambda xs: [round(float(x), 2) for x in xs]
    return {
        "dur": round(dur, 2), "bpm": round(float(np.atleast_1d(tempo)[0]), 1),
        "beats": r2(beats), "hits": r2(hits), "rises": r2(rises), "sections": sections,
        "energy": [round(float(x), 2) for x in energy4],
    }


def mmss(t):
    return f"{int(t // 60)}:{int(t % 60):02d}"


def main():
    titles = chapter_titles()
    maps, md = {}, ["# Song event maps", "",
                    "Written by `tools/song_maps.py`. Times are minutes:seconds into each song. "
                    "Rooms can react to these with `L.onBeat`, `L.onHit`, `L.onRise`, `L.onSection` and `L.cues` (see `game/015-chapters.js`).", ""]
    for f in sorted(MUSIC.glob("[0-9][0-9].mp3")):
        n = int(f.stem)
        m = analyse(f)
        maps[n] = m
        title = titles[n - 1] if n - 1 < len(titles) else f.stem
        print(f"{n:2d} {title[:44]:44s} {mmss(m['dur'])}  {m['bpm']:5.1f} bpm  {len(m['sections'])} sections  {len(m['hits'])} hits  {len(m['rises'])} rises")
        md += [f"## {n}. {title}", "",
               f"{mmss(m['dur'])} long, about {m['bpm']:.0f} bpm.", "",
               "| Section | From | To | Mood |", "|---|---|---|---|"]
        md += [f"| {i + 1} | {mmss(s['t'])} | {mmss(s['end'])} | {s['mood']} |" for i, s in enumerate(m["sections"])]
        md += ["", "Rises (swells): " + (", ".join(mmss(t) for t in m["rises"]) or "none"), "",
               "Biggest hits: " + (", ".join(mmss(t) for t in m["hits"][:12]) or "none") + ("…" if len(m["hits"]) > 12 else ""), ""]
    (ROOT / "game" / "006-song-maps.js").write_text(
        "// 006-song-maps.js: written by tools/song_maps.py. Event maps of the songs (times in seconds).\n"
        "const SONG_MAPS = " + json.dumps(maps, separators=(",", ":")) + ";\n")
    (MUSIC / "MAPS.md").write_text("\n".join(md))


if __name__ == "__main__":
    main()
