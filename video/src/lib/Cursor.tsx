/** The teacher's pointer, with a small ring when it clicks. */
import { clamp, E, keys, prog, type Key } from './math';
export interface Move { at: number; x: number; y: number }
/** Position of the pointer over a list of stops. */
export function cursorAt(t: number, m: Move[]) { const kx: Key[] = m.map((p) => [p.at, p.x, E.io3]), ky: Key[] = m.map((p) => [p.at, p.y, E.io2]); return { x: keys(t, kx), y: keys(t, ky) }; }
export function Cursor({ t, x, y, clicks = [], size = 30, opacity = 1 }: { t: number; x: number; y: number; clicks?: number[]; size?: number; opacity?: number }) {
  const press = Math.max(0, ...clicks.map((c) => (t < c - 0.07 ? 0 : t < c ? prog(t, c - 0.07, 0.07) : 1 - prog(t, c, 0.16)))); const last = clicks.filter((c) => t >= c).pop(); const r = last === undefined ? 1 : prog(t, last, 0.5);
  return <div style={{ position: 'absolute', left: x, top: y, opacity }}>
    {r < 1 && <div style={{ position: 'absolute', left: 0, top: 0, width: size * 2.4, height: size * 2.4, transform: `translate(-50%,-50%) scale(${E.out3(r)})`, borderRadius: '50%', border: `${size * 0.09}px solid #2563eb`, opacity: 1 - r }} />}
    <svg width={size} height={size * 1.25} viewBox="0 0 24 30" style={{ position: 'absolute', left: -size * 0.12, top: -size * 0.08, transformOrigin: '15% 10%', transform: `scale(${1 - clamp(press) * 0.16})`, filter: `drop-shadow(0 ${size * 0.08}px ${size * 0.12}px rgba(0,0,0,.35))` }}><path d="M3 2v20.5l5.2-4.7 3.4 8 3.7-1.6-3.4-7.8 7.1-.5L3 2Z" fill="#0f172a" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" /></svg>
  </div>;
}
