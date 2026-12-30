"""Puts the tracks in one room, follows the picture (closed eyes, the gap, Ctrl + Z, lights out) and brings it all to -14 LUFS. python3 mix.py <tracks> <out.wav> [voice.wav]"""
import json, sys
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import pyloudnorm, soundfile as sf
from dsp import *
from score import C, T, DUR

D = Path(sys.argv[1]); OUT = Path(sys.argv[2]); VOICE = next((a for a in sys.argv[3:] if not a.startswith("--")), None); n = int(DUR * SR); time = np.arange(n) / SR
load = lambda f: (lambda x: np.pad(x, ((0, n - len(x)), (0, 0))) if len(x) < n else x[:n])(sf.read(D / f, always_2d=True)[0]); curve = lambda *k: np.interp(time, [a for a, _ in k], [b for _, b in k]); io3 = lambda x: np.where(x < 0.5, 4 * x ** 3, 1 - (-2 * x + 2) ** 3 / 2)
def pan(x, p): th = (p + 1) * np.pi / 4; return x * np.array([np.cos(th), np.sin(th)]) * np.sqrt(2)
RACK, KICKS = json.loads((D / "rack.json").read_text()), json.loads((D / "kicks.json").read_text()); hall, plate = room(2.3, 0.022, 4800, 1.3, 7), room(1.1, 0.010, 6500, 0.7, 11)

# how far everything else steps back when the kick lands
duck = np.ones(n)
for at, s in KICKS:
    if s >= 0.8: i = int(at * SR); k = min(n - i, int(0.26 * SR)); u = np.arange(k) / k; duck[i:i + k] = np.minimum(duck[i:i + k], 1 - 0.55 * s * (1 - u) ** 1.6)
pump = curve((35.9, 0), (36, 1), (46, 0.9), (54, 0.8), (54.1, 0), (63.9, 0), (64, 0.7), (74, 0.7), (74.1, 0), (78, 1), (84, 1), (84.1, 0), (103.9, 0), (104, 0.8), (108, 0.8), (108.4, 0)); duck = 1 - (1 - duck) * pump
music, send, short = np.zeros((n, 2)), np.zeros((n, 2)), np.zeros((n, 2))
def strip(item):
    """One instrument through its own channel: high-pass, place, tone. Returns the dry sound and how much of it goes to the room."""
    k, (prog, g, p, rv, cut) = item
    if not (D / f"i-{k}.wav").exists(): return None
    x = hp(load(f"i-{k}.wav"), cut); x = pan(x, p) * db(g + 3)
    if k in ("strings", "violins", "slow", "tremolo"): x = shelf(peak(x, 2600, -2.5, 0.8), 9000, 2)
    if k == "piano": x = shelf(peak(x, 320, -2, 0.9), 7000, 2.5)
    if k == "pizz": x = shelf(x, 5000, 3)
    if k in ("strings", "choir", "slow", "horn", "organ", "contra"): x = x * duck[:, None]
    return x, db(rv)
def synth(item):
    k, g, rv, cut, dk = item; return hp(load(f"s-{k}.wav"), cut) * db(g) * (1 - (1 - duck) * dk)[:, None], db(rv)
with ThreadPoolExecutor(4) as ex:
    for r in [*ex.map(strip, RACK.items()), *ex.map(synth, (("drums", -3.5, -22, 30, 0), ("bass", -2.5, -40, 28, 1), ("pluck", 7.5, -13, 180, 0.6), ("pad", 5.5, -11, 120, 1), ("bells", 4, -7, 300, 0), ("fx", 1, -10, 150, 0), ("desk", 0, -17, 160, 0.3)))]:
        if r: music += r[0]; send += r[0] * r[1]
wet = hp(convolve(send, hall), 160); music = music + wet * db(-1.5)
fxd, amb, talk = load("x-sfx.wav"), load("x-amb.wav"), load("x-talk.wav"); fxd = np.tanh(fxd * db(5) * 0.7) / 0.7; talk = talk * db(7.5); near = curve((0, 0), (15, 0.6), (30, 0.6), (30.4, 0), (45.9, 0.1), (46, 1), (54.5, 0.6), (56, 0.1), (74, 1), (78, 0.1), (87.8, 0.2), (103, 0.3), (104, 0.7), (111, 0)); fxw = convolve(fxd * near[:, None], hall) * db(-14) + convolve(fxd, plate) * db(-17)
talk = talk + convolve(talk, plate) * db(-13)

# scene levels: louder where the picture is large, almost nothing where it should be close
level = curve((0, -2), (4, -2), (12, -2), (12.4, 0), (15, -0.5), (20, 0.5), (24.2, 0.5), (26, 1), (27.4, 3), (30, 3), (32.4, 0), (35.9, 0), (36, -3.5), (44, -3), (46, -1.5), (54, -1), (54.2, 2), (58, 0), (60, -1), (64, -2.5), (68.4, -2), (68.6, 0), (71.9, 0), (72, -2), (74, -1), (78, -2.5), (84, -2.5), (84.6, 3), (88, 2), (94, 2.5), (100, 1.5), (103.9, 0.5), (104, -2), (111, -2), (111.1, -2)); music = music * db(level)[:, None]

# the hole in the bar: nothing sounds there, not even the room
hole = np.ones(n)
for a in (64, 66): i, j = int((a + 1.118) * SR), int((a + 1.246) * SR); hole[i:j] = 0
hole = signal.convolve(np.pad(hole, (96, 96), mode="edge"), np.hanning(193) / np.hanning(193).sum(), mode="valid")[:n]; music *= hole[:, None]; talk = talk * hole[:, None]
for a in (45.80,): i, j = int(a * SR), int(45.985 * SR); music[i:j] *= np.concatenate([ramp(960, 1, 0.0), np.zeros(j - i - 960)])[:, None]
end = curve((110.97, 1), (110.995, 0), (111.05, 0), (111.06, 1)); music *= end[:, None]; fxw *= end[:, None]

# eyes closing: the sound goes under with them
lids = np.maximum.reduce([np.clip(np.minimum((time - a) / up, (b - time) / dn), 0, 1) for a, b, up, dn in ((22.25, 22.6, 0.13, 0.17), (23.2, 23.7, 0.16, 0.24), (24.3, 25.92, 0.42, 0.16))]); bus = music + 0.9 * fxd + fxw
drowsy = lp(bus, 340, 3) * 1.25; inside = curve((24.4, 0), (24.7, 1), (25.75, 1), (25.9, 0)) * 0.8; bus = bus * (1 - lids)[:, None] + (drowsy + inside[:, None] * bus * 0.55) * lids[:, None]
# lights out
dim = io3(np.clip((time - 84.36) / 0.55, 0, 1)) * (time < 88); early = curve((84.36, 1), (84.95, 0), (88, 0), (88.01, 1)); bright = music * 0
bus = bus * (1 - 0.35 * dim)[:, None] + lp(bus, 520, 2) * (0.35 * dim)[:, None]

# Ctrl + Z: the last nineteen seconds, backwards, along the same curve the picture follows
a, b = int(T["rewind"] * SR), int((T["rewind"] + 1.5) * SR); p = np.arange(b - a) / (b - a); fine = 16; q = np.arange((b - a) * fine) / ((b - a) * fine); where = (T["rewind"] + (11.4 - T["rewind"]) * io3(q)) * SR; src = lp(bus[: a + SR], 5000, 2)
tape = np.stack([signal.resample_poly(np.interp(where, np.arange(len(src)), src[:, c]), 1, fine)[: b - a] for c in range(2)], 1); tape = lp(hp(tape, 160), 9000, 2)  # sixteen times finer, because the tape runs up to forty times faster
fl = 1 + 0.18 * np.sin(TAU * 31 * p * 1.5); tape = tape * (fl * np.minimum(1, p / 0.02) * np.minimum(1, (1 - p) / 0.03))[:, None]; tape *= db(-19) / (np.sqrt((tape ** 2).mean()) + 1e-9)
whirr = bp(rng.standard_normal((b - a, 2)), 1400, 5200) * (np.sin(np.pi * p) ** 0.7 * (0.6 + 0.4 * np.sin(TAU * np.cumsum(18 + 34 * np.sin(np.pi * p)) / SR)))[:, None] * db(-31); gate = curve((T["rewind"] - 0.02, 1), (T["rewind"] + 0.01, 0), (31.93, 0), (31.95, 1)); bus = bus * gate[:, None]; amb = amb * gate[:, None]; bus[a:b] += tape + whirr

mix = bus + amb
if VOICE:
    v = load(VOICE) if (D / VOICE).exists() else np.pad(sf.read(VOICE, always_2d=True)[0], ((0, n), (0, 0)))[:n]; v = v if v.shape[1] == 2 else np.repeat(v, 2, 1); v = compress(shelf(hp(v, 85), 6500, 2.5), -22, 3, 0.004, 0.12); v *= db(-17.5 - pyloudnorm.Meter(SR).integrated_loudness(v)); e = np.clip(hold(follow(v, 0.03, 0.35), n) * 14, 0, 1); mix = mix * db(-7.5 * e)[:, None]; mix = peak(mix * 1, 2500, 0, 1) + v + convolve(v, plate) * db(-25)
else: mix = mix + talk
mix = hp(mix, 26); mid, side = mix.mean(1), (mix[:, 0] - mix[:, 1]) / 2; side = hp(side, 130) * 0.8; mix = np.stack([mid + side, mid - side], 1)  # low notes in the middle, so it also works on one phone speaker
mix = shelf(peak(mix, 260, -1.2, 0.8), 6500, 2.5); mix = compress(mix, -17, 1.7, 0.02, 0.22); meter = pyloudnorm.Meter(SR); stop = int(T["end"] * SR); mix = mix[:stop]; mix[-int(0.35 * SR):] *= ramp(int(0.35 * SR), 1, 0)[:, None]
for _ in range(3): mix = mix * db(-14 - meter.integrated_loudness(mix)); mix = limit(mix, -1.2)
sf.write(OUT, mix, SR, subtype="PCM_24"); tp = 20 * np.log10(np.abs(signal.resample_poly(mix, 4, 1, axis=0)).max()); print(f"integrated {meter.integrated_loudness(mix):.1f} LUFS, true peak {tp:.1f} dB, {len(mix) / SR:.2f} s")
def lufs(x): x = x if len(x) > 0.45 * SR else np.pad(x, ((0, int(0.5 * SR)), (0, 0))); return meter.integrated_loudness(x)
if "--table" in sys.argv:
    print("scene          mix   music    sfx   talk")
    for name, a, b in (("hello", 0, 4), ("neighbors", 4, 12), ("seat", 12, 15), ("by hand", 15, 20), ("night", 20, 24.3), ("closed", 24.3, 26), ("wrong", 26, 27.4), ("sad", 27.4, 30), ("undo", 30, 32.1), ("splash", 32.1, 36), ("reading", 36, 44), ("ready", 44, 46), ("flight", 46, 53.3), ("falling", 53.3, 54), ("landed", 54, 58), ("values", 58, 64), ("groove", 64, 68.5), ("asks", 68.5, 72), ("hello 89", 72, 74), ("record", 74, 78), ("montage", 78, 84.4), ("asleep", 84.4, 88), ("printer", 88, 92), ("mother", 92, 98), ("earned", 98, 103), ("take-off", 103, 104), ("name", 104, 111), ("one more", 111, 115.4)):
        s = slice(int(a * SR), min(stop, int(b * SR))); print(f"{name:10s} {lufs(mix[s]):7.1f} {lufs(music[s]):7.1f} {lufs(fxd[s] + fxw[s]):6.1f} {lufs(talk[s]):6.1f}   {a}-{b}")
