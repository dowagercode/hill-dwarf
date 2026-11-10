"""Finds seamless loop points inside one song and renders audition files.

Used for the game's looping music: instead of looping the whole MP3 (which gaps or
jumps at the join) we want a loop S..E inside the main theme that you cannot hear.

Method
  1. Beat grid: a fixed grid fitted to the onset envelope (period and phase), checked for drift in
     30 s windows. If the phase drifts more than 15 ms it falls back to librosa's local beat times.
     Downbeats (4/4): the beat phase 0-3 with the strongest bass + onset energy, with a confidence.
  2. Candidates: S and E on downbeats, E-S = 4, 8, 16 or 32 bars, at least --min-len seconds,
     past the first two bars and before the final fade. Each is scored by how well the 2 bars after E match
     the 2 bars after S, and the 2 bars before E match the 2 bars before S: chroma (CQT) cosine,
     MFCC (timbre) distance, RMS level (dB) difference.
  3. Refine the top few: cross-correlate the waveform in +-20 ms around E against S (before and after)
     to find the best sample offset for E. Then try a 10 ms and a 1 beat equal-power crossfade.
  4. Seam checks on lead-in + loop x3 (as rendered, at the source sample rate): sample jump, spectral
     flux spike, RMS step and dip, beat-interval error across the seam, high-band (reverb tail) cut.
  5. Writes audition MP3s, seam-only clips and report.md into --out.
  6. Measures how the game's whole-song loop (HTML <audio loop> of the MP3) joins end to start.

Crossfade layout: loop unit L = x[S:E]; its last X samples are replaced by
x[E-X:E] fading out blended with x[S-X:S] fading in, so L's end flows straight into x[S:].

Usage (needs librosa; use voice/.venv/bin/python):
    python tools/find_loops.py --song 8 [--wav master.wav] [--out tests/out/loops-08]
Without --wav (or if it is missing) game/music/NN.mp3 is decoded with ffmpeg.
"""
import argparse
import re
import subprocess
import sys
import warnings
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf

warnings.filterwarnings("ignore")
ROOT = Path(__file__).resolve().parent.parent
AN_SR, HOP = 22050, 512
FPS = AN_SR / HOP


# ---------------------------------------------------------------- loading
def decode(path, out_wav):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(path), "-c:a", "pcm_f32le", str(out_wav)], check=True)
    return out_wav


def load_source(song, wav, work):
    mp3 = ROOT / "game" / "music" / f"{song:02d}.mp3"
    src, kind = None, ""
    if wav and Path(wav).exists():
        src, kind = Path(wav), "lossless master WAV"
    else:
        src, kind = decode(mp3, work / "decoded.wav"), "game MP3 decoded by ffmpeg (LAME-header delay trimmed by ffmpeg)"
    x, sr = sf.read(str(src), dtype="float32", always_2d=True)
    return x, sr, kind, mp3


# ---------------------------------------------------------------- beat grid
def fit_grid(y, sr, bpm_hint=108.0):
    hop = 64
    o = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    o = o / (o.std() or 1)
    fps = sr / hop
    t_end = len(y) / sr

    def score(p, ph):
        t = np.arange(ph, t_end - 0.1, p)
        return np.interp(t * fps, np.arange(len(o)), o).sum() / len(t)

    # coarse tempo from librosa, then fine search
    tempo, _ = librosa.beat.beat_track(onset_envelope=o, sr=sr, hop_length=hop, start_bpm=bpm_hint)
    p0 = 60.0 / float(np.atleast_1d(tempo)[0])
    best = (-1, p0, 0)
    for p in np.arange(p0 * 0.97, p0 * 1.03, 2e-5):
        for ph in np.arange(0, p, 0.004):
            s = score(p, ph)
            if s > best[0]:
                best = (s, p, ph)
    _, p, ph = best
    for ph2 in np.arange(ph - 0.004, ph + 0.004, 0.0005):
        s = score(p, ph2)
        if s > best[0]:
            best = (s, p, ph2)
    _, p, ph = best
    # DAW tempos are whole bpm: snap to it if within 0.02 bpm, then refit the phase
    bpm = 60.0 / p
    if abs(bpm - round(bpm)) < 0.02:
        p = 60.0 / round(bpm)
        best = (-1, p, 0)
        for ph2 in np.arange(0, p, 0.0005):
            sc = score(p, ph2)
            if sc > best[0]:
                best = (sc, p, ph2)
        ph = best[2]
    # drift: best phase per 30 s window with period fixed
    drifts = []
    for w0 in np.arange(0, t_end - 20, 30):
        t = np.arange(ph + np.ceil((w0 - ph) / p) * p, min(w0 + 30, t_end - 0.1), p)
        bs = max(((np.interp((t + d) * fps, np.arange(len(o)), o).sum(), d) for d in np.arange(-0.05, 0.05, 0.001)))
        drifts.append(bs[1] * 1000)
    drift_ms = float(max(drifts) - min(drifts))
    if drift_ms <= 15:
        beats = np.arange(ph, t_end - 0.05, p)
        mode = f"fixed grid, {60/p:.3f} bpm, window phase spread {drift_ms:.1f} ms"
    else:
        _, bf = librosa.beat.beat_track(onset_envelope=o, sr=sr, hop_length=hop, start_bpm=bpm_hint, tightness=400)
        beats = librosa.frames_to_time(bf, sr=sr, hop_length=hop)
        mode = f"LOCAL beats (drift {drift_ms:.1f} ms), median {60/np.median(np.diff(beats)):.2f} bpm"
    return beats, p, mode, drifts


def downbeat_phase(y, sr, beats):
    hop = 512
    ob = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop, fmax=250, n_mels=16)
    oa = librosa.onset.onset_strength(y=y, sr=sr, hop_length=hop)
    fi = np.clip(np.round(beats * sr / hop).astype(int), 0, len(oa) - 1)
    def win(o):  # strongest onset within +-1 frame
        return np.array([o[max(0, i - 1):i + 2].max() for i in fi])
    vb, va = win(ob), win(oa)
    z = lambda v: (v - v.mean()) / (v.std() or 1)
    tot = z(vb) + z(va)
    m = np.array([tot[r::4].mean() for r in range(4)])
    order = np.argsort(m)[::-1]
    conf = float(m[order[0]] - m[order[1]])
    # periodicity: onset autocorrelation at 4 vs 2 beats
    ac = librosa.autocorrelate(oa - oa.mean())
    per = np.median(np.diff(beats)) * sr / hop
    a4, a2 = ac[int(round(4 * per))], ac[int(round(2 * per))]
    return int(order[0]), conf, m, float(a4 / (a2 or 1))


# ---------------------------------------------------------------- features
def features(y):
    chroma = librosa.feature.chroma_cqt(y=y, sr=AN_SR, hop_length=HOP)
    mfcc = librosa.feature.mfcc(y=y, sr=AN_SR, hop_length=HOP, n_mfcc=13)[1:]
    rms = librosa.feature.rms(y=y, hop_length=HOP)[0]
    n = min(chroma.shape[1], mfcc.shape[1], len(rms))
    chroma = chroma[:, :n] / (np.linalg.norm(chroma[:, :n], axis=0) + 1e-9)
    mfcc = (mfcc[:, :n] - mfcc[:, :n].mean(1, keepdims=True)) / (mfcc[:, :n].std(1, keepdims=True) + 1e-9)
    db = 20 * np.log10(librosa.feature.rms(y=y, hop_length=HOP, frame_length=4096)[0][:n] + 1e-6)
    return chroma, mfcc, db


def compare(F, ta, tb, dur):
    chroma, mfcc, db = F
    n = int(round(dur * FPS))
    ia, ib = int(round(ta * FPS)), int(round(tb * FPS))
    if ia < 0 or ib < 0 or max(ia, ib) + n > chroma.shape[1]:
        return None
    c = float((chroma[:, ia:ia + n] * chroma[:, ib:ib + n]).sum(0).mean())
    m = float(np.linalg.norm(mfcc[:, ia:ia + n] - mfcc[:, ib:ib + n], axis=0).mean())
    r = float(np.abs(db[ia:ia + n] - db[ib:ib + n]).mean())
    return c, m, r


def combine(c, m, r, mref):
    return 0.45 * c + 0.30 / (1 + m / mref) + 0.25 * np.exp(-r / 3.0)


# ---------------------------------------------------------------- crossfade / metrics
def build_unit(x, s, e, xf):
    """Loop unit with end blended into the audio before S (see module docstring)."""
    u = x[s:e].copy()
    if xf > 0:
        t = np.linspace(0, 1, xf, endpoint=False)[:, None]
        t = (t + 0.5 / xf)
        fo, fi = np.cos(t * np.pi / 2), np.sin(t * np.pi / 2)
        u[-xf:] = x[e - xf:e] * fo + x[s - xf:s] * fi
    return u


def stream_for(x, s, e, xf, sr, lead=6.0, reps=3):
    u = build_unit(x, s, e, xf)
    full = np.concatenate([u] * (reps + 1))
    start = len(u) - int(lead * sr)
    return full[start:], u, [int(lead * sr) + k * len(u) for k in range(reps)]


def xcorr_refine(mono, s, e, sr, maxlag_ms=20, win_ms=60):
    """Offset (samples) to add to E so the audio around E best matches the audio around S."""
    ml, w = int(sr * maxlag_ms / 1000), int(sr * win_ms / 1000)
    best, bl, c0 = -2, 0, 0
    for lag in range(-ml, ml + 1):
        ee = e + lag
        a1, b1 = mono[s:s + w], mono[ee:ee + w]
        a0, b0 = mono[s - w:s], mono[ee - w:ee]
        c = 0
        for a, b in ((a1, b1), (a0, b0)):
            c += float((a * b).sum() / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-12))
        c /= 2
        if lag == 0:
            c0 = c
        if c > best:
            best, bl = c, lag
    # keep the grid-exact point unless the shift is clearly better (a shifted loop lengthens/shortens a beat)
    if best - c0 < 0.1:
        return 0, c0, best, bl
    return bl, c0, best, bl


def stft_flux(mono, sr):
    S = np.abs(librosa.stft(mono, n_fft=2048, hop_length=512))
    S = np.log1p(S * 50)
    return np.maximum(0, np.diff(S, axis=1)).sum(0)


def band_db(seg, sr, lo):
    sp = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2
    f = np.fft.rfftfreq(len(seg), 1 / sr)
    return 10 * np.log10(sp[f >= lo].sum() + 1e-12)


def _db(v):
    return 20 * np.log10(np.sqrt((v ** 2).mean()) + 1e-9)


def point_metrics(mono, sp, sr, flux, ref):
    """Metrics at one join point sp (sample) of a mono signal."""
    w = int(0.002 * sr)
    d1 = np.abs(np.diff(mono[sp - w - 1:sp + w + 1]))
    jump = float(d1.max() / np.percentile(ref["absdiff"], 99.9))
    fr = int(sp / 512)
    fl = float(flux[max(0, fr - 3):fr + 3].max() / np.percentile(ref["flux"], 95))
    w100 = int(0.1 * sr)
    step = float(_db(mono[sp:sp + w100]) - _db(mono[sp - w100:sp]))
    w20 = int(0.02 * sr)
    lv = [_db(mono[c:c + w20]) for c in range(sp - int(0.6 * sr), sp + int(0.3 * sr), w20 // 2)]
    around = np.median([_db(mono[c:c + w100]) for c in range(sp - sr, sp + sr, w100)])
    hb = band_db(mono[sp - w100:sp], sr, 4000)
    ha = band_db(mono[sp:sp + w100], sr, 4000)
    return dict(jump=jump, flux_abs=fl, rms_step=step, dip=float(min(lv) - around), hf_step=float(ha - hb))


def seam_metrics(st, seam_pos, sr, ref, natural, period):
    """Join metrics at each seam, plus 'excess' over what the song does naturally at the loop start S
    (a bar start often has an attack, so a rise there is not a seam fault)."""
    mono = st.mean(1)
    flux = stft_flux(mono, sr)
    out = []
    for sp in seam_pos:
        m = point_metrics(mono, sp, sr, flux, ref)
        m["flux"] = m["flux_abs"] / max(1.0, natural["flux_abs"])
        m["rms_excess"] = m["rms_step"] - natural["rms_step"]
        m["hf_excess"] = m["hf_step"] - natural["hf_step"]
        m["dip_excess"] = m["dip"] - min(0, natural["dip"])
        out.append(m)
    return out


def beat_phase(env, fps, centre, period, ks, span=0.04):
    """Offset (s) of the beat comb centre+k*period (k in ks) that best fits the onset envelope."""
    best, bd = -1, 0
    for d in np.arange(-span, span, 0.001):
        t = (centre + d + np.array(ks) * period) * fps
        t = t[(t >= 0) & (t < len(env) - 1)]
        sc = np.interp(t, np.arange(len(env)), env).sum() if len(t) else 0
        if sc > best:
            best, bd = sc, d
    return bd


def beat_interval_error(mono, seam_pos, sr, period):
    """Timing error (ms) across each seam: beats before the seam are fitted with a comb of the true period
    ending at the seam, beats after likewise; the difference of their phases is how far the rhythm jumps."""
    hop = 64
    env = librosa.onset.onset_strength(y=mono, sr=sr, hop_length=hop)
    fps = sr / hop
    errs = []
    for sp in seam_pos:
        t = sp / sr
        db_ = beat_phase(env, fps, t, period, [-1, -2, -3, -4, -5, -6, -7, -8])
        da = beat_phase(env, fps, t, period, [1, 2, 3, 4, 5, 6, 7, 8])
        errs.append((da - db_) * 1000)
    return errs


# ---------------------------------------------------------------- whole-song loop
def lame_header(mp3):
    b = Path(mp3).read_bytes()[:4096]
    i = b.find(b"LAME")
    if i < 0:
        i = b.find(b"Lavc")
    if i < 0:
        return None
    t = b[i + 21:i + 24]
    return (t[0] << 4) | (t[1] >> 4), ((t[1] & 15) << 8) | t[2]


def whole_song_loop(x, sr, mp3, work, beats, p, wavkind):
    dec = decode(mp3, work / "dec_game.wav")
    d, dsr = sf.read(str(dec), dtype="float32", always_2d=True)
    res = {"mp3_len": len(d), "mp3_sr": dsr, "wav_len": len(x), "kind": wavkind}
    hdr = lame_header(mp3)
    res["hdr"] = hdr
    # measure the actual offset of the decoded mp3 relative to the master, when we have one
    m, mm = d.mean(1), x.mean(1)
    n = min(len(m), len(mm), 20 * sr)
    seg = mm[sr:sr + 5 * sr]
    cc = np.correlate(m[: n], seg[:sr], "valid") if False else None
    best, bl = -1, 0
    for lag in range(-4000, 4001, 1):
        a = mm[sr:sr + sr // 2]
        b = m[sr + lag:sr + lag + sr // 2]
        if len(b) != len(a): continue
        c = float((a * b).sum() / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-12))
        if c > best: best, bl = c, lag
    res["offset_vs_master"] = (bl, best)
    ref = d
    w = int(0.01 * dsr)
    res["head_rms_db"] = float(20 * np.log10(np.sqrt((ref[:w] ** 2).mean()) + 1e-9))
    res["tail_rms_db"] = float(20 * np.log10(np.sqrt((ref[-w:] ** 2).mean()) + 1e-9))
    res["head_100ms_db"] = float(20 * np.log10(np.sqrt((ref[:w * 10] ** 2).mean()) + 1e-9))
    res["tail_100ms_db"] = float(20 * np.log10(np.sqrt((ref[-w * 10:] ** 2).mean()) + 1e-9))
    res["jump"] = float(np.abs(ref[0] - ref[-1]).max())
    res["typ_jump"] = float(np.percentile(np.abs(np.diff(ref.mean(1))), 99.9))
    # first/last non-silent sample (-60 dB)
    mono = ref.mean(1)
    nz = np.where(np.abs(mono) > 10 ** (-60 / 20))[0]
    res["lead_sil_ms"], res["trail_sil_ms"] = nz[0] / dsr * 1000, (len(mono) - 1 - nz[-1]) / dsr * 1000
    # beat continuity across the join (decoded length as the loop length)
    dur = len(d) / dsr
    last = beats[beats < dur - 0.05][-1]
    res["wrap_err_ms"] = float(((dur - last + beats[0]) - p) * 1000)
    res["dur"] = dur
    res["bars"] = dur / (4 * p)
    return res


# ---------------------------------------------------------------- main
def tstr(t):
    return f"{int(t // 60)}:{t % 60:06.3f}"


def encode(arr, sr, path, br="128k"):
    p = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(sr), "-ac", str(arr.shape[1]), "-i", "-", "-b:a", br, str(path)], stdin=subprocess.PIPE)
    p.communicate(np.clip(arr, -1, 1).astype("<f4").tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--song", type=int, required=True)
    ap.add_argument("--wav")
    ap.add_argument("--out")
    ap.add_argument("--min-len", type=float, default=17.0)
    ap.add_argument("--bars", type=int, nargs="+", default=[4, 8, 16, 32])
    ap.add_argument("--top", type=int, default=3)
    ap.add_argument("--max-end", type=float, help="latest loop end (s); default: start of the final fade")
    a = ap.parse_args()
    out = Path(a.out or ROOT / "tests" / "out" / f"loops-{a.song:02d}")
    out.mkdir(parents=True, exist_ok=True)
    work = out / "work"; work.mkdir(exist_ok=True)

    x, sr, kind, mp3 = load_source(a.song, a.wav, work)
    mono = x.mean(1)
    dur = len(mono) / sr
    print(f"source: {kind}, {sr} Hz, {dur:.3f} s", flush=True)
    y = librosa.resample(mono, orig_sr=sr, target_sr=AN_SR)

    beats, p, gmode, drifts = fit_grid(y, AN_SR)
    ph, conf, m4, per4 = downbeat_phase(y, AN_SR, beats)
    down = beats[ph::4]
    bar = 4 * p
    print("grid:", gmode, "| downbeat phase", ph, f"conf {conf:.2f}", "per-phase", np.round(m4, 2), f"ac4/ac2 {per4:.2f}", flush=True)

    F = features(y)
    # final fade start: last time smoothed RMS stays above 50% of its 97th percentile
    rmsv = librosa.feature.rms(y=y, hop_length=HOP)[0]
    rs = np.convolve(rmsv, np.ones(int(FPS * 2)) / int(FPS * 2), "same")
    thr = 0.5 * np.percentile(rs, 97)
    fade_start = float(np.where(rs >= thr)[0][-1] / FPS)
    max_end = a.max_end or fade_start
    print(f"final fade starts ~{fade_start:.1f}s; max loop end {max_end:.1f}s", flush=True)

    rng = np.random.default_rng(0)
    ci = rng.integers(0, F[1].shape[1], (2000, 2))
    mref = float(np.median(np.linalg.norm(F[1][:, ci[:, 0]] - F[1][:, ci[:, 1]], axis=0)))

    ctx = 2 * bar
    cands = []
    for i, s in enumerate(down):
        if s < 2 * bar + 0.1:
            continue
        for nb in a.bars:
            e = s + nb * bar
            if e - s < a.min_len or e > max_end or e + ctx > dur - 0.1:
                continue
            j = int(np.argmin(np.abs(down - e)))
            e = down[j]  # snap to grid beat (exact for fixed grid)
            aft = compare(F, s, e, ctx)
            bef = compare(F, s - ctx, e - ctx, ctx)
            if not aft or not bef:
                continue
            sa, sb = combine(*aft, mref), combine(*bef, mref)
            cands.append(dict(s=s, e=e, bars=nb, score=(sa + sb) / 2, aft=aft, bef=bef, sa=sa, sb=sb))
    cands.sort(key=lambda c: -c["score"])
    print(len(cands), "candidates", flush=True)

    picked = []
    for c in cands:
        if all(abs(c["s"] - q["s"]) >= 4 * bar or abs(c["e"] - q["e"]) >= 4 * bar for q in picked):
            picked.append(c)
        if len(picked) >= max(a.top + 3, 6):
            break

    # reference stats for seam metrics
    nat_flux = stft_flux(mono, sr)
    ref = dict(absdiff=np.abs(np.diff(mono)), flux=nat_flux)
    # beat-phase noise baseline: same measurement at ordinary downbeats of the source
    base = beat_interval_error(mono, [int(t * sr) for t in down[8:-12:6]], sr, p)
    base_sd = float(np.std(base))
    sections = parse_sections(a.song)
    xfs = {"10ms": int(0.010 * sr), "1beat": int(round(p * sr))}
    results = []
    for c in picked:
        s0, e0 = int(round(c["s"] * sr)), int(round(c["e"] * sr))
        lag, cc, cbest, lbest = xcorr_refine(mono, s0, e0, sr)
        e1 = e0 + lag
        nmono = mono
        natural = point_metrics(nmono, s0, sr, nat_flux, ref)
        nat_phase_sd = base_sd
        c.update(S=s0, E=e1, lag=lag, xcorr=cc, xbest=(lbest, cbest))
        c["fades"] = {}
        for nm, xf in xfs.items():
            st, u, seams = stream_for(x, s0, e1, xf, sr)
            met = seam_metrics(st, seams, sr, ref, natural, p)
            bie = beat_interval_error(st.mean(1), seams, sr, p)
            ok = (np.mean([m["jump"] for m in met]) < 3 and max(m["flux"] for m in met) < 1.5
                  and max(abs(m["rms_excess"]) for m in met) < 1.5 and min(m["dip_excess"] for m in met) > -1.5
                  and max(abs(m["hf_excess"]) for m in met) < 4 and max(abs(v) for v in bie) < 8)
            med, jit = p * 1000, nat_phase_sd
            c["fades"][nm] = dict(met=met, bie=bie, bie_med=med, bie_jit=jit, ok=ok, stream=st)
        # chosen fade: shortest passing, else the one with lowest flux
        ch = next((n for n in ("10ms", "1beat") if c["fades"][n]["ok"]), None)
        c["chosen"] = ch or min(c["fades"], key=lambda n: max(m["flux"] for m in c["fades"][n]["met"]))
        c["chosen_ok"] = ch is not None
        f = c["fades"][c["chosen"]]
        pen = (0.03 * max(0, max(m["flux"] for m in f["met"]) - 1) + 0.02 * max(abs(m["rms_excess"]) for m in f["met"])
               + 0.02 * max(0, -min(m["dip_excess"] for m in f["met"])) + 0.02 * max(abs(v) for v in f["bie"]) / 5
               + 0.01 * max(abs(m["hf_excess"]) for m in f["met"]) / 2)
        c["final"] = c["score"] - pen
        results.append(c)
        print(f"  {tstr(c['s'])}-{tstr(c['e'])} {c['bars']} bars score {c['score']:.3f} lag {lag} fade {c['chosen']} final {c['final']:.3f}", flush=True)

    results.sort(key=lambda c: -c["final"])
    best = results[:a.top]
    names = "ABCDEFGH"
    files = []
    for k, c in enumerate(best):
        c["name"] = names[k]
        base = f"{names[k]}_{int(c['S']/sr//60)}m{int(c['S']/sr%60):02d}s-{int(c['E']/sr//60)}m{int(c['E']/sr%60):02d}s_{c['bars']}bars"
        f = c["fades"][c["chosen"]]
        pa = out / f"loop-{base}.mp3"
        encode(f["stream"], sr, pa)
        sp = int(6.0 * sr)
        pb = out / f"seam-{base}.mp3"
        encode(f["stream"][sp - 4 * sr:sp + 4 * sr], sr, pb)
        c["files"] = (pa, pb)

    wsl = whole_song_loop(x, sr, mp3, work, beats, p, kind)
    write_report(out, a, kind, sr, dur, gmode, ph, conf, m4, per4, p, bar, fade_start, max_end, len(cands), best, results, sections, wsl, xfs)
    print("done:", out)


def parse_sections(song):
    t = (ROOT / "game" / "music" / "MAPS.md").read_text()
    m = re.search(rf"## {song}\. .*?\n(.*?)(?=\n## |\Z)", t, re.S)
    rows = re.findall(r"\|\s*(\d+)\s*\|\s*(\d+):(\d+)\s*\|\s*(\d+):(\d+)\s*\|\s*(\w+)", m.group(1)) if m else []
    return [(int(r[0]), int(r[1]) * 60 + int(r[2]), int(r[3]) * 60 + int(r[4]), r[5]) for r in rows]


def cover(sections, s, e):
    parts = []
    for n, a0, b0, mood in sections:
        ov = min(e, b0) - max(s, a0)
        if ov > 1:
            parts.append(f"section {n} ({a0//60}:{a0%60:02d}-{b0//60}:{b0%60:02d}, {mood}) {ov:.0f}s")
    return "; ".join(parts)


def write_report(out, a, kind, sr, dur, gmode, ph, conf, m4, per4, p, bar, fade_start, max_end, ncand, best, results, sections, w, xfs):
    L = []
    L.append(f"# Loop analysis, song {a.song:02d}\n")
    L.append(f"Source: {kind}, {sr} Hz, {dur:.3f} s. Generated by `tools/find_loops.py`.\n")
    L.append(f"- Beat grid: {gmode}. Period {p*1000:.2f} ms, bar {bar:.4f} s.")
    L.append(f"- Downbeat phase {ph} of 0-3 (confidence margin {conf:.2f} z; per-phase means {np.round(m4,2).tolist()}; onset autocorr 4-beat/2-beat {per4:.2f}).")
    L.append(f"- Final fade begins about {fade_start:.1f} s; loops must end before {max_end:.1f} s. {ncand} candidates scored.\n")
    L.append("## Candidates\n")
    L.append("Seam metrics are worst/mean over the 3 seams of lead-in + loop x3 using the chosen crossfade. 'Excess' = the seam's value minus what the song does naturally at the loop start S. Pass: sample jump < 3x typical (99.9th pct), flux < 1.5x max(song 95th pct, natural flux at S), |RMS excess| < 1.5 dB, fade dip excess > -1.5 dB, |HF excess| < 4 dB, |beat err| < 8 ms.\n")
    L.append("| | start | end | start samples | end samples | bars | len s | E shift used | crossfade | score (after/before) | chroma a/b | timbre a/b | level dB a/b | jump x | flux x | RMS excess dB | fade dip excess dB | HF excess dB | beat err ms | pass |")
    L.append("|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|")
    for c in best:
        f = c["fades"][c["chosen"]]; m = f["met"]
        L.append(f"| {c['name']} | {tstr(c['S']/sr)} | {tstr(c['E']/sr)} | {c['S']} | {c['E']} | {c['bars']} | {(c['E']-c['S'])/sr:.2f} | {c['lag']} smp (best-corr shift {c['xbest'][0]:+d} smp, corr {c['xbest'][1]:.2f} vs {c['xcorr']:.2f} at 0) | {c['chosen']} | {c['score']:.3f} ({c['sa']:.2f}/{c['sb']:.2f}) | {c['aft'][0]:.2f}/{c['bef'][0]:.2f} | {c['aft'][1]:.2f}/{c['bef'][1]:.2f} | {c['aft'][2]:.1f}/{c['bef'][2]:.1f} | {max(q['jump'] for q in m):.2f} | {max(q['flux'] for q in m):.2f} | {max((q['rms_excess'] for q in m), key=abs):+.2f} | {min(q['dip_excess'] for q in m):.2f} | {max((q['hf_excess'] for q in m), key=abs):+.1f} | {max(f['bie'], key=abs):+.1f} | {'yes' if c['chosen_ok'] else 'NO'} |")
    L.append("\nCovers:")
    for c in best:
        L.append(f"- {c['name']}: {cover(sections, c['S']/sr, c['E']/sr)}")
    L.append("\n## Crossfade comparison (worst seam)\n")
    L.append("| | fade | jump x | flux x | RMS excess dB | fade dip excess dB | HF excess dB | beat err ms (before/after comb phase, per seam) | pass |")
    L.append("|---|---|---|---|---|---|---|---|---|")
    for c in best:
        for n, f in c["fades"].items():
            m = f["met"]
            L.append(f"| {c['name']} | {n} | {max(q['jump'] for q in m):.2f} | {max(q['flux'] for q in m):.2f} | {max((q['rms_excess'] for q in m), key=abs):+.2f} | {min(q['dip_excess'] for q in m):.2f} | {max((q['hf_excess'] for q in m), key=abs):+.1f} | {', '.join(f'{v:+.1f}' for v in f['bie'])} | {'yes' if f['ok'] else 'no'} |")
    L.append("\n## Whole-song loop (current game behaviour)\n")
    L.append(f"- game MP3 decodes to {w['mp3_len']} samples ({w['dur']:.3f} s, {w['bars']:.2f} bars); master has {w['wav_len']} samples. LAME header (encoder delay, padding): {w['hdr']}.")
    L.append(f"- Decoded MP3 vs master offset: {w['offset_vs_master'][0]} samples ({w['offset_vs_master'][0]/w['mp3_sr']*1000:+.2f} ms), correlation {w['offset_vs_master'][1]:.3f}.")
    L.append(f"- Leading silence (< -60 dB): {w['lead_sil_ms']:.1f} ms; trailing: {w['trail_sil_ms']:.1f} ms. First 10 ms RMS {w['head_rms_db']:.1f} dB, last 10 ms {w['tail_rms_db']:.1f} dB; first/last 100 ms {w['head_100ms_db']:.1f} / {w['tail_100ms_db']:.1f} dB.")
    if w["hdr"]:
        dl, pd = w["hdr"]
        L.append(f"- If the browser does NOT honour the LAME gapless header it plays the raw decode: {(dl + 529)/w['mp3_sr']*1000:.1f} ms of silence at the start ({dl}+529 samples) and about {(pd - 529)/w['mp3_sr']*1000:.1f} ms at the end ({pd}-529 samples), a gap of about {((dl + 529) + (pd - 529))/w['mp3_sr']*1000:.1f} ms per loop. If it does honour it (ffmpeg does), the gap is 0 ms from the file; the HTML audio element still adds its own restart latency, which cannot be measured offline.")
    L.append(f"- Join (end -> start) sample step {w['jump']:.3f} vs typical 99.9th pct sample diff {w['typ_jump']:.3f}.")
    L.append(f"- Beat continuity across the join: {w['wrap_err_ms']:+.1f} ms beat-interval error.\n")
    (out / "report.md").write_text("\n".join(L) + "\n")
    import json
    (out / "wsl.json").write_text(json.dumps({k: (list(v) if isinstance(v, tuple) else v) for k, v in w.items()}, default=float))


if __name__ == "__main__":
    main()
