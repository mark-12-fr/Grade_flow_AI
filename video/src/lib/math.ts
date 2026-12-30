/** Small motion maths: everything in the film is a pure function of time in seconds. */
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const prog = (t: number, at: number, dur: number) => clamp((t - at) / dur);
export const fract = (x: number) => x - Math.floor(x);
export type Ease = (x: number) => number;
const pow = (n: number): Record<'in' | 'out' | 'io', Ease> => ({ in: (x) => x ** n, out: (x) => 1 - (1 - x) ** n, io: (x) => (x < 0.5 ? 2 ** (n - 1) * x ** n : 1 - (-2 * x + 2) ** n / 2) });
const p2 = pow(2), p3 = pow(3), p4 = pow(4), p5 = pow(5);
export const E = {
  lin: (x: number) => x, in2: p2.in, out2: p2.out, io2: p2.io, in3: p3.in, out3: p3.out, io3: p3.io, in4: p4.in, out4: p4.out, io4: p4.io, in5: p5.in, out5: p5.out, io5: p5.io,
  sine: (x: number) => 0.5 - 0.5 * Math.cos(Math.PI * x),
  outExpo: (x: number) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x)), inExpo: (x: number) => (x <= 0 ? 0 : 2 ** (10 * x - 10)),
  ioExpo: (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 2 ** (20 * x - 10) / 2 : (2 - 2 ** (-20 * x + 10)) / 2),
  back: (s = 1.70158): Ease => (x) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2,
  inBack: (s = 1.70158): Ease => (x) => (s + 1) * x ** 3 - s * x ** 2
};
export const tween = (t: number, at: number, dur: number, from: number, to: number, e: Ease = E.io3) => lerp(from, to, e(prog(t, at, dur)));
/** A window that rises at `a`, holds, and falls before `b`. */
export const win = (t: number, a: number, b: number, up = 0.3, down = up, e: Ease = E.io2) => Math.min(e(prog(t, a, up)), 1 - e(prog(t, b - down, down)));
/** Damped spring from 0 to 1 (f = swings per second, z = damping). */
export const spring = (t: number, at: number, f = 2.4, z = 0.42) => { const x = t - at; if (x <= 0) return 0; const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - z * z); return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + ((z * w) / wd) * Math.sin(wd * x)); };
/** A kick that starts at `at` and dies away: for bumps, nods and shakes. */
export const kick = (t: number, at: number, f = 4, decay = 6) => { const x = t - at; return x <= 0 ? 0 : Math.exp(-decay * x) * Math.sin(2 * Math.PI * f * x); };
export const hash = (n: number) => fract(Math.sin(n * 127.1 + 311.7) * 43758.5453123);
export const noise = (x: number, seed = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1; };
export type Key = [number, number, Ease?];
/** Keyframes: [time, value, ease into this key]. */
export const keys = (t: number, k: Key[]) => { if (t <= k[0][0]) return k[0][1]; for (let i = 1; i < k.length; i++) if (t <= k[i][0]) return lerp(k[i - 1][1], k[i][1], (k[i][2] ?? E.io3)(prog(t, k[i - 1][0], k[i][0] - k[i - 1][0]))); return k[k.length - 1][1]; };
const rgb = (s: string) => (s[0] === '#' ? [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)) : s.match(/[\d.]+/g)!.slice(0, 3).map(Number));
/** Blends two colours (#rrggbb or rgb()). */
export const mix = (a: string, b: string, t: number) => { const x = rgb(a), y = rgb(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], clamp(t)))).join(',')})`; };
