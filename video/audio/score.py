"""The music. 120 beats a minute in D. A digit is a step of the scale, so a grade is two notes: 9-1 falls home, 1-9 is left hanging, and every tune here is made of Maria Clara's own report card."""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np, soundfile as sf
from dsp import *

HERE = Path(__file__).parent; C = json.loads((HERE / "cues.json").read_text()); T = C["T"]; DUR = T["end"] + 1.0
STEP = dict(zip("1234567890", ["D4", "E4", "F#4", "G4", "A4", "B4", "C#5", "D5", "E5", "F#5"])); CARD = [91, 93, 88, 90, 90, 93, 85, 87, 92, 94, 88, 89, 90, 90, 93, 95, 88, 90]
TUNE = [STEP[d] for g in CARD for d in str(g)]; LOOP = {"85": "A4", "87": "B4", "88": "D5", "89": "E5", "90": "F#5", "92": "A5"}
P = {}; S = {k: Track(DUR) for k in ("drums", "bass", "pluck", "pad", "bells", "fx", "desk")}; KICKS = []
def note(i, t, n, l=0.4, v=80):
    for x in (n if isinstance(n, (list, tuple)) else [n]): P.setdefault(i, []).append((t, l, x, v))
def line(i, t, seq, v=80, legato=0.97):
    """seq: (note, length) one after another; None is a rest."""
    for n, l in seq:
        if n: note(i, t, n, l * legato, v)
        t += l
def up(n, o=1): return N(n) + 12 * o
def beat(at, k=0.0, s=1.0): S["drums"].add(kick(), at, k); KICKS.append((at, s))
def desk(a, b, g=-20, step=0.125, paper_at=(0.25, 0.75), stamps=()):
    """Percussion from the teacher's desk: keys and pencil taps for the sixteenths, a brush of paper between the beats, a rubber stamp for the snare."""
    for i, t in enumerate(np.arange(a, b - 1e-6, step)): S["desk"].add(key(0.85, 0.75) if i % 4 == 0 else tap([3100, 4300, 3500, 5000][i % 4], 0.5, 330), t, g + (1.5 if i % 4 == 0 else -1.5) + rng.uniform(-1.2, 1.2), 0.45 * (-1) ** i)
    for bar in np.arange(a, b - 1e-6, 1.0):
        for k in paper_at:
            if bar + k < b: S["desk"].add(paper(0.12, 2600, 13000, 90, 0.25, int((bar + k) * 8)), bar + k, g + 1, 0.2)
        for k in stamps:
            if bar + k < b: S["desk"].add(stamp(120), bar + k, g + 8, -0.05)
def hats(a, b, step=0.25, g=-22, off=0.0, accent=4):
    for i, t in enumerate(np.arange(a + off, b - 1e-6, step)): S["drums"].add(shaker() if step < 0.2 else hat(), t, g + 7 + (2.5 if i % accent == 0 else 0) + rng.uniform(-1, 1), rng.uniform(-0.25, 0.25))
def tom(at, n="D2", g=-6): t_ = tt(0.5); f = hz(n) * (1 + 0.6 * np.exp(-t_ * 30)); S["drums"].add(np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t_ * 9), at, g)
def roll(a, b, g0=-30, g1=-12):
    """A snare roll that tightens."""
    t = a
    while t < b: u = (t - a) / (b - a); x = tt(0.12); S["drums"].add(bp(rng.standard_normal((len(x), 2)), 700, 7500) * np.exp(-x * 34)[:, None], t, g0 + (g1 - g0) * u, rng.uniform(-0.1, 0.1)); t += 0.125 if u < 0.5 else 0.0625
def bassline(a, root, pat, g=-9, n2=None):
    for off, l, k in pat: S["bass"].add(sub(N(root) + k, l), a + off, g); S["bass"].add(lp(saw(hz(N(root) + k + 12), l) * adsr(int(l * SR), 0.004, 0.09, 0.35, 0.03), 900), a + off, g - 13)

# 1. Hello ------------------------------------------------------------------------------------------------------------
note("piano", T["key9"], "E5", 0.5, 62); note("piano", T["key1"], "D4", 0.75, 68)
b = T["born"]; note("pizz", b, ["D3", "A3", "D4", "E5"], 0.5, 92); [note("harp", b + i * 0.028, n, 1.6, 74) for i, n in enumerate(["D4", "F#4", "A4", "D5", "E5"])]; note("glock", b, "E6", 1, 62); note("glock", b + 0.25, "D6", 1.2, 58); note("slow", b, ["D3", "A3", "E4"], 2.2, 36)
S["fx"].add(reverse(crash(1.1, 5200)) , T["pull1"] - 1.0, -24)
# 2. The neighbors: her grades as an ostinato ---------------------------------------------------------------------------
for i in range(32): note("marimba", 4 + i * 0.25, TUNE[i], 0.24, 74 + (8 if i % 4 == 0 else 0) + min(10, i // 3))
for bar, (root, five, ch) in enumerate([("D3", "A2", ["F#4", "A4"]), ("B2", "F#3", ["D4", "A4"]), ("G2", "D3", ["D4", "B4"]), ("A2", "E3", ["C#4", "A4"])]):
    a = 4 + bar * 2
    for k in range(4): note("pizz", a + k * 0.5, root if k % 2 == 0 else five, 0.3, 82 if k == 0 else 70); note("pizz", a + k * 0.5 + 0.25, ch, 0.2, 54 + bar * 4)
    note("contra", a, up(root, -1), 0.9, 66 + bar * 4); note("contra", a + 1, up(five, -1 if bar != 1 else -2), 0.8, 60 + bar * 4)
desk(4, 8, -25, 0.25, (0.5,)); desk(8, 12, -23, 0.125); note("strings", 8, ["G3", "D4", "A4", "B4"], 2.02, 58); note("strings", 10, ["A3", "E4", "A4", "C#5"], 1.9, 68); line("flute", 8, [("D5", 1), ("G5", 0.5), ("F#5", 0.5), ("E5", 1), ("C#5", 0.5), ("E5", 0.4)], 70); hats(8, 12, 0.125, -31); note("glock", 10, ["E6", "A6"], 1.4, 62); note("timpani", 10, "A2", 0.8, 64)
for i, v in enumerate(["87", "88", "88", "85", "88", "87", "85", None, "87"]):  # the row with the empty seat: the same bar comes back later as the groove
    if v: note("marimba", 12.5 + i * 0.25, LOOP[v], 0.24, 78 - i * 2)
note("slow", 12, ["A3", "E4"], 3.0, 34)
# 3. By hand ------------------------------------------------------------------------------------------------------------
for i, t in enumerate(np.arange(15, 16.98, 0.07)): note("timpani", t, "B2", 0.2, 24 + i * 1.7)
note("timpani", 17, "B2", 1.0, 84); note("cello", 15, ["B2", "F#3"], 2.0, 52)
for i, t in enumerate(np.arange(17, 20, 0.25)): k = t < 19; note("pizz", t, (["B3", "F#4", "D4", "F#4"] if k else ["A#3", "F#4", "C#4", "F#4"])[i % 4], 0.2, 66 + (8 if i % 4 == 0 else 0))
for a, r in ((17, "B1"), (18, "A1"), (19, "F#1")): note("contra", a, r, 0.85, 72)
note("strings", 17, ["B2", "D4", "F#4"], 2.0, 42); note("strings", 19, ["A#2", "C#4", "E4"], 1.0, 46)
for i, v in enumerate([83, 81, 82, 84, 81]): note("marimba", T["hand"] + i * 0.42 + 0.44, ["D5", "B4", "C#5", "E5", "A#4"][i], 0.3, 88)
for a, seq, low in ((20, ["F#5", "D5", "B4", "D5"], ["B2", "F#3", "D4"]), (21, ["E5", "D5", "A4", "D5"], ["A2", "F#3", "D4"]), (22, ["D5", "B4", "G4", "B4"], ["G2", "D3", "B3"]), (23, ["C#5", "A#4", "F#4", "A#4"], ["F#2", "C#3", "A#3", "E4"])):
    for i, n in enumerate(seq): note("box", a + i * 0.25, up(n), 0.5, 82 if i == 0 else 66)
    note("slow", a, low, 1.05 if a < 23 else 1.6, 50 + (a - 20) * 5)
note("box", 24, up("F#5"), 0.8, 70); BEND = [(0, "bend", 0)] + [(24 + i * 0.04, "bend", -int(i * 210)) for i in range(16)] + [(27, "bend", 0)]
note("celesta", 24.74, "E5", 0.3, 74); note("celesta", 24.87, "D4", 0.3, 74); note("celesta", 25.24, "D4", 0.3, 78); note("celesta", 25.4, "E5", 0.8, 78)
for a, ch in ((26.0, ["D2", "G#2", "D3", "G#3", "B3"]), (26.6, ["C#2", "G2", "C#3", "G3", "A#3"])): note("piano", a, ch, 0.9, 92); note("brass", a, ch[1:4], 0.34, 88); note("timpani", a, ch[0], 0.8, 100); note("strings", a, [up(n) for n in ch[2:]], 0.3, 96); S["drums"].add(boom(1.3, 41), a, -8)
note("tremolo", 26.6, ["G3", "A#3", "C#4"], 0.9, 46); note("slow", 27.5, ["G2", "D3", "A#3"], 1.6, 44); note("slow", 29.0, ["A2", "E3", "G3", "C#4"], 1.0, 48); line("piano", 27.55, [("D4", 0.55), ("E5", 1.1), ("C#5", 0.8)], 66); line("celloSolo", 27.55, [("D3", 0.55), ("E4", 1.1), ("C#4", 0.8)], 62)
# 4. Undo, and another way ------------------------------------------------------------------------------------------------
note("pizz", T["ctrl"], ["D3", "D2"], 0.3, 96); note("pizz", T["z"], ["A3", "A2"], 0.3, 100)
S["pad"].add(supersaw(["G3", "D4", "A4", "B4"], 1.02, 700, 0.35, 0.05, 1700), 32.5, -13); S["pad"].add(supersaw(["A3", "E4", "B4", "C#5"], 0.5, 1700, 0.03, 0.04, 3200), 33.5, -12); S["pad"].add(supersaw(["D3", "A3", "E4", "F#4", "A4"], 2.0, 3600, 0.004, 0.5, 1100), 34, -10); S["bass"].add(sub("D2", 1.5, 0.004, 0.6), 34, -8); beat(34, -2); S["drums"].add(boom(2.0), 34, -12)
note("glock", 34, "E6", 1.2, 88); note("glock", 34.25, "D6", 1.5, 84); note("harp", 34, ["D3", "A3", "D4", "F#4", "A4", "E5"], 1.8, 78); note("strings", 32.6, ["G3", "D4", "B4"], 0.9, 46); note("strings", 33.5, ["A3", "E4", "C#5"], 0.5, 60); note("strings", 34, ["D3", "A3", "F#4", "E5"], 1.95, 60)
for i in range(16): S["pluck"].add(pluck(TUNE[i], 0.3, 0.3 + i * 0.05), 34 + i * 0.125, -27 + i * 0.5, 0.35 * (-1) ** i)
for t in (35, 35.5): beat(t, -6, 0.6)
S["fx"].add(riser(0.9, 300, 6000), 35.08, -21)
# 5. It reads the file ------------------------------------------------------------------------------------------------------
def groove(a, root, ch, tune, energy=1.0, clapg=-15):
    for k in range(4): beat(a + k * 0.5, -4 + 2 * energy, 1)
    for k in (0.5, 1.5): S["drums"].add(clap(), a + k, clapg)
    hats(a, a + 2, 0.5, -24, 0.25); hats(a, a + 2, 0.125, -33); bassline(a, root, [(0, 0.34, 0), (0.375, 0.2, 0), (0.75, 0.2, 7), (1.0, 0.3, 0), (1.375, 0.2, 12), (1.625, 0.3, 0)])
    for i in range(16): S["pluck"].add(pluck(tune[i % len(tune)], 0.26, 0.9), a + i * 0.125, -20 + (2.5 if i % 4 == 0 else 0) + rng.uniform(-0.8, 0.8), 0.4 * (-1) ** i)
    for k in (0.25, 0.75, 1.25, 1.75): S["pad"].add(supersaw(ch, 0.2, 2600 * energy, 0.004, 0.08, 900, seed=int(a * 8 + k * 4)), a + k, -19)
    S["pad"].add(supersaw(ch, 2.02, 900, 0.03, 0.06, seed=int(a)), a, -23)
desk(36, 38, -20, stamps=(0.5,)); desk(38, 42, -19, stamps=(0.5,)); desk(42, 44, -18, stamps=(0.5,)); groove(36, "D2", ["D4", "F#4", "A4", "E5"], TUNE[0:16]); groove(38, "B1", ["D4", "F#4", "A4", "B4"], TUNE[8:24]); groove(40, "G1", ["D4", "F#4", "G4", "B4"], TUNE[16:32]); groove(42, "A1", ["D4", "E4", "A4", "C#5"], TUNE[4:20], 1.15)
for a, arp in zip(C["words"][:4], (["F#4", "B4", "D5"], ["F#4", "B4", "D5", "F#5"], ["G4", "B4", "D5"], ["G4", "B4", "D5", "G5", "B5"])):
    tom(a - 0.02, "D2", -5); note("pizz", a - 0.02, [up(arp[0], -1), arp[0], arp[1]], 0.3, 98); note("brass", a - 0.02, [up(arp[0], -1), arp[0], arp[2]], 0.16, 62)
    for j, n in enumerate(arp): note("harp", a + 0.19 + j * 0.08, up(n), 0.8, 84); S["bells"].add(bell(up(n), 0.7, 0.6), a + 0.19 + j * 0.08, -29, -0.4 + 0.25 * j)
SCALE = ["A4", "B4", "C#5", "D5", "E5", "F#5", "G5", "A5", "B5", "C#6", "D6", "E6", "F#6", "G6", "A6", "B6", "C#7", "D7"]
for i, n in enumerate(SCALE): note("harp", C["words"][4] + 0.02 + i * 0.03, n, 0.6, 68 + i)
note("strings", 42, ["A3", "E4", "A4", "C#5"], 1.95, 64)
S["bells"].add(bell("D6", 1.6), 44, -17); S["bells"].add(bell("A6", 1.8), 44.06, -20); note("tremolo", 44, ["A3", "E4", "A4"], 1.78, 56); note("tremolo", 45, ["C#5", "E5"], 0.78, 70)
for i in range(14): n = "A1"; bassline(44 + i * 0.125, n, [(0, 0.1, 0)], -22 + i * 0.4)
roll(44.5, 45.8, -28, -9); desk(44, 45.75, -21, 0.0625); S["fx"].add(riser(1.8, 200, 9000, 2), 44.0, -9); beat(44, -3); S["drums"].add(boom(1.4), 44, -15)
# 6. The flight ---------------------------------------------------------------------------------------------------------------
S["drums"].add(boom(3.0, 36), 46, -3); S["drums"].add(crash(3.0), 46, -12, -0.2); S["drums"].add(crash(2.4, 4600), 50, -15, 0.25)
for a, root, ch, choir in ((46, "D2", ["A3", "D4", "F#4", "A4"], ["D4", "F#4", "A4"]), (48, "B1", ["F#3", "B3", "D4", "F#4"], ["D4", "F#4", "B4"]), (50, "G1", ["G3", "B3", "D4", "G4"], ["D4", "G4", "B4"]), (52, "A1", ["A3", "D4", "E4", "A4"], ["E4", "A4", "C#5"])):
    last = a == 52; span = 1.3 if last else 2.02
    note("strings", a, ch, span, 88); note("choir", a, choir, span, 78); note("horn", a, [ch[1], ch[2]], span, 70); S["pad"].add(supersaw(ch, span, 1500, 0.01, 0.1, 3000, seed=a), a, -17)
    for i in range(int(span / 0.125)):
        n = TUNE[(int((a - 46) * 8) + i) % 36]; S["pluck"].add(pluck(up(n) if i % 8 > 5 else n, 0.22, 1.0), a + i * 0.125, -19 + (3 if i % 4 == 0 else 0), 0.55 * (-1) ** i); note("pizz", a + i * 0.125, n, 0.12, 70 + (14 if i % 4 == 0 else 0))
        if i % 2 == 0: note("celloShort", a + i * 0.125, [root if N(root) >= 36 else up(root), up(root)], 0.16, 92 if i % 4 == 0 else 74)
    bassline(a, root, [(k * 0.25, 0.2, 0) for k in range(int(span / 0.25))], -10)
    for k in ((0, 0.75, 1.0, 1.75) if not last else (0, 0.75)): beat(a + k, -1 if k == 0 else -3)
    for k in ((0.5, 1.5) if not last else (0.5,)): S["drums"].add(clap(), a + k, -10); tom(a + k, "A2", -13)
    hats(a, a + span, 0.125, -26); note("timpani", a, up(root) if N(root) < 36 else root, 1.0, 96)
line("violins", 46, [("E5", 1.0), ("D5", 0.75), ("E5", 0.25), ("F#5", 0.75), ("E5", 0.25), ("D5", 0.5), ("A4", 0.5), ("B4", 0.5), ("D5", 0.5), ("E5", 0.5), ("F#5", 0.5), ("A5", 1.32)], 112); line("horn", 46, [("E4", 1.0), ("D4", 0.75), ("E4", 0.25), ("F#4", 0.75), ("E4", 0.25), ("D4", 0.5), ("A3", 0.5), ("B3", 0.5), ("D4", 0.5), ("E4", 0.5), ("F#4", 0.5), ("A4", 1.32)], 108); line("trumpet", 50, [("B4", 0.5), ("D5", 0.5), ("E5", 0.5), ("F#5", 0.5), ("A5", 1.3)], 84)
line("violins", 46, [(up("E5"), 1.0), (up("D5"), 0.75), (up("E5"), 0.25), (up("F#5"), 0.75), (up("E5"), 0.25), (up("D5"), 0.5), ("A5", 0.5), ("B5", 0.5), (up("D5"), 0.5), (up("E5"), 0.5), (up("F#5"), 0.5), (up("A5"), 1.32)], 88)
RAIN = ["D4", "E4", "F#4", "A4", "B4", "D5", "E5", "F#5", "A5", "B5", "D6", "E6"]
for i, l in enumerate(C["landings"]):  # one small note for each of the 862 that land before her
    S["bells"].add(pluck(up(RAIN[int(np.clip((int(l["text"]) - 74) / 2, 0, 11))]), 0.16, 0.5), l["at"], -33 + rng.uniform(-3, 1), l["pan"] * 0.85)
note("harmonic", 53.3, "A6", 0.66, 40)
# 7. Home -----------------------------------------------------------------------------------------------------------------------
a = T["land"]; S["drums"].add(boom(1.6, 44), a, -9); note("pizz", a, ["D3", "A3", "D4"], 0.5, 88); note("glock", a, "E6", 1.2, 74); note("glock", a + 0.5, "D6", 1.6, 70); note("slow", a, ["D3", "A3", "F#4"], 2.1, 48); note("slow", 56, ["D3", "B3", "G4"], 1.6, 46); line("piano", a, [("E5", 0.5), ("D5", 1.4)], 80)
for i, n in enumerate(["D3", "A3", "D4", "E4", "F#4", "A4", "D5", "A4", "G3", "D4", "G4", "A4", "B4", "D5"]): note("harp", a + i * 0.25, n, 1.4, 56 + (8 if i % 4 == 0 else 0))
note("pizz", 55.5, "E5", 0.2, 78); note("pizz", 55.75, "D5", 0.2, 74)
for bar, (root, ch) in enumerate([("E2", ["D4", "G4", "B4"]), ("A1", ["C#4", "G4", "A4"])]):
    a = 58 + bar
    for k in (0, 0.5): beat(a + k, -7, 0.7); note("pizz", a + k + 0.25, ch, 0.2, 62)
    bassline(a, root, [(0, 0.3, 0), (0.375, 0.2, 0), (0.75, 0.2, 7)], -12); hats(a, a + 1, 0.125, -33)
desk(58, 60, -21); desk(60, 62, -20, 0.25, stamps=(0, 0.5)); desk(62, 63.75, -22); 
for i, n in enumerate(["E5", "F#5", "G5", "A5", "B5", "C#6", "D6", "E6", "F#6"]): S["pluck"].add(pluck(n, 0.22, 0.6), 58.5 + i * 0.125, -25, -0.3 + i * 0.07)
for q, (root, ch) in enumerate([("F#2", ["A3", "D4", "F#4", "A4", "D5", "F#5", "A5"]), ("G2", ["B3", "D4", "G4", "B4", "D5", "G5", "B5"]), ("A2", ["C#4", "E4", "A4", "C#5", "E5", "A5", "C#6"]), ("B2", ["D4", "F#4", "B4", "D5", "F#5", "B5", "D6"])]):  # four quarters, seven values each
    a = T["fill"] + q * 0.5; beat(a, -5, 0.8); S["drums"].add(clap(), a, -21 + q); note("pizz", a, [root, ch[0], ch[1], ch[2]], 0.35, 88 + q * 4); bassline(a, root, [(0, 0.36, 0)], -12); note("strings", a, ch[1:4], 0.42, 58 + q * 7)
    for i, n in enumerate(ch): S["pluck"].add(pluck(n, 0.3, 0.8), a + i * 0.035, -22, -0.5 + i * 0.16)
note("glock", 62, ["D6", "F#6"], 1.0, 58); bassline(62, "A1", [(0, 0.4, 0), (0.75, 0.2, 0), (1.0, 0.3, 0), (1.625, 0.3, 7)], -13); hats(62, 64, 0.125, -33); note("strings", 62, ["A3", "D4", "E4"], 1.9, 42)
for k in (62, 62.5, 63, 63.5): beat(k, -8, 0.6)
# 8. The bar with a hole in it ------------------------------------------------------------------------------------------------------
def loop(a, root, full, g=0.0, drums=True):
    for i, v in enumerate(["87", "88", "88", None, "85", "88", "87", None, "85", "89", "87", None, "88", "92", "90", None]):
        if v and (full or i != 9): note("marimba", a + i * 0.125, LOOP[v], 0.12, 92 + g * 2); S["pluck"].add(pluck(LOOP[v], 0.24, 1.1), a + i * 0.125, -16 + g, 0.25 * (-1) ** i); note("pizz", a + i * 0.125, up(LOOP[v], -1), 0.12, 74 + g * 2)
    if drums:
        desk(a, a + 2, -19 + g, stamps=(0.5,))
        for k in (0, 0.75, 1.5): beat(a + k, -2 + g)
        for k in (0.5, 1.5): S["drums"].add(clap(), a + k, -13 + g)
        hats(a, a + 2, 0.125, -27 + g); bassline(a, root, [(0, 0.3, 0), (0.375, 0.2, 12), (0.75, 0.22, 0), (1.25, 0.2, 7), (1.5, 0.22, 0), (1.75, 0.2, 12)], -9 + g)
loop(64, "D2", False); loop(66, "B1", False); loop(68, "G1", False, -9, False); note("slow", 68, ["G2", "D3", "B3"], 2.3, 40); note("vibes", 68.86, "A4", 0.8, 74); note("vibes", 69.06, "E5", 1.4, 78)
note("slow", 70.3, ["A2", "E3", "D4"], 1.65, 38); note("piano", T["type8"], "D5", 0.24, 66); note("piano", T["type9"], "E5", 0.7, 72); S["fx"].add(riser(0.62, 400, 5200, 5), 71.36, -24)
a = T["enter"]; loop(a, "D2", True, 1.5); note("strings", a, ["D3", "A3", "F#4", "A4"], 1.95, 74); note("glock", a, "E6", 1.2, 90); note("glock", a + 0.25, "A6", 1.2, 74); note("brass", a, ["D3", "A3", "D4", "F#4"], 0.3, 78); S["drums"].add(crash(1.8, 5200), a, -19); S["pad"].add(supersaw(["D4", "F#4", "A4", "E5"], 1.95, 1600, 0.01, 0.1, seed=3), a, -20)
S["bells"].add(bell("E6", 1.2), a + 1.125, -19); note("glock", a + 1.125, "E6", 0.8, 96)  # the beat that was missing
# 9. The permanent record, in all seriousness -----------------------------------------------------------------------------------------
for a, l, low, mid, org in ((74, 0.98, ["D1", "D2"], ["A2", "D3", "F3"], ["D4", "F4", "A4", "D5"]), (75, 0.98, ["A#0", "A#1"], ["F2", "A#2", "D3"], ["D4", "F4", "A#4", "D5"]), (76, 0.62, ["A0", "A1"], ["E2", "A2", "C#3", "G3"], ["C#4", "E4", "G4", "A4"])):
    note("tuba", a, up(low[0]), l, 104); note("trombone", a, mid, l, 100); note("organ", a, org + [up(low[0])], l, 88); note("strings", a, [low[1], *mid], l, 92); note("timpani", a, low[1] if N(low[1]) >= 36 else up(low[1]), 0.9, 112); S["drums"].add(boom(1.6, 34), a, -9)
for i, t in enumerate(np.arange(76.08, 76.66, 0.055)): note("timpani", t, "A2", 0.1, 60 + i * 5)
for i in range(3): note("trumpet", 76.67 + i * 0.11, ["A4", "F#4"], 0.09, 92 + i * 6)
note("trumpet", 77, ["F#4", "A4", "D5"], 0.85, 112); note("horn", 77, ["D4", "F#4", "A4"], 0.9, 100); note("trombone", 77, ["D3", "A3"], 0.9, 92); note("tuba", 77, "D2", 0.8, 96); note("strings", 77, ["D3", "A3", "D4", "F#4", "A5", "D6"], 0.92, 100); note("timpani", 77, "D3", 0.9, 110); note("glock", 77, ["D6", "F#6", "A6"], 1.2, 84); S["drums"].add(crash(1.9), 77, -15)
for i, n in enumerate(["D4", "F#4", "A4", "D5", "F#5", "A5", "D6", "F#6", "A6"]): note("harp", 76.98 + i * 0.03, n, 0.9, 88)
# 10. Ranked. Zipped. Backed up. Asleep. ------------------------------------------------------------------------------------------------
for a, root, st, riff in ((78, "D2", ["F#4", "A4", "C5", "D5"], ["D5", "F#5", "A5", "F#5"]), (80, "G1", ["F4", "A4", "B4", "D5"], ["D5", "G5", "B5", "G5"]), (82, "A1", ["E4", "G4", "A4", "C#5"], ["C#5", "E5", "A5", "E5"])):
    for k in (0, 0.625, 1.0, 1.625): beat(a + k, -1 if k == 0 else -4)
    for k in (0.5, 1.5): S["drums"].add(clap(), a + k, -10)
    hats(a, a + 2, 0.125, -25); desk(a, a + 2, -18, stamps=(0.5,)); bassline(a, root, [(0, 0.17, 0), (0.25, 0.1, 12), (0.375, 0.14, 0), (0.625, 0.17, 0), (0.875, 0.1, 12), (1.0, 0.14, 0), (1.25, 0.12, 10), (1.375, 0.12, 12), (1.625, 0.15, 7), (1.8125, 0.12, 10)], -7)
    for k, l in ((0, 0.22), (0.375, 0.1), (1.125, 0.1), (1.375, 0.2)): note("brass", a + k, st, l, 100 if k == 0 else 84); note("strings", a + k, [up(n) for n in st[1:]], l, 72)
    for i, k in enumerate((0.25, 0.5, 0.75, 1.0, 1.25, 1.5, 1.75)): note("marimba", a + k, riff[i % 4], 0.12, 76)
    S["drums"].add(boom(1.0, 42), a, -12); S["drums"].add(crash(1.0, 5600), a, -20)
note("pizz", 84, ["D2", "D3", "A3", "D4"], 0.4, 92); beat(84, -3); S["pad"].add(supersaw(["D3", "A3", "D4", "F#4"], 1.2, 1400, 0.01, 0.6, 260, seed=9), 84, -17)
for t, n, v in ((84.5, "F#5", 70), (84.75, "A5", 60), (85, "D6", 70), (85.25, "A5", 56), (85.5, "B5", 64), (85.75, "G5", 54), (86, "A5", 60), (86.25, "F#5", 50), (86.5, "D5", 52)): note("box", t, up(n), 1.4, v)
note("slow", 84.4, ["D3", "A3", "F#4"], 1.5, 34); note("slow", 85.9, ["G2", "D3", "B3"], 1.2, 30)
# 11. Card day ------------------------------------------------------------------------------------------------------------------------------
HAND = {88: ["D2", "A2", "D3", "E3", "F#3", "A3"], 90: ["G2", "D3", "F#3", "A3", "B3", "D4"], 92: ["F#2", "D3", "A3", "D4", "F#4", "D4"], 94: ["B2", "F#3", "A3", "C#4", "D4", "F#4"], 96: ["G2", "D3", "A3", "B3", "F#4", "B3"], 98: ["E2", "B2", "G3", "D4", "F#4", "G4"]}
for a, h in HAND.items():
    if a < 94: [note("piano", a + i * 0.5, h[[0, 2, 4, 3][i]], 2.0 - i * 0.5, 46 + (6 if i == 0 else 0)) for i in range(4)]
    else: [note("piano", a + i * 0.25, h[[0, 1, 2, 3, 4, 3, 2, 3][i]], 1.95 - i * 0.2, 44 + (a - 94) * 1.6 + (7 if i == 0 else 0)) for i in range(8)]
for a, h in ((100, ["F#2", "D3", "A3", "D4"]), (101, ["G2", "D3", "B3", "D4"]), (102, ["A2", "E3", "A3", "D4"]), (103, ["A2", "E3", "G3", "C#4"])): [note("piano", a + i * 0.25, n, 1.0 - i * 0.2, 56 + (6 if i == 0 else 0)) for i, n in enumerate(h)]
SONG = [("E5", 1.0), ("D5", 0.5), ("A4", 0.5), ("B4", 1.0), ("D5", 0.5), ("F#5", 0.5), ("E5", 1.0), ("D5", 0.5), ("A4", 0.5), ("F#5", 0.75), ("E5", 0.25), ("D5", 0.5), ("B4", 0.5), ("D5", 0.5), ("E5", 0.5), ("F#5", 0.5), ("A5", 0.5), ("G5", 0.75), ("F#5", 0.25), ("E5", 1.0), ("F#5", 0.5), ("E5", 0.5), ("D5", 0.5), ("B4", 0.5), ("E5", 0.5), ("D5", 0.5), ("C#5", 0.95)]
t = 88.0
for i, (n, l) in enumerate(SONG):
    note("piano", t, n, l * 1.15, 62 + min(16, max(0, t - 92) * 1.6) - (6 if l <= 0.25 else 0))
    if t >= 96: note("violins", t, n, l * 1.02, 50 + (t - 96) * 6)
    if 94 <= t < 102: note("celloSolo", t, up(n, -1), l * 1.02, 56 + (t - 94) * 2)
    t += l
for a, l, ch, v in ((92, 2.05, ["F#2", "D3", "A3"], 32), (94, 2.05, ["B2", "F#3", "D4"], 40), (96, 2.05, ["G2", "D3", "B3", "F#4"], 46), (98, 2.05, ["E2", "B2", "G3", "D4"], 54), (100, 1.03, ["F#2", "D3", "A3", "D4"], 60), (101, 1.03, ["G2", "D3", "B3", "D4"], 66), (102, 1.03, ["A2", "E3", "A3", "D4"], 72), (103, 0.98, ["A2", "E3", "G3", "C#4", "A4"], 80)): note("slow", a, ch, l, v); note("contra", a, ch[0], l, v - 6)
note("choir", 100, ["A3", "D4", "F#4"], 1.03, 40); note("choir", 101, ["B3", "D4", "G4"], 1.03, 46); note("choir", 102, ["A3", "D4", "E4"], 1.03, 54); note("choir", 103, ["A3", "C#4", "E4", "G4"], 0.98, 62)
for i, n in enumerate(["A3", "C#4", "E4", "G4", "A4", "C#5", "E5", "G5", "A5", "C#6", "E6", "G6", "A6"]): note("harp", 103.36 + i * 0.048, n, 0.6, 58 + i * 3)
for i, tm in enumerate(np.arange(103.0, 103.97, 0.06)): note("timpani", tm, "A2", 0.1, 34 + i * 4)
S["fx"].add(riser(0.98, 220, 7500, 8), 103.0, -16); S["fx"].add(reverse(crash(0.9, 4200)), 103.1, -20)
# 12. The name --------------------------------------------------------------------------------------------------------------------------------
S["drums"].add(boom(3.2, 36), 104, -3); S["drums"].add(crash(3.2), 104, -12); S["drums"].add(crash(3.4, 4400), 108, -14)
for a, l, root, ch, cho in ((104, 2.0, "D2", ["D3", "A3", "D4", "F#4"], ["D4", "F#4", "A4"]), (106, 1.0, "G1", ["G3", "B3", "D4", "G4"], ["D4", "G4", "B4"]), (107, 1.0, "A1", ["A3", "C#4", "E4", "A4"], ["E4", "A4", "C#5"]), (108, 2.9, "D2", ["D3", "A3", "D4", "F#4", "A4"], ["D4", "F#4", "A4", "D5"])):
    note("strings", a, ch, l * 1.01, 96); note("choir", a, cho, l * 1.01, 84); note("horn", a, ch[1:3], l, 78); note("tuba", a, up(root) if N(root) < 38 else root, l * 0.95, 84); note("timpani", a, root if N(root) >= 36 else up(root), 1.0, 106); S["pad"].add(supersaw(ch, l + 0.02, 2400, 0.006, 0.12 if a < 108 else 1.6, 1200 if a == 108 else 3000, seed=a), a, -16)
    if a < 108:
        bassline(a, root, [(k * 0.25, 0.2, 0) for k in range(int(l * 4))], -10)
        for k in np.arange(0, l, 0.5): beat(a + k, -1 if k == 0 else -4)
        for k in np.arange(0.5, l, 1.0): S["drums"].add(clap(), a + k, -10)
        hats(a, a + l, 0.125, -26)
    else: S["bass"].add(sub(root, 2.6, 0.004, 1.6), a, -9); beat(a, 0)
for i in range(32): n = TUNE[i % 36]; S["pluck"].add(pluck(n, 0.24, 0.9), 104 + i * 0.125, -20 + (2.5 if i % 4 == 0 else 0), 0.5 * (-1) ** i)
THEME = [("E5", 1.0), ("D5", 0.5), ("F#5", 0.5), ("A5", 0.75), ("G5", 0.25), ("F#5", 0.5), ("E5", 0.5), ("E5", 0.5), ("D5", 2.3)]
line("violins", 104, THEME, 112); line("violins", 104, [(up(n), l) for n, l in THEME], 90); line("horn", 104, [(up(n, -1), l) for n, l in THEME], 108); line("trumpet", 104, THEME, 82)
note("glock", 104, "E6", 1.5, 96); note("glock", 105, "D6", 1.5, 90); note("glock", 108, "E6", 1.2, 90); note("glock", 108.5, "D6", 2.2, 88); S["bells"].add(bell("D5", 3.2, 1.6), 108.5, -20); S["bells"].add(bell("A5", 3.0, 1.5), 108.56, -23)
for i, n in enumerate(["D4", "A4", "D5", "F#5", "A5", "D6", "F#6", "A6", "D7"]): note("harp", 104 + i * 0.03, n, 1.2, 84); note("harp", 108 + i * 0.05, n, 2.4, 78)
# 13. One more ---------------------------------------------------------------------------------------------------------------------------------
note("piano", T["last8a"], "D5", 0.24, 54); note("piano", T["last8b"], "D5", 0.55, 58); a = T["lastBorn"]; note("pizz", a, ["G2", "D3", "B3", "D5"], 0.5, 90); note("glock", a, "D6", 0.6, 72); note("glock", a + 0.2, "D6", 1.0, 66); note("harp", a, ["G3", "B3", "D4", "G4", "D5"], 1.2, 64)
note("pizz", 114.4, ["A3", "C#4", "E4"], 0.2, 84); note("pizz", 114.65, ["D3", "D4", "F#4"], 0.35, 92); note("glock", 114.65, "D6", 0.5, 62)

# name: (General MIDI program, level, pan, room send, high-pass)
RACK = {"piano": (0, 6, -0.08, -9, 50), "celesta": (8, 2, 0.1, -7, 200), "glock": (9, -2, 0.25, -8, 500), "box": (10, 4, 0.05, -8, 250), "vibes": (11, 0, 0, -8, 150), "marimba": (12, 2, 0.15, -12, 120), "organ": (19, -7, 0, -6, 60), "contra": (32, 1, 0, -20, 35), "violins": (48, -1, -0.25, -7, 240), "celloSolo": (42, 1, 0.2, -7, 90), "cello": (42, -1, 0.25, -8, 60), "celloShort": (48, -5, 0.3, -11, 60), "tremolo": (44, -1, 0, -7, 120), "pizz": (45, 0.5, -0.1, -9, 70), "harp": (46, 0, -0.3, -8, 90), "timpani": (47, 2, 0.05, -8, 40), "strings": (48, -2, 0, -7, 90), "slow": (49, 0, 0, -6, 60), "choir": (52, -3, 0, -5, 200), "trumpet": (56, -6, 0.2, -7, 250), "trombone": (57, -5, -0.2, -8, 70), "tuba": (58, -4, 0, -10, 40), "horn": (60, -2, -0.3, -6, 110), "brass": (61, -1.5, 0.1, -9, 120), "flute": (73, 0, 0.2, -7, 300), "harmonic": (44, -6, 0, -4, 900)}
def play(k): prog, *_ = RACK[k]; return k, fluid(P[k], prog, DUR, cc=BEND if k == "box" else (), human=0.004 if k in ("pizz", "marimba", "celloShort", "timpani", "brass") else 0.007, seed=len(k) * 7 + prog)
if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True); missing = set(P) - set(RACK); assert not missing, missing
    with ThreadPoolExecutor(3) as ex:
        for k, x in ex.map(play, list(P)): sf.write(out / f"i-{k}.wav", x, SR, subtype="FLOAT"); print(f"{k:11s} notes {len(P[k]):4d}  peak {20 * np.log10(np.abs(x).max() + 1e-9):6.1f} dB")
    for k, tr in S.items(): sf.write(out / f"s-{k}.wav", tr.x, SR, subtype="FLOAT"); print(f"{k:11s} synth       peak {20 * np.log10(np.abs(tr.x).max() + 1e-9):6.1f} dB")
    (out / "kicks.json").write_text(json.dumps(KICKS)); (out / "rack.json").write_text(json.dumps(RACK))
