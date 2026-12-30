// Shared by the preview and render scripts: bundles the film once and says which browser to use.
import { bundle } from '@remotion/bundler';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const local = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
export const browser = process.env.CHROME ?? (existsSync(local) ? local : undefined); // undefined: Remotion downloads its own
export const chromiumOptions = { gl: process.env.GL === 'none' ? null : (process.env.GL ?? 'swangle'), disableWebSecurity: false };
/** The captured app screens are HTML and CSS files, brought in as text. */
export const webpackOverride = (c) => ({ ...c, module: { ...c.module, rules: [{ test: /captured[\\/].*\.(html|css)$/, type: 'asset/source' }, ...(c.module?.rules ?? []).map((r) => (r && typeof r === 'object' && r.test instanceof RegExp && r.test.test('x.css') ? { ...r, exclude: /captured/ } : r))] } });
export const makeBundle = () => bundle({ entryPoint: path.join(ROOT, 'src/index.ts'), webpackOverride, onProgress: () => {} });
