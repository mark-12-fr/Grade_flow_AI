// Renders the whole film in small pieces, several browsers at a time, and can be stopped and started again: node scripts/film.mjs [--jobs 4] [--only 20,30]
// Then: node scripts/film.mjs --join puts the pieces together with the sound.
import { spawn } from 'node:child_process';
import { appendFileSync, cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { ROOT, makeBundle } from './common.mjs';
const args = process.argv.slice(2); const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const DIR = path.resolve(ROOT, flag('dir', 'out/film')), BUNDLE = path.resolve(ROOT, flag('bundle', 'out/bundle')), JOBS = Number(flag('jobs', 4)), SCALE = flag('scale', '1');
/**
 * What each stretch needs: from, to, exposures per frame, frames that share one lens, exposures inside the 3D scenes.
 * Fast moves get many exposures (motion blur). Slow, tilted shots share a lens between two frames (depth of field). Flat, calm shots need few.
 */
const PLAN = [
  [0, 3.8, 3, 1, 2], [3.8, 6.3, 12, 1, 2], [6.3, 7.6, 5, 2, 2], [7.6, 10.2, 11, 1, 2], [10.2, 12, 7, 2, 2], [12, 13.1, 12, 1, 2], [13.1, 15, 4, 2, 2], [15, 17.3, 10, 1, 2], [17.3, 20, 6, 2, 2], [20, 24.3, 7, 1, 2], [24.3, 25.5, 3, 1, 2], [25.5, 26.7, 6, 1, 2], [26.7, 30, 3, 1, 2],
  [30, 30.5, 6, 1, 2], [30.5, 32.1, 16, 1, 2], [32.1, 33.2, 8, 1, 2], [33.2, 34.9, 3, 1, 2], [34.9, 37, 10, 1, 2], [37, 37.6, 5, 2, 2], [37.6, 38.1, 12, 1, 2], [38.1, 42, 8, 1, 2], [42, 43.4, 6, 1, 2], [43.4, 45, 4, 1, 2], [45, 46, 8, 1, 2],
  [46, 46.65, 6, 1, 4], [46.65, 54, 1, 1, 24],
  [54, 54.55, 8, 1, 2], [54.55, 56.9, 3, 1, 2], [56.9, 58.3, 10, 1, 2], [58.3, 59.65, 3, 1, 2], [59.65, 60.1, 12, 1, 2], [60.1, 62.1, 6, 2, 2], [62.1, 62.6, 10, 1, 2], [62.6, 63.3, 4, 1, 2], [63.3, 64, 12, 1, 2], [64, 68.3, 7, 2, 2], [68.3, 68.8, 12, 1, 2], [68.8, 70.2, 3, 1, 2], [70.2, 70.8, 12, 1, 2], [70.8, 72, 6, 2, 2], [72, 74, 9, 1, 2],
  [74, 75.2, 12, 1, 2], [75.2, 76.3, 7, 2, 2], [76.3, 77, 12, 1, 2], [77, 78, 4, 1, 2], [78, 79, 10, 1, 2], [79, 80, 6, 2, 2], [80, 80.6, 10, 1, 2], [80.6, 82, 7, 1, 2], [82, 82.8, 10, 1, 2], [82.8, 84, 6, 2, 2], [84, 84.4, 3, 1, 2], [84.4, 85.4, 8, 1, 2], [85.4, 87, 5, 1, 2], [87, 88, 2, 1, 2],
  [88, 94, 1, 1, 20], [94, 98, 1, 2, 12], [98, 101.4, 1, 2, 20], [101.4, 102.9, 1, 1, 44], [102.9, 104, 8, 1, 4],
  [104, 105.6, 8, 1, 2], [105.6, 107.2, 3, 1, 2], [107.2, 108, 8, 1, 2], [108, 111, 2, 1, 2], [111, 112.4, 2, 1, 2], [112.4, 115.5, 5, 1, 2]
];
const CUTS = new Set([54, 74, 78, 80, 82, 84, 88, 111].map((s) => s * 60)); const flight = (f) => f >= 46 * 60 && f < 54 * 60, card = (f) => f >= 88 * 60 && f < 104 * 60;
const pieces = PLAN.flatMap(([a, b, n, p, q]) => {
  const from = Math.round(a * 60), to = Math.round(b * 60), cost = n * (0.45 + (flight(from) ? q * 0.12 : card(from) ? q * 0.28 : 0)), k = Math.max(1, Math.round(((to - from) * cost) / 110)), out = [];
  for (let i = 0; i < k; i++) { const x = from + Math.round(((to - from) * i) / k), y = from + Math.round(((to - from) * (i + 1)) / k); out.push({ from: x, to: y, n, p, q, lead: p > 1 && !CUTS.has(x) && x > 0 ? p - 1 : 0, cost: (y - x) * cost, file: path.join(DIR, `${String(x).padStart(4, '0')}-${String(y).padStart(4, '0')}.mkv`) }); } return out;
});
const run = (cmd, a, opt = {}) => new Promise((ok, no) => { const c = spawn(cmd, a, { cwd: ROOT, stdio: ['ignore', 'pipe', 'pipe'], ...opt }); let log = ''; c.stdout?.on('data', (d) => (log += d)); c.stderr?.on('data', (d) => (log += d)); c.on('close', (code) => (code ? no(new Error(log.slice(-1500))) : ok(log))); });
if (args.includes('--list')) { console.log(pieces.length, 'pieces,', Math.round(pieces.reduce((s, p) => s + p.cost, 0) / 60), 'core minutes'); process.exit(0); }
if (!args.includes('--join')) {
  mkdirSync(DIR, { recursive: true }); if (!existsSync(BUNDLE)) cpSync(await makeBundle(), BUNDLE, { recursive: true });
  const [lo, hi] = (flag('only') ?? '0,999').split(',').map((s) => Number(s) * 60); const todo = pieces.filter((p) => p.from >= lo && p.from < hi && !existsSync(`${p.file}.ok`)); const total = todo.reduce((s, p) => s + p.cost, 0); let done = 0; const t0 = Date.now(), log = path.join(DIR, 'progress.log');
  appendFileSync(log, `start: ${todo.length} pieces, ${Math.round(total / 60)} core minutes\n`);
  await Promise.all(Array.from({ length: JOBS }, async () => { for (let p = todo.shift(); p; p = todo.shift()) {
    const go = () => run('node', ['scripts/render.mjs', '--bundle', BUNDLE, '--from', String(p.from / 60), '--to', String(p.to / 60), '--samples', String(p.n), '--phases', String(p.p), '--lead', String(p.lead), '--quality', String(p.q), '--scale', SCALE, '--jobs', '1', '--out', p.file]);
    try { await go(); } catch (e) { appendFileSync(log, `retry ${p.file}: ${e.message.slice(-300)}\n`); await go(); }
    writeFileSync(`${p.file}.ok`, ''); done += p.cost; const min = (Date.now() - t0) / 60000; appendFileSync(log, `${path.basename(p.file)} ${Math.round((100 * done) / total)}% after ${min.toFixed(1)} min, about ${((min * (total - done)) / done).toFixed(0)} min left\n`);
  } }));
  appendFileSync(log, 'all pieces done\n'); console.log('done');
} else {
  const missing = pieces.filter((p) => !existsSync(`${p.file}.ok`)); if (missing.length) throw new Error(`${missing.length} pieces are missing, first: ${missing[0].file}`);
  const list = path.join(DIR, 'list.txt'); writeFileSync(list, pieces.map((p) => `file '${p.file}'`).join('\n')); const sound = path.resolve(ROOT, flag('sound', 'out/mix.wav')), out = path.resolve(ROOT, flag('out', 'out/gradeflow-film.mp4'));
  // A breath of grain keeps the dark blue skies free of stripes.
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', list, '-i', sound, '-vf', 'setpts=N/60/TB,noise=c0s=2:c0f=t,format=yuv420p', '-r', '60', '-c:v', 'libx264', '-preset', flag('preset', 'medium'), '-crf', flag('crf', '17'), '-maxrate', '24M', '-bufsize', '48M', '-profile:v', 'high', '-aq-mode', '3', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out]); console.log(out, (statSync(out).size / 1e6).toFixed(1), 'MB');
}
