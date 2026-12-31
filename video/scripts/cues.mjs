// Writes every moment the sound needs (scene times, lines, landings, the groove) to audio/cues.json, straight from the film's own code.
import { build } from 'esbuild';
import { mkdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { ROOT } from './common.mjs';
const out = path.join(ROOT, 'out/cues.cjs'); mkdirSync(path.dirname(out), { recursive: true });
await build({ stdin: { resolveDir: path.join(ROOT, 'src'), loader: 'ts', contents: `
  import { writeFileSync } from 'node:fs';
  import { T, SCRIPT } from './timeline'; import { GROOVE } from './scenes/Inside'; import { GRADE_LIST } from './scenes/Flight'; import { handState } from './scenes/World'; import { wordAt } from './scenes/Another'; import { TEXTS } from './captured';
  const cards: number[] = [], cells: number[] = []; let k = 0, n = 0; for (let t = 17; t < 24.4; t += 1 / 240) { const h = handState(t); if (h.k !== k) { k = h.k; n = 0; cards.push(t); } if (h.n > n) { n = h.n; cells.push(t); } }
  const own = TEXTS[Object.keys(TEXTS)[11]]; writeFileSync(process.argv[2], JSON.stringify({ T, SCRIPT, words: [0, 1, 2, 3, 4].map(wordAt), groove: GROOVE.map((g) => ({ ...g, value: own[g.ref] || '89' })), landings: GRADE_LIST, handCards: cards, handCells: cells }));` },
  bundle: true, platform: 'node', format: 'cjs', outfile: out, loader: { '.html': 'text', '.css': 'text' }, logLevel: 'error', define: { 'process.env.NODE_ENV': '"production"' } });
process.argv[2] = path.join(ROOT, 'audio/cues.json'); createRequire(import.meta.url)(out); rmSync(out);
