"""Small sound toolbox: a timeline of stereo samples, a few instruments made from scratch, a room to put them in, and FluidSynth for the acoustic ones."""
import subprocess, tempfile
from pathlib import Path
import mido, numpy as np, soundfile as sf
from scipy import signal

SR = 48000; TAU = 2 * np.pi; SF2 = "/usr/share/sounds/sf2/FluidR3_GM.sf2"; rng = np.random.default_rng(91)
NOTE = {n: i for i, n in enumerate(["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"])}; NOTE.update({"Bb": 10, "Eb": 3, "Ab": 8, "Db": 1, "Gb": 6})
def N(s): return NOTE[s[:-1]] + 12 * (int(s[-1]) + 1) if isinstance(s, str) else s
def hz(n): return 440.0 * 2 ** ((N(n) - 69) / 12)
def db(x): return 10 ** (x / 20)
def ramp(n, a=0.0, b=1.0): return np.linspace(a, b, max(1, int(n)))
def tt(dur): return np.arange(int(dur * SR)) / SR
def adsr(n, a, d, s, r):
    e = np.full(n, s, float); A, D, R = int(a * SR), int(d * SR), int(r * SR); A = min(A, n); e[:A] = np.linspace(0, 1, A); D = min(D, n - A)
    if D > 0: e[A:A + D] = s + (1 - s) * np.exp(-np.linspace(0, 5, D))
    R = min(R, n); e[n - R:] *= np.linspace(1, 0, R) ** 1.5; return e
def filt(x, kind, f, order=2): return signal.sosfilt(signal.butter(order, np.clip(np.atleast_1d(f), 15, SR / 2 - 100) if kind == "band" else min(f, SR / 2 - 100), kind, fs=SR, output="sos"), x, axis=0)
def lp(x, f, o=2): return filt(x, "low", f, o)
def hp(x, f, o=2): return filt(x, "high", f, o)
def bp(x, a, b, o=2): return filt(x, "band", [a, b], o)
def peak(x, f, g, q=1.0):
    """One bell-shaped EQ band."""
    A = 10 ** (g / 40); w = TAU * f / SR; al = np.sin(w) / (2 * q); b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]; return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)
def shelf(x, f, g, high=True):
    A = 10 ** (g / 40); w = TAU * f / SR; c, s = np.cos(w), np.sin(w); al = s / 2 * np.sqrt(2); k = 2 * np.sqrt(A) * al; q = 1 if high else -1
    b = [A * ((A + 1) + q * (A - 1) * c + k), -2 * q * A * ((A - 1) + q * (A + 1) * c), A * ((A + 1) + q * (A - 1) * c - k)]; a = [(A + 1) - q * (A - 1) * c + k, 2 * q * ((A - 1) - q * (A + 1) * c), (A + 1) - q * (A - 1) * c - k]; return signal.lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)

class Track:
    """A stereo recording as long as the film."""
    def __init__(self, dur): self.x = np.zeros((int(dur * SR), 2))
    def add(self, s, at, gain=0.0, pan=0.0):
        s = np.asarray(s, float); s = np.stack([s, s], 1) if s.ndim == 1 else s; th = (np.clip(pan, -1, 1) + 1) * np.pi / 4; s = s * np.array([np.cos(th), np.sin(th)]) * np.sqrt(2) * db(gain); i = int(round(at * SR)); j = max(0, -i); i = max(0, i); n = min(len(s) - j, len(self.x) - i)
        if n > 0: self.x[i:i + n] += s[j:j + n]
        return self

# ---- acoustic instruments --------------------------------------------------------------------------------------
def fluid(notes, program, dur, bank=0, cc=(), human=0.006, seed=1):
    """notes: (start, length, note, velocity). Dry stereo recording of one General MIDI instrument; cc: (time, controller, value)."""
    r = np.random.default_rng(seed); ev = [(0.0, 0, mido.Message("control_change", control=7, value=110)), (0.0, 0, mido.Message("control_change", control=11, value=127))]; ch = 9 if bank == 128 else 0
    ev.append((0.0, 1, mido.Message("program_change", program=program)))
    for t, c, v in cc: ev.append((t, 2, mido.Message("pitchwheel", pitch=int(v)) if c == "bend" else mido.Message("control_change", control=c, value=int(np.clip(v, 0, 127)))))
    for t, l, n, v in notes:
        t = max(0.0, t + r.normal(0, human)); v = int(np.clip(v + r.normal(0, 2.5), 1, 127)); ev += [(t, 4, mido.Message("note_on", note=int(N(n)), velocity=v)), (t + max(0.03, l), 3, mido.Message("note_off", note=int(N(n)), velocity=0))]
    ev.sort(key=lambda e: (e[0], e[1])); m = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage("set_tempo", tempo=500000)); last = 0
    for t, _, msg in ev: k = int(round(t * 1920)); tr.append(msg.copy(channel=ch, time=k - last)); last = k
    with tempfile.TemporaryDirectory() as d:
        mid, wav = f"{d}/a.mid", f"{d}/a.wav"; m.save(mid); subprocess.run(["fluidsynth", "-ni", "-q", "-R", "0", "-C", "0", "-g", "0.7", "-r", str(SR), "-O", "float", "-T", "wav", "-F", wav, SF2, mid], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); x, _ = sf.read(wav, always_2d=True)
    out = np.zeros((int(dur * SR), 2)); k = min(len(x), len(out)); out[:k] = x[:k]; return out

# ---- made from scratch ------------------------------------------------------------------------------------------
def saw(f, dur, det=0.0, ph=0.0):
    """Band-limited saw (polyBLEP)."""
    n = int(dur * SR); dt = f * 2 ** (det / 1200) / SR; p = (ph + np.arange(n) * dt) % 1; y = 2 * p - 1; a = p < dt; y[a] -= -(p[a] / dt - 1) ** 2; b = p > 1 - dt; y[b] -= ((p[b] - 1) / dt + 1) ** 2; return y
def supersaw(notes, dur, cut=1800, a=0.02, r=0.3, cut2=None, seed=0):
    g = np.random.default_rng(seed); n = int(dur * SR); L, R = np.zeros(n), np.zeros(n)
    for m in notes:
        for d in (-11, -6, 0, 5, 12): s = saw(hz(m), dur, d, g.random()); p = g.uniform(-0.8, 0.8); L += s * (1 - p) / 2; R += s * (1 + p) / 2
    x = np.stack([L, R], 1) / (len(notes) * 2.2)
    if cut2: k = np.linspace(0, 1, n)[:, None] ** 1.6; x = lp(x, cut, 2) * (1 - k) + lp(x, cut2, 2) * k
    else: x = lp(x, cut, 2)
    return x * adsr(n, a, 0.1, 1, r)[:, None]
def pluck(n, dur=0.5, bright=1.0, seed=0):
    """Soft electric pluck: two operators and a very short noise attack."""
    t = tt(dur); f = hz(n); e = np.exp(-t * 7.5 / max(0.25, dur * 1.6)); y = np.sin(TAU * f * t + bright * 1.6 * np.exp(-t * 26) * np.sin(TAU * 2 * f * t)) * e + 0.24 * np.sin(TAU * 2 * f * t) * np.exp(-t * 13) + 0.10 * bright * np.sin(TAU * 4 * f * t) * np.exp(-t * 28); y[:48] *= ramp(48); y[-240:] *= ramp(240, 1, 0); return y * 0.6
def blip(n, dur=0.13, up=1.05):
    """How the numbers talk: a tiny round note that bends upwards."""
    t = tt(dur); f = hz(n) * (1 + (up - 1) * np.minimum(1, t / dur * 1.6)); p = TAU * np.cumsum(f) / SR; e = np.minimum(1, t / 0.006) * np.exp(-t * 26); return (np.sin(p) + 0.32 * np.sin(2 * p) * np.exp(-t * 40) + 0.12 * np.sin(3 * p)) * e
def bell(n, dur=1.6, k=1.0):
    t = tt(dur); f = hz(n); y = np.zeros_like(t)
    for m, a, d in ((1, 1, 3.2), (2.0, 0.42, 5), (2.997, 0.26, 7), (5.42, 0.13, 12), (8.1, 0.05, 18)): y += a * np.sin(TAU * f * m * t) * np.exp(-t * d / k)
    y[:60] *= ramp(60); y[-600:] *= ramp(600, 1, 0); return y * 0.42
def sub(n, dur, a=0.006, r=0.05, drive=1.4):
    t = tt(dur); x = np.sin(TAU * hz(n) * t); return np.tanh(x * drive) / np.tanh(drive) * adsr(len(t), a, 0.08, 0.82, r)
def kick(p=50, dur=0.34, click=0.5, punch=130):
    t = tt(dur); f = p + punch * np.exp(-t * 38) + 420 * np.exp(-t * 260); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t * 11) ; c = hp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 520); y = np.tanh(1.5 * y) + click * 0.25 * c; y[-300:] *= ramp(300, 1, 0); return y * 0.9
def clap(dur=0.26):
    t = tt(dur); x = bp(rng.standard_normal((len(t), 2)), 900, 6500); e = sum(np.where(t >= d, np.exp(-(t - d) * 190), 0) for d in (0, 0.011, 0.021)) * 0.6 + np.where(t >= 0.029, np.exp(-(t - 0.029) * 24), 0); return x * e[:, None] * 0.75
def hat(dur=0.06, f=7800):
    t = tt(dur); return hp(rng.standard_normal((len(t), 2)), f, 3) * (np.exp(-t * 6 / dur) * np.minimum(1, t / 0.0008))[:, None] * 0.5
def shaker(dur=0.09):
    t = tt(dur); return bp(rng.standard_normal((len(t), 2)), 5200, 12000) * (np.sin(np.pi * np.minimum(1, t / dur)) ** 1.6)[:, None] * 0.5
def boom(dur=2.2, p=38, a=0.0):
    t = tt(dur); f = p + 70 * np.exp(-t * 14); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t * 2.3); nz = lp(rng.standard_normal(len(t)), 260) * np.exp(-t * 7) * 3.2; y = np.tanh(1.7 * y + nz); y[:max(1, int(a * SR))] *= ramp(int(a * SR)); return y * 0.85
def crash(dur=2.6, f=3800):
    t = tt(dur); x = hp(rng.standard_normal((len(t), 2)), f); m = sum(np.sin(TAU * q * t + q) for q in (4211, 5377, 6829, 8123, 9341)) * 0.09; return (x * 0.5 + m[:, None]) * (np.exp(-t * 2.4) * np.minimum(1, t / 0.002))[:, None]
def sweep(dur, f0, f1, width=0.9, shape=None, seed=0, stereo=True):
    """Noise that moves from one pitch to another: the body of every whoosh."""
    g = np.random.default_rng(seed); n = int(dur * SR); out = []
    for c in range(2 if stereo else 1):
        x = g.standard_normal(n + 4096); f, t, Z = signal.stft(x, SR, nperseg=1024, noverlap=768); p = np.clip(t / dur, 0, 1); fc = f0 * (f1 / f0) ** p; w = np.exp(-0.5 * (np.log2(np.maximum(f, 20)[:, None] / fc[None]) / width) ** 2) * (np.minimum(1, 900 / np.maximum(f, 60)) ** 0.35)[:, None]; y = signal.istft(Z * w, SR, nperseg=1024, noverlap=768)[1][:n]; out.append(y if len(y) == n else np.pad(y, (0, n - len(y))))
    x = np.stack(out, 1) if stereo else out[0]; u = np.linspace(0, 1, n); e = shape(u) if shape else np.sin(np.pi * u) ** 1.5; x = x * (e[:, None] if stereo else e); return x / (np.max(np.abs(x)) + 1e-9)
def whoosh(dur=0.6, lo=300, hi=2600, up=True, at=0.62, seed=0):
    """Passes by: loudest at `at` of its length."""
    f = lambda u: np.where(u < at, (u / at) ** 2.4, np.maximum(0, 1 - (u - at) / (1 - at)) ** 1.7); return sweep(dur, lo if up else hi, hi if up else lo, 1.0, f, seed)
def riser(dur, lo=250, hi=7000, seed=0): return sweep(dur, lo, hi, 0.8, lambda u: u ** 2.2 * np.where(u > 0.995, (1 - u) / 0.005, 1), seed)
def reverse(x): return x[::-1].copy()

# ---- the room ---------------------------------------------------------------------------------------------------
def room(rt=1.8, pre=0.018, dark=5200, size=1.0, seed=7):
    """An impulse response: a few early reflections and a tail whose high notes die first."""
    g = np.random.default_rng(seed); n = int((rt * 1.3 + pre) * SR); t = np.arange(n) / SR; ir = np.zeros((n, 2))
    for c in range(2):
        nz = g.standard_normal(n); tail = 0
        for lo, hi, k in ((60, 400, 1.12), (400, 1800, 1.0), (1800, dark, 0.72), (dark, 14000, 0.36)): tail = tail + bp(nz, lo, hi, 2) * 10 ** (-3 * t / (rt * k)) * (0.75 if lo >= dark else 1)
        tail *= np.minimum(1, t / (0.02 * size)); ir[:, c] = np.roll(tail, int(pre * SR)); ir[:int(pre * SR), c] = 0
        for k in range(9): d = pre * 0.5 + size * g.uniform(0.006, 0.062); ir[int(d * SR), c] += g.choice([-1, 1]) * 5.5 * np.exp(-d * 22)
    return ir / np.sqrt((ir ** 2).sum(0)).mean()
def convolve(x, ir): return np.stack([signal.oaconvolve(x[:, c], ir[:, c])[:len(x)] for c in range(2)], 1)

# ---- level ------------------------------------------------------------------------------------------------------
def follow(x, a=0.004, r=0.12):
    """Envelope of a signal, sampled 1000 times a second."""
    h = SR // 1000; m = np.abs(x).max(1) if x.ndim == 2 else np.abs(x); k = len(m) // h; m = m[:k * h].reshape(k, h).max(1); out = np.zeros(k); A, R = np.exp(-1 / (a * 1000)), np.exp(-1 / (r * 1000)); y = 0.0
    for i, v in enumerate(m): c = A if v > y else R; y = c * y + (1 - c) * v; out[i] = y
    return out
def hold(e, n): return np.interp(np.arange(n), (np.arange(len(e)) + 0.5) * (SR // 1000), e)
def compress(x, thr=-18, ratio=2.0, a=0.01, r=0.15, knee=6.0):
    e = 20 * np.log10(follow(x, a, r) + 1e-9); o = e - thr; g = np.where(o <= -knee / 2, 0, np.where(o >= knee / 2, o, (o + knee / 2) ** 2 / (2 * knee))) * (1 / ratio - 1); return x * db(hold(g, len(x)))[:, None]
def limit(x, ceil=-1.0, look=0.004, rel=0.09):
    """True-peak limiter with look-ahead."""
    c = db(ceil); up = np.abs(signal.resample_poly(x, 4, 1, axis=0)).max(1); m = up[:len(x) * 4].reshape(-1, 4).max(1); need = np.minimum(1, c / np.maximum(m, 1e-9)); L = int(look * SR)
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    g = minimum_filter1d(need, 2 * L + 1); k = np.exp(-1 / (rel * SR)); h = SR // 2000; gs = g[: len(g) // h * h].reshape(-1, h).min(1); out = np.empty_like(gs); y = 1.0; kk = k ** h
    for i, v in enumerate(gs): y = v if v < y else 1 - (1 - y) * kk; y = min(y, v) if v < y else y; out[i] = y
    g2 = np.minimum(np.interp(np.arange(len(g)), (np.arange(len(out)) + 0.5) * h, out), g); g2 = uniform_filter1d(g2, L); return x * np.minimum(g2, 1)[:, None]

# ---- The teacher's desk: keys, stamps, paper, a marker. Used as effects and as the drum kit. ----
def nz(n, st=True): return rng.standard_normal((n, 2) if st else n)
def ex(t, k, at=0.0): return np.where(t >= at, np.exp(-np.maximum(0, t - at) * k), 0)[:, None]
def key(deep=1.0, hard=1.0):
    t = tt(0.17); n = len(t); up = rng.uniform(0.07, 0.095); f = rng.uniform(190, 235) / deep
    return hard * (bp(nz(n), 1900, 7800) * ex(t, 430) * 0.8 + bp(nz(n), 320 / deep, 1250 / deep) * ex(t, 120 / deep) * 1.3 + (np.sin(TAU * f * t) * 0.42)[:, None] * ex(t, 62 / deep) + bp(nz(n), 2600, 9000) * ex(t, 640, up) * 0.28)
def tap(f=2600, w=0.8, k=300): t = tt(0.05); return bp(nz(len(t)), f / (1 + w), min(20000, f * (1 + w))) * ex(t, k)
def click(): t = tt(0.14); return bp(nz(len(t)), 2400, 9500) * (ex(t, 900) + 0.6 * ex(t, 1100, 0.074)) + bp(nz(len(t)), 700, 1600) * ex(t, 420) * 0.7
def pop(f=430, up=2.1, dur=0.1): t = tt(dur); fr = f * up ** np.minimum(1, t / (dur * 0.6)); return np.sin(TAU * np.cumsum(fr) / SR) * np.exp(-t * 30) * np.minimum(1, t / 0.002)
def thud(f=72, dur=0.4, dirt=0.6): t = tt(dur); y = np.sin(TAU * np.cumsum(f * (1 + 0.8 * np.exp(-t * 45))) / SR) * np.exp(-t * 13); return (y[:, None] + lp(nz(len(t)), 420) * ex(t, 40) * dirt * 2.2)
def stamp(f=95): t = tt(0.24); return thud(f, 0.24, 0.8) * 0.7 + bp(nz(len(t)), 500, 4200) * ex(t, 95) * 0.8
def paper(dur=0.35, lo=1100, hi=8500, dens=60, at=0.35, seed=0):
    """A sheet that moves: a soft rush, and little creases in it (each one a burst of a few milliseconds, not a click)."""
    g = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR; u = t / dur; e = np.where(u < at, (u / at) ** 1.3, np.maximum(0, 1 - (u - at) / (1 - at)) ** 1.6); body = bp(g.standard_normal((n, 2)), lo, hi) * 0.4; cr = np.zeros((n, 2))
    for p in g.integers(0, n, max(3, int(dens * dur))):
        k = min(n - p, int(g.uniform(0.002, 0.009) * SR)); q = np.arange(k) / SR; cr[p:p + k] += g.standard_normal((k, 2)) * (np.minimum(1, q / 0.0004) * np.exp(-q * g.uniform(350, 900)) * g.uniform(0.25, 1))[:, None]
    knots = np.arange(0, dur + 0.03, 0.03); wob = 1 + 0.5 * np.interp(t, knots, g.uniform(-1, 1, len(knots))); return (body * wob[:, None] + bp(cr, lo, min(hi, 7500)) * 0.9) * e[:, None]
def swish(dur=0.4, lo=700, hi=5200, up=True, at=0.6, seed=0): return whoosh(dur, lo, hi, up, at, seed)
def marker(d=0.6, f=2300, seed=0):
    t = tt(d); u = t / d; g = np.random.default_rng(seed); e = np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.05); w = 1 + 0.35 * np.sin(TAU * 17 * t + 2 * np.sin(TAU * 3 * t)); sq = np.sin(TAU * np.cumsum(f * (1 + 0.10 * np.sin(TAU * 2.1 * t) + 0.04 * u)) / SR); return bp(g.standard_normal((len(t), 2)), 1500, 6200) * (e * w)[:, None] * 0.45 + (sq * e * 0.05 * (w - 0.6))[:, None]
