"""Every sound that is not music: keys, paper, the printer, the night, and the way the numbers talk. All made from noise and sine waves."""
import sys
from pathlib import Path
import soundfile as sf
from dsp import *
from score import C, T, DUR, LOOP

F, A, V = Track(DUR), Track(DUR), Track(DUR)  # effects, background, the numbers' own voices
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
    g = np.random.default_rng(seed); n = int(dur * SR); t = np.arange(n) / SR; u = t / dur; e = np.where(u < at, (u / at) ** 1.3, np.maximum(0, 1 - (u - at) / (1 - at)) ** 1.6); body = bp(g.standard_normal((n, 2)), lo, hi) * 0.4; cr = np.zeros((n, 2)); k = max(3, int(dens * dur))
    for p in g.integers(0, n, k): cr[p] += g.normal(0, 1, 2) * g.uniform(0.3, 1)
    crack = bp(cr, 900, 9000) * 9; wob = 1 + 0.5 * np.interp(t, np.arange(0, dur + 0.03, 0.03), g.uniform(-1, 1, len(np.arange(0, dur + 0.03, 0.03)))); return (body * wob[:, None] + crack) * e[:, None]
def swish(dur=0.4, lo=700, hi=5200, up=True, at=0.6, seed=0): return whoosh(dur, lo, hi, up, at, seed)
def fx(s, at, g=-12, p=0.0): F.add(s, at, g, p)

# 1 and 2: typed, born, and the light goes on
fx(key(), T["key9"], -13); fx(key(), T["key1"], -13); fx(pop(300, 2.6, 0.14), T["born"], -11); fx(thud(90, 0.3, 0.3), T["born"], -18); fx(pop(420, 1.6), 2.36, -24)
fx(whoosh(1.9, 180, 2100, False, 0.42, 1), 3.95, -14); fx(whoosh(2.3, 160, 1500, True, 0.55, 2), 7.75, -13); fx(pop(520, 1.7), 6.36, -23)
last = 0
for i in range(200):
    t = 8.9 + 1.6 * i / 200; v = round(863 * (1 - (1 - i / 200) ** 3))
    if v - last >= 17 and t: fx(tap(2100 + v * 2.2, 0.3, 420), t, -27, 0.45); last = v
fx(whoosh(1.0, 260, 2600, True, 0.7, 3), 12.05, -16); fx(bell("E6", 0.5, 0.3), 13.12, -30, 0.35)
# 3: by hand, all night
fx(paper(1.8, 300, 3600, 46, 0.7, 4), 15.15, -14); fx(whoosh(1.7, 90, 700, True, 0.8, 5), 15.25, -14); fx(thud(48, 0.9, 0.9), 17.0, -7); fx(paper(0.3, 700, 6000, 90, 0.15, 6), 16.98, -13); fx(pop(360, 1.8), 16.05, -21)
for i in range(5): t = T["hand"] + i * 0.42; fx(swish(0.26, 900, 4200, True, 0.4, 10 + i), t, -24, -0.3); fx(stamp(100 + i * 5), t + 0.44, -11, 0.3)
last = 0
for t in C["handCells"]:
    if t > 19.2 and t - last > (0.075 if t < 20.9 else 0.052): fx(key(rng.uniform(0.9, 1.15), rng.uniform(0.6, 1)), t, -21 + rng.uniform(-3, 1.5), rng.uniform(-0.3, 0.3)); last = t
for i, t in enumerate(C["handCards"]): fx(paper(max(0.13, 0.32 - i * 0.016), 1200, 9000, 80, 0.3, 30 + i), t - 0.03, -13 - i * 0.25, -0.25)
for i, t in enumerate(np.arange(17.5, 24.4, 0.5)): fx(tap(3300 if i % 2 else 2500, 0.18, 210), t, -25 + i * 0.6, 0.5)
fx(whoosh(0.95, 260, 1700, True, 0.75, 6), 23.75, -17)
for i, t in enumerate((24.98, 25.12)): fx(swish(0.3, 420, 2600, i == 0, 0.5, 40 + i), t, -14, 0.4 - 0.8 * i)
for t in (24.55, 25.05, 25.45): fx(thud(46, 0.32, 0.1), t, -11); fx(thud(42, 0.3, 0.1), t + 0.16, -15)
fx(swish(0.42, 300, 3800, True, 0.75, 8), 25.55, -19); fx(key(1.25, 1.3), T["wrong"], -9); fx(thud(55, 0.6, 1), T["wrong"], -7)
t_ = tt(0.26); fx((np.sign(np.sin(TAU * 98 * t_)) * 0.3 + np.sign(np.sin(TAU * 103.5 * t_)) * 0.3) * np.exp(-t_ * 7) * np.minimum(1, t_ / 0.004), 26.6, -23); fx(whoosh(1.4, 120, 520, False, 0.3, 9), 27.4, -22)
# 4: undo
fx(whoosh(0.4, 200, 1300, True, 0.7, 11), 29.42, -21, -0.3); fx(whoosh(0.4, 220, 1500, True, 0.7, 12), 29.67, -21, 0.3); fx(key(1.7, 1.5), T["ctrl"] - 0.012, -5, -0.15); fx(thud(82, 0.2, 0.5), T["ctrl"], -9); fx(key(1.5, 1.6), T["z"] - 0.012, -4, 0.15); fx(thud(96, 0.2, 0.5), T["z"], -8)
fx(key(1.3, 0.8), 31.97, -13); fx(whoosh(0.8, 160, 2200, False, 0.35, 13), 32.12, -13); fx(pop(300, 1.9, 0.12), 32.9, -15); fx(paper(0.2, 900, 7000, 90, 0.2, 14), 32.86, -19); fx(pop(470, 1.8), 33.07, -15)
g_ = tt(0.95); u = g_ / 0.95; fr = 420 * (4.6 ** u); fx(sum(np.sin(TAU * np.cumsum(fr * m) / SR + m) / m for m in (1, 2, 3)) * np.sin(np.pi * u) ** 1.2 * (1 + 0.3 * np.sin(TAU * 23 * g_)), 32.84, -30, 0.1)
fx(whoosh(0.6, 260, 3000, True, 0.55, 15), 34.88, -16); fx(tap(1800, 0.4, 160), T["page"] + 0.45, -21); fx(whoosh(0.32, 420, 2600, False, 0.8, 16), 35.7, -15); fx(stamp(70), T["drop"], -6); fx(pop(240, 1.9, 0.14), T["drop"] + 0.05, -14)
# 5: reading
for t, k in ((36.92, 0), (37.72, 1), (43.66, 2)): fx(tap(3000 + k * 500, 0.25, 200), t, -20); S_ = bell("A6" if k < 2 else "D7", 0.35, 0.3); fx(S_, t, -31)
fx(whoosh(0.42, 380, 4200, True, 0.75, 17), 37.62, -17)
for i, w in enumerate(C["words"][:4]): fx(stamp(84 + i * 6), w - 0.03, -9); fx(whoosh(0.42, 500, 5200, True, 0.65, 50 + i), w + 0.12, -17, -0.2 + 0.13 * i)
for i in range(18): fx(tap(2400 + i * 170, 0.25, 320), C["words"][4] + 0.02 + i * 0.03, -24, -0.6 + (i // 9) * 1.1)
fx(whoosh(0.4, 300, 3600, False, 0.45, 18), T["wordsEnd"] - 0.02, -16)
for i in range(16): fx(tap(1700 + i * 190, 0.2, 380), 43.36 + 0.64 * (i / 16) ** 0.8, -26 + i * 0.35)
fx(pop(380, 2.0, 0.12), T["hundred"] + 0.36, -13); fx(swish(0.36, 900, 5200, True, 0.6, 19), T["hundred"] + 0.5, -22, 0.5); fx(tap(2600, 0.3, 200), T["hundred"] + 0.72, -22, 0.5)
t = 45.0
while t < 45.8: u = (t - 45) / 0.8; fx(tap(rng.uniform(1300, 3600), 0.5, 260), t, -31 + 15 * u, rng.uniform(-0.3, 0.3)); t += 0.036 - 0.018 * u
# 6: 863 at once
fx(whoosh(1.3, 200, 5200, False, 0.12, 20), 45.98, -5); fx(paper(1.1, 700, 9000, 190, 0.1, 21), 46.0, -7)
for i in range(170): t = 46 + rng.exponential(0.28); fx(tap(rng.uniform(1400, 5200), 0.5, 230), t, -21 - (t - 46) * 9, rng.uniform(-1, 1))
for t, d, g, p0, sd in ((46.42, 0.7, -10, 0.7, 1), (47.25, 0.8, -13, -0.8, 2), (48.1, 0.9, -14, 0.6, 3), (49.0, 0.9, -14, -0.6, 4), (49.95, 1.0, -13, 0.5, 5), (51.3, 1.0, -14, -0.4, 6), (52.4, 1.0, -12, 0.0, 7)): fx(whoosh(d, 260, 2900, sd % 2 == 0, 0.5, 60 + sd), t, g, p0)
for l in C["landings"]: fx(tap(rng.uniform(2600, 5400), 0.35, 420), l["at"], -33 + rng.uniform(-3, 2), l["pan"] * 0.9)
d = 0.7; t_ = tt(d); u = t_ / d; fr = hz("A6") * (hz("D5") / hz("A6")) ** (u ** 1.15) * (1 + 0.006 * np.sin(TAU * 7 * t_)); fx((np.sin(TAU * np.cumsum(fr) / SR) + 0.15 * np.sin(TAU * 2 * np.cumsum(fr) / SR)) * np.minimum(1, t_ / 0.05) * np.minimum(1, (d - t_) / 0.03) * (0.5 + 0.5 * u), T["land"] - d, -21); fx(whoosh(0.72, 260, 1900, False, 0.85, 22), T["land"] - 0.68, -14)
fx(stamp(64), T["land"], -4); fx(thud(50, 0.7, 0.6), T["land"], -8); fx(paper(0.25, 800, 7000, 90, 0.1, 23), T["land"], -13)
# 7 and 8: on the page
fx(pop(420, 1.7), 55.5, -19); fx(whoosh(0.85, 240, 2400, False, 0.5, 24), 56.98, -15); fx(whoosh(0.3, 500, 2600, True, 0.6, 25), 57.8, -20); fx(click(), 58.3, -9); fx(pop(300, 1.8, 0.1), 58.42, -19)
for i in range(16): fx(tap(2000 + i * 90, 0.2, 380), 58.46 + 1.05 * i / 16, -30)
fx(bell("A5", 0.7, 0.5), 59.55, -22); fx(bell("D6", 0.9, 0.5), 59.63, -22); fx(whoosh(0.42, 300, 3400, False, 0.55, 26), 59.68, -15)
for q in range(4):
    for i in range(7): fx(tap(1500 + 260 * i, 0.5, 260), T["fill"] + q * 0.5 + i * 0.035, -20, -0.3 + 0.2 * q)
fx(whoosh(0.4, 300, 3000, True, 0.55, 27), 62.22, -16)
for t in (62.7, 63.2): fx(click(), t, -9, 0.3); fx(paper(0.26, 1200, 9000, 70, 0.3, int(t * 10)), t + 0.02, -13)
fx(whoosh(0.7, 240, 2600, True, 0.6, 28), 63.3, -16)
for h in C["groove"]:
    if not h["gap"] and not (T["type8"] - 0.55 < h["at"] < T["enter"] - 0.01): fx(tap(1250, 0.4, 210), h["at"], -26 if h["at"] < 68.4 or h["at"] >= 72 else -33)
fx(whoosh(0.5, 240, 2600, False, 0.5, 29), 68.3, -15); fx(whoosh(0.55, 300, 3400, True, 0.7, 31), 70.22, -16); fx(click(), 70.5, -8); fx(key(), T["type8"], -9); fx(key(), T["type9"], -9); fx(key(1.45, 1.4), T["enter"] - 0.01, -6); fx(pop(330, 2.2, 0.13), T["enter"] + 0.03, -10); fx(pop(420, 1.6), 72.5, -20)
# 9: for the record
fx(whoosh(0.75, 200, 1900, False, 0.7, 32), 73.3, -13); fx(whoosh(1.5, 120, 1100, True, 0.45, 33), 74.05, -14); fx(whoosh(0.6, 200, 2200, True, 0.6, 34), 76.36, -15)
def marker(d=0.6, f=2300, seed=0):
    t = tt(d); u = t / d; g = np.random.default_rng(seed); e = np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.05); w = 1 + 0.35 * np.sin(TAU * 17 * t + 2 * np.sin(TAU * 3 * t)); sq = np.sin(TAU * np.cumsum(f * (1 + 0.10 * np.sin(TAU * 2.1 * t) + 0.04 * u)) / SR); return bp(g.standard_normal((len(t), 2)), 1500, 6200) * (e * w)[:, None] * 0.45 + (sq * e * 0.05 * (w - 0.6))[:, None]
fx(marker(0.58, 2500, 1), 76.74, -11)
# 10: the list of small miracles
for i in range(10): fx(tap(3200 - i * 170, 0.5, 200), 78.06 + i * 0.065, -17, 0.6 - i * 0.09)
fx(whoosh(0.5, 300, 3600, False, 0.3, 35), 77.96, -12); fx(marker(0.36, 2700, 2), 78.85, -15); fx(bell("A5", 0.6, 0.4), 78.92, -21); fx(click(), 80.02, -9); fx(whoosh(0.5, 300, 3600, False, 0.3, 36), 79.96, -14)
for i in range(5): fx(pop(260 + i * 40, 1.8, 0.09), 80.26 + i * 0.07, -18, -0.6 + 0.3 * i)
for k in range(13): fx(tap(2100 + k * 170, 0.3, 260), 80.16 + (k + 1) / 13.99 * 0.95, -17, -0.7 + k * 0.115)
for i in range(46): t = 81.2 + 0.31 * (i / 46) ** 0.85; fx(tap(1500 + 95 * i, 0.22, 520), t, -15, -0.6 + i / 40)
fx(whoosh(0.32, 700, 6500, True, 0.9, 37), 81.2, -16); fx(stamp(88), 81.52, -8); fx(pop(260, 1.7, 0.12), 81.53, -14)
fx(whoosh(0.5, 300, 3600, False, 0.3, 38), 81.96, -14); fx(whoosh(0.55, 200, 1900, True, 0.55, 39), 82.1, -15, 0.5); fx(pop(430, 1.9), 82.12, -17, -0.4); fx(pop(520, 1.9), 83.0, -17, -0.4); fx(thud(80, 0.2, 0.4), 82.5, -15, 0.4)
for i in range(9): fx(tap(2400, 0.2, 500), 82.8 + 0.07 * i, -31, 0.5)
fx(click(), T["night"] + 0.36, -8, 0.3); fx(whoosh(0.9, 130, 3400, False, 0.25, 41), T["night"] + 0.36, -14); fx(whoosh(0.95, 140, 620, False, 0.75, 42), 85.75, -21); fx(thud(74, 0.35, 0.9), 86.68, -12); fx(tap(1500, 0.5, 200), 86.69, -18)
b_ = tt(1.2); breath = lambda f, d, s: sweep(d, f, f * (1.5 if s else 0.7), 0.7, lambda u: np.sin(np.pi * u) ** 1.4, 70 + s); fx(breath(700, 0.7, 1), 85.95, -33); fx(breath(620, 0.95, 0), 86.95, -31)
# 11: card day
for i in range(7):
    t0 = 88.35 + i * 0.25; d = 0.19; t_ = tt(d); e = np.minimum(1, t_ / 0.012) * np.minimum(1, (d - t_) / 0.03); m = lp(saw(112 + 3 * (i % 2), d) + 0.5 * saw(226, d), 1300) * 0.35 + 0.05 * np.sin(TAU * 1780 * t_ * (1 + 0.02 * u.mean())); fx(m * e, t0, -21, -0.1); fx(bp(nz(len(t_)), 1900, 6800) * (e * (0.7 + 0.3 * np.sign(np.sin(TAU * 46 * t_))))[:, None] * 0.35, t0, -20); fx(tap(1400, 0.6, 240), t0 + d, -21); fx(paper(0.2, 1500, 9000, 50, 0.4, 80 + i), t0 + 0.02, -24)
fx(paper(0.95, 800, 7000, 60, 0.6, 90), 90.4, -14); fx(marker(0.3, 900, 9) * 0.6, 91.02, -17); fx(stamp(110), 91.3, -17); fx(whoosh(1.2, 220, 1800, True, 0.5, 43), 91.2, -17); fx(paper(0.3, 900, 7000, 50, 0.2, 91), 92.3, -18); fx(paper(1.1, 700, 6500, 66, 0.5, 92), 92.35, -14); fx(marker(0.62, 2200, 3), T["mark"], -10); fx(tap(1800, 0.5, 260), T["mark"] - 0.02, -15)
fx(pop(360, 2.2, 0.13), T["morph"], -11); fx(whoosh(0.85, 240, 3800, True, 0.88, 44), 103.16, -11)
# 12 and 13
for i in range(11): fx(tap(2200 + i * 130, 0.4, 260), T["logo"] + 0.46 + i * 0.05, -20, -0.5 + i * 0.1)
fx(swish(0.62, 500, 3800, True, 0.55, 45), T["tag"], -19)
for i in range(29): fx(key(0.8, rng.uniform(0.5, 0.8)), T["url"] + 0.8 * i / 29, -29, rng.uniform(-0.2, 0.2))
fx(key(), T["last8a"], -13); fx(key(), T["last8b"], -13); fx(pop(340, 2.5, 0.14), T["lastBorn"], -11); fx(pop(420, 1.7), 112.82, -22); fx(pop(360, 1.9), 114.42, -17, -0.4); fx(pop(430, 1.9), 114.44, -17, 0.4)

# the background: a quiet room, crickets, a morning
def bed(a, b, g, fi=0.6, fo=0.6, lo=90, hi=900, seed=1): n = int((b - a) * SR); t = np.arange(n) / SR; x = bp(np.random.default_rng(seed).standard_normal((n, 2)), lo, hi, 1); A.add(x * (np.minimum(1, t / fi) * np.minimum(1, (b - a - t) / fo))[:, None], a, g)
bed(0, 4.4, -51, 0.3, 1.2); bed(17, 30.2, -49, 3, 0.05); bed(110.95, 115.4, -51, 0.02, 0.5); bed(84.4, 88.4, -50, 1, 1); bed(88, 91.4, -49, 1, 0.5, 200, 2400); bed(91, 104, -52, 1, 1, 300, 3200, 5)
def crickets(a, b, g, fi, fo, seed):
    r = np.random.default_rng(seed); t = a; f = r.uniform(3900, 4700); p = r.uniform(-0.9, 0.9)
    while t < b:
        k = min(1, (t - a) / fi, max(0, (b - t) / fo)); q = tt(0.017); s = np.sin(TAU * f * q) * np.sin(np.pi * q / 0.017)
        for i in range(3): A.add(s, t + i * 0.026, g + 20 * np.log10(max(k, 1e-3)), p)
        t += 0.56 + r.normal(0, 0.02)
for i in range(3): crickets(20.5 + i * 0.17, 30.2, -34 - i * 2, 3, 0.1, 5 + i); crickets(84.6 + i * 0.13, 88.8, -30 - i * 2, 0.9, 1.4, 15 + i)
def birds(a, b, g, seed, gap=(0.5, 1.3)):
    r = np.random.default_rng(seed); t = a + r.uniform(0, 0.4)
    while t < b:
        base, p, kind = r.uniform(2900, 4700), r.uniform(-0.9, 0.9), r.integers(0, 3); lv = g + r.uniform(-7, 0); k = min(1, (t - a) / 1.2 + 0.1, (b - t) / 1.5)
        for i in range(r.integers(2, 6)): d = r.uniform(0.05, 0.12); q = tt(d); sh = base * (1 + (0.22 * np.sin(np.pi * q / d) if kind == 0 else 0.3 * q / d if kind == 1 else -0.25 * q / d + 0.05 * np.sin(TAU * 45 * q))); A.add(np.sin(TAU * np.cumsum(sh) / SR) * np.sin(np.pi * q / d) ** 1.3, t, lv + 20 * np.log10(max(k, 1e-3)), p); t += d + r.uniform(0.02, 0.07)
        t += r.uniform(*gap)
birds(87.3, 93.5, -31, 3); birds(88.2, 104, -35, 4, (0.8, 2.2)); birds(94, 103.6, -38, 6, (1.0, 2.6))

# how they talk: one little note per word of the caption, and a feather-light patter for the typing
QUIET = (94, 104.2); r = np.random.default_rng(4)
for l in C["SCRIPT"]:
    other = l.get("who") == "other"; scale = ["D6", "B5", "A5", "D6", "F#6"] if other else ["E5", "D5", "A4", "B4", "E5", "A5"]; txt, span = l["text"], max(0.35, l["dur"] * 0.82); soft = QUIET[0] <= l["at"] < QUIET[1]; pos = 0; words = txt.split(" ")
    for i, w in enumerate(words):
        t = l["at"] + pos / len(txt) * span; n = scale[(i * 2 + len(w)) % len(scale)]
        if any(c.isdigit() for c in w): pair = "".join(c for c in w if c.isdigit())[:2]; seq = {"91": ("E5", "D4"), "19": ("D4", "E5"), "89": ("D5", "E5"), "88": ("D6", "D6"), "86": ("D5", "B4")}[pair]; [V.add(blip(q, 0.16), t + k * 0.11, -20) for k, q in enumerate(seq)]
        elif not soft: V.add(blip(n, 0.12, 1.08 if i % 3 else 0.94), t, -25.5 + r.uniform(-1.5, 1), r.uniform(-0.1, 0.1))
        pos += len(w) + 1
    for i in range(0, len(txt)):
        if txt[i] != " ": V.add(tap(r.uniform(3800, 5200), 0.3, 700), l["at"] + i / len(txt) * span, -41 if soft else -38, r.uniform(-0.25, 0.25))
if __name__ == "__main__":
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    for k, tr in (("sfx", F), ("amb", A), ("talk", V)): sf.write(out / f"x-{k}.wav", tr.x, SR, subtype="FLOAT"); print(k, "peak", round(20 * np.log10(np.abs(tr.x).max() + 1e-9), 1), "dB")
