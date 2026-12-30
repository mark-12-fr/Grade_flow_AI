// Bundles the film once so several renders can share it: node scripts/bundle.mjs out/bundle
import { cpSync, rmSync } from 'node:fs';
import { makeBundle } from './common.mjs';
const to = process.argv[2] ?? 'out/bundle'; const dir = await makeBundle(); rmSync(to, { recursive: true, force: true }); cpSync(dir, to, { recursive: true }); console.log(to);
