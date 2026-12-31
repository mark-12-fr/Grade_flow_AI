/** How the 91 behaves while it talks: small hops and nods that follow the voice. */
import voice from '../voice.json';
import { SCRIPT } from '../timeline';
import { clamp, hash, noise, prog, win } from './math';

/** Loudness of the voice, 0 to 1. Uses the recorded voice when there is one, otherwise the rhythm of the words being typed. */
export function talk(t: number, who?: 'other') {
  const v = voice as { rate: number; level: number[] }; if (v.level.length) return clamp(v.level[Math.floor(t * v.rate)] ?? 0);
  const l = SCRIPT.find((x) => t >= x.at && t <= x.at + x.dur && (x.who ?? '') === (who ?? '')); if (!l) return 0;
  const words = l.text.split(' ').length, p = prog(t, l.at, l.dur) * words, beat = Math.abs(Math.sin(p * Math.PI)); return win(t, l.at, l.at + l.dur, 0.08, 0.15) * (0.35 + 0.65 * beat) * (0.7 + 0.3 * hash(Math.floor(p)));
}
export function nod(t: number, who?: 'other') { const a = talk(t, who); return { turn: noise(t * 2.3, 4) * 1.6 * (0.35 + a) , sy: 1 + a * 0.055, sx: 1 - a * 0.025, hop: a * 0.05 }; }
