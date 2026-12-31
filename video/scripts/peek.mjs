// Quick look: node scripts/peek.mjs out.jpg 0.5 1.2 2.1 ...   (--samples 8 for shutter and lens, --cols 3, --width 640, --one saves full-size frames)
import { openBrowser, renderStill, selectComposition } from '@remotion/renderer';
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { browser, chromiumOptions, makeBundle } from './common.mjs';
const args = process.argv.slice(2); const flag = (n, d) => { const i = args.indexOf(`--${n}`); if (i < 0) return d; const v = args[i + 1]; args.splice(i, 2); return v; };
const ready = flag('bundle', ''); const cols = Number(flag('cols', 3)), width = Number(flag('width', 640)), samples = Number(flag('samples', 1)), quality = Number(flag('quality', 4)); const out = args.shift(); const times = args.map(Number);
const dir = path.join(path.dirname(out), `.peek-${process.pid}`); mkdirSync(dir, { recursive: true });
const t0 = Date.now(); const serveUrl = ready || await makeBundle(); const b = await openBrowser('chrome', { browserExecutable: browser, chromiumOptions });
const inputProps = { samples, quality }; const comp = await selectComposition({ serveUrl, id: 'Film', inputProps, browserExecutable: browser, chromiumOptions, puppeteerInstance: b, logLevel: 'error' });
const files = times.map((t, i) => path.join(dir, `${String(i).padStart(3, '0')}.jpg`)); const jobs = times.flatMap((t, i) => Array.from({ length: samples }, (_, k) => ({ i, k, frame: Math.round(t * 60) * samples + k, file: samples > 1 ? path.join(dir, `s${i}-${k}.png`) : files[i] })));
await Promise.all(Array.from({ length: 4 }, async () => { for (let j = jobs.shift(); j; j = jobs.shift()) await renderStill({ composition: comp, serveUrl, frame: Math.min(j.frame, comp.durationInFrames - 1), output: j.file, imageFormat: samples > 1 ? 'png' : 'jpeg', jpegQuality: samples > 1 ? undefined : 92, inputProps, browserExecutable: browser, chromiumOptions, puppeteerInstance: b, overwrite: true, logLevel: 'error', scale: 1, timeoutInMilliseconds: 60000 }); }));
if (samples > 1) for (const [i, f] of files.entries()) execFileSync('convert', [...Array.from({ length: samples }, (_, k) => path.join(dir, `s${i}-${k}.png`)), '-evaluate-sequence', 'mean', '-quality', '93', f]);
await b.close({ silent: true });
if (times.length === 1) execFileSync('cp', [files[0], out]); else execFileSync('montage', [...files.flatMap((f, i) => ['-label', `${times[i]}s`, f]), '-tile', `${cols}x`, '-geometry', `${width}x+6+6`, '-background', '#333', '-fill', 'white', '-pointsize', '16', '-quality', '90', out]);
rmSync(dir, { recursive: true, force: true }); console.log('peek', times.length, 'frames in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
