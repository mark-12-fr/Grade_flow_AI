// Renders one stretch of the film: node scripts/render.mjs --from 8 --to 9 --samples 8 --quality 24 --out out/seg.mkv [--jobs 4] [--scale 1]
// --phases 2: neighbouring frames look through different parts of the lens and are blended (for slow shots). --lead: extra frames at the start that are only used for that blend.
// `samples` exposures per frame are rendered as separate pictures and averaged in linear light, which gives real motion blur and depth of field.
import { openBrowser, renderFrames, selectComposition } from '@remotion/renderer';
import { execFileSync, spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { browser, chromiumOptions, makeBundle } from './common.mjs';
const args = process.argv.slice(2); const flag = (n, d) => { const i = args.indexOf(`--${n}`); return i < 0 ? d : args[i + 1]; };
const from = Math.round(Number(flag('from', 0)) * 60), to = Math.round(Number(flag('to', 1)) * 60), N = Number(flag('samples', 1)), quality = Number(flag('quality', 16)), jobs = Number(flag('jobs', 4)), out = flag('out', 'out/seg.mkv'), scale = Number(flag('scale', 1)), P = Number(flag('phases', 1)), lead = Math.min(from, Number(flag('lead', 0)));
mkdirSync(path.dirname(out), { recursive: true }); const serveUrl = flag('bundle') && existsSync(flag('bundle')) ? flag('bundle') : await makeBundle(); const t0 = Date.now();
const inputProps = { samples: N, quality, phases: P }; const b = await openBrowser('chrome', { browserExecutable: browser, chromiumOptions }); const composition = await selectComposition({ serveUrl, id: 'Film', inputProps, browserExecutable: browser, chromiumOptions, puppeteerInstance: b, logLevel: 'error' });
const lin = (g) => ['r', 'g', 'b'].map((c) => `${c}='pow(val/65535,${g})*65535'`).join(':');
const mean = N * P > 1 ? `format=gbrp16le,lutrgb=${lin(2.2)},${N > 1 ? `tmix=frames=${N},select='eq(mod(n,${N}),${N - 1})',` : ''}${P > 1 ? `tmix=frames=${P},` : ''}${lead ? `select='gte(n,${lead})',` : ''}lutrgb=${lin((1 / 2.2).toFixed(6))},` : ''; const fast = N > 1;
const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(60 * N), '-c:v', fast ? 'mjpeg' : 'png', '-i', '-', '-vf', `${mean}setpts=N/60/TB,scale=out_color_matrix=bt709:out_range=tv,format=yuv444p10le`, '-r', '60', '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '6', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', out], { stdio: ['pipe', 'inherit', 'inherit'] });
// Pictures arrive in any order; they are handed to ffmpeg in the right one.
const waiting = new Map(); let first = 0, next = (from - lead) * N, chain = Promise.resolve();
const flush = () => { while (waiting.has(next)) { const buf = waiting.get(next); waiting.delete(next); next++; chain = chain.then(async () => { if (!ff.stdin.write(buf)) await once(ff.stdin, 'drain'); }); } };
await renderFrames({ composition, serveUrl, inputProps, frameRange: [(from - lead) * N, to * N - 1], outputDir: null, onFrameBuffer: (buf, frame) => { first ||= Date.now(); waiting.set(frame, buf); flush(); }, imageFormat: fast ? 'jpeg' : 'png', jpegQuality: fast ? 96 : undefined, concurrency: jobs, puppeteerInstance: b, browserExecutable: browser, chromiumOptions, onStart: () => {}, onFrameUpdate: () => {}, logLevel: 'error', timeoutInMilliseconds: 120000, scale, muted: true });
await chain; ff.stdin.end(); await once(ff, 'close'); await b.close({ silent: true }); const secs = (Date.now() - t0) / 1000;
console.log(`${out}: ${to - from} frames x ${N} in ${secs.toFixed(1)}s (${(((to - from) * N) / secs).toFixed(1)} exposures/s, ${(((to - from) * N - 1) / ((Date.now() - first) / 1000)).toFixed(2)} once running)`); void execFileSync;
