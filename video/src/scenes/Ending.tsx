/** Ctrl + Z, the name, and one more grade. */
import { AMBER, NAVY, Tile } from '../lib/Tile';
import { Prop, Stage } from '../lib/Stage';
import { HOME, Sheet, cellBox } from '../lib/Sheet';
import { Mark } from './Another';
import { markOnScreen } from './CardDay';
import { RECORD } from '../captured';
import { clamp, E, keys, kick, lerp, mix, prog, spring, win } from '../lib/math';
import { nod } from '../lib/act';
import { T } from '../timeline';

/* ---- Two keys that take it all back. ---- */
function Key({ x, w, label, at, t, face, ink }: { x: number; w: number; label: string; at: number; t: number; face: string; ink: string }) {
  const up = spring(t, at - 0.62, 2.2, 0.62), down = E.out3(prog(t, at - 0.045, 0.05)) - E.out2(prog(t, 31.96, 0.12)), off = E.in3(prog(t, 32.02, 0.3)); const H = 164, D = 34, deep = lerp(D, 7, down);
  return <div style={{ position: 'absolute', left: x, top: 630 + (1 - up) * 480 + off * 460, width: w, height: H + D }}>
    <div style={{ position: 'absolute', left: -7, right: -7, top: D - 3, height: H + 14, borderRadius: 36, background: 'rgba(3,6,14,.62)', filter: 'blur(3px)' }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: D, height: H, borderRadius: 30, background: mix(face, '#05070d', 0.55) }} />
    <div style={{ position: 'absolute', left: 0, right: 0, top: D - deep, height: H, borderRadius: 30, background: mix(face, '#05070d', 0.32), boxShadow: `0 ${deep}px 0 ${mix(face, '#05070d', 0.45)}` }} />
    <div style={{ position: 'absolute', left: 11, right: 11, top: D - deep + 5, height: H - 23, borderRadius: 23, background: `linear-gradient(180deg, ${mix(face, '#ffffff', 0.13)}, ${face})`, boxShadow: 'inset 0 2px 0 rgba(255,255,255,.28)', display: 'grid', placeItems: 'center', font: '740 62px/1 "Inter Big"', letterSpacing: '-0.03em', color: ink }}>{label}</div>
  </div>;
}
export function UndoKeys({ t }: { t: number }) {
  if (t < T.ctrl - 0.7 || t > 32.4) return null; const back = E.io3(prog(t, T.rewind, 1.5)), o = win(t, T.z, 32.1, 0.12, 0.2), R = 188, C = 2 * Math.PI * R; const hit = Math.max(0, kick(t, T.z, 1.4, 5));
  return <div style={{ position: 'absolute', inset: 0 }}>
    <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(ellipse 60% 62% at 50% 72%, rgba(5,8,18,${0.62 * win(t, T.ctrl - 0.6, 31.35, 0.5, 0.5)}), transparent)` }} />
    {/* A ring that unwinds as the night does. */}
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, opacity: o }}><g transform={`translate(960 722) rotate(-90) scale(${1 + hit * 0.05})`}><circle r={R} fill="none" stroke="rgba(255,255,255,.10)" strokeWidth={7} /><circle r={R} fill="none" stroke={AMBER} strokeWidth={7} strokeLinecap="round" strokeDasharray={`${C * (1 - back)} ${C * 2}`} /></g></svg>
    <Key x={960 - 194} w={210} label="Ctrl" at={T.ctrl} t={t} face="#2b406d" ink="#eaf1fb" /><Key x={960 + 30} w={164} label="Z" at={T.z} t={t} face="#f5a524" ink={NAVY} />
  </div>;
}

/* ---- 91 becomes the bar of the G. ---- */
const S = 330, MX = 960 - S / 2, MY = 158; const BAR = { x: MX + (40.5 / 64) * S, y: MY + S / 2, w: (19 / 64) * S, h: (6 / 64) * S };
const GRADES = RECORD.slice(7).flatMap((r) => r.slice(5, 59)).filter((v): v is number => typeof v === 'number'); const GW = 96, GH = 54;
/** Every grade in its own cell, lit once by a wave that starts at the bar. */
function Field({ t }: { t: number }) {
  const r = 60 + E.out2(prog(t, T.logo, 2.6)) * 1500, on = E.io2(prog(t, T.logo - 0.4, 0.8)), sweep = 60 + E.io2(prog(t, T.url + 0.6, 2.4)) * 1500; const cells = [];
  for (let j = 0; j < 20; j++) for (let i = 0; i < 20; i++) { const x = i * GW + GW / 2, y = j * GH + GH / 2, d = Math.hypot(x - BAR.x, y - BAR.y), wave = Math.exp(-(((d - r) / 130) ** 2)) + 0.5 * Math.exp(-(((d - sweep) / 120) ** 2)) * prog(t, T.url + 0.6, 0.2), here = clamp((r - d) / 160); const mid = clamp((Math.hypot((x - 960) / 1.75, y - 470) - 230) / 230); const o = (0.13 * here + 0.6 * wave) * mid; if (o < 0.012) continue;
    cells.push(<div key={`${i}.${j}`} style={{ position: 'absolute', left: i * GW, top: j * GH, width: GW, height: GH, display: 'grid', placeItems: 'center', font: '600 24px/1 Inter', color: mix('#8fb0e8', '#ffd58a', clamp(wave * 1.3)), opacity: o * on }}>{GRADES[(i * 37 + j * 101) % GRADES.length]}</div>); }
  return <div style={{ position: 'absolute', inset: 0 }}><div style={{ position: 'absolute', inset: 0, opacity: on * 0.55, backgroundImage: 'linear-gradient(rgba(120,155,220,.16) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(120,155,220,.16) 1.5px, transparent 1.5px)', backgroundSize: `${GW}px ${GH}px`, WebkitMaskImage: `radial-gradient(ellipse 520px 330px at 960px 470px, transparent 45%, #000 100%), radial-gradient(circle at ${BAR.x}px ${BAR.y}px, #000 ${r}px, transparent ${r + 180}px)`, WebkitMaskComposite: 'source-in' }} />{cells}</div>;
}
const LETTERS = [...'Grade'].map((c) => ({ c, k: 0 })).concat([...'Flow'].map((c) => ({ c, k: 1 })), [...'AI'].map((c) => ({ c, k: 2 }))); const TAG = 'Every grade, right where it belongs.';
/** Width of a piece of text in the page's own font. */
const wide = (s: string, font: string, spacing: number) => { const c = document.createElement('canvas').getContext('2d')!; c.font = font; return c.measureText(s).width + s.length * spacing; };
export function Logo({ t }: { t: number }) {
  if (t < T.morph) return null; const m = markOnScreen(Math.min(t, T.logo)); const wake = spring(t, T.morph, 2.8, 0.4), p = E.io4(prog(t, T.morph + 0.22, 0.78)), n = nod(t); const swell = 1 + 0.16 * wake * (1 - p);
  const w = lerp(m.w * swell, BAR.w, p), h = lerp(m.h * swell * 1.12, BAR.h, p), arc = Math.sin(p * Math.PI) * -90; const x = lerp(m.x, BAR.x, p), y = lerp(m.y, BAR.y, p) + arc; const flat = E.io2(prog(t, T.logo - 0.12, 0.2)); const ring = E.io3(prog(t, T.logo + 0.02, 0.85)), hold = 1 + 0.03 * E.io2(prog(t, T.logo, 7)); const talk = t > T.logo + 0.4 ? n : { turn: 0, sy: 1, sx: 1, hop: 0 };
  const from = 340 + 164 + 66 + wide('GradeFlow AI. ', '520 30.5px Inter', -0.366), tw = wide(TAG, '520 30.5px Inter', -0.366), fly = E.io3(prog(t, T.tag, 0.6)); const pop = spring(t, T.logo - 0.03, 2.3, 0.45);
  return <div style={{ position: 'absolute', inset: 0 }}>
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 54% 30%, #1c2e52 0%, #0b1220 62%)', opacity: E.io2(prog(t, T.morph + 0.12, 0.72)) }} />
    <Field t={t} />
    <div style={{ position: 'absolute', inset: 0, transformOrigin: '960px 470px', transform: `scale(${hold})` }}>
      <div style={{ position: 'absolute', left: BAR.x, top: BAR.y, width: 1100, height: 1100, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: 'radial-gradient(circle, rgba(245,165,36,.30), transparent 62%)', opacity: win(t, T.logo - 0.1, T.logo + 1.7, 0.12, 1.5) }} />
      {t > T.logo - 0.06 && <div style={{ position: 'absolute', left: MX, top: MY, transformOrigin: `${(40.5 / 64) * 100}% 50%`, transform: `scale(${lerp(0.42, 1, pop)})`, opacity: clamp(pop * 3), filter: 'drop-shadow(0 34px 70px rgba(0,0,0,.45))' }}><div style={{ transform: `scale(1)` }}><Mark size={S} ring={0} bar={0} tile="#24375f" /><svg width={S} height={S} viewBox="0 0 64 64" style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>{ring > 0 && <path d="M47 32A15 15 0 1 1 44.3 23.4" pathLength={1} fill="none" stroke="#fff" strokeWidth={6} strokeLinecap="round" strokeDasharray="1 2" strokeDashoffset={1 - ring} />}</svg></div></div>}
      {/* 91 itself. */}
      <div style={{ position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, transform: `rotate(${lerp(m.turn, 0, p) + Math.sin(p * Math.PI) * -9 + talk.turn * 1.5 * flat}deg) skewX(${lerp(-m.skew, 0, p)}deg) scale(${1 + (talk.sy - 1) * 1.1 * flat + 0.2 * Math.max(0, kick(t, T.logo, 2.2, 5))},${1 + (talk.sy - 1) * 2.6 * flat})`, borderRadius: lerp(h * 0.1, h / 2, p), background: AMBER, opacity: clamp(prog(t, T.morph, 0.1)), boxShadow: `inset 0 ${h * 0.035 * (1 - flat)}px 0 rgba(255,255,255,.38), inset 0 ${-h * 0.05 * (1 - flat)}px 0 rgba(120,60,0,.16), 0 ${26 * wake * (1 - flat)}px ${60 * (1 - flat)}px rgba(8,14,30,${0.42 * (1 - flat)})`, display: 'grid', placeItems: 'center', font: `750 ${h * 0.74}px/1 "Inter Big"`, letterSpacing: '-0.035em', color: NAVY }}><span style={{ opacity: 1 - prog(t, T.logo - 0.34, 0.2) }}>91</span></div>
      {/* The name: a letter in every cell. */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 548, display: 'flex', justifyContent: 'center', font: '800 136px/1.12 Inter' }}>{LETTERS.map((l, i) => { const at = T.logo + 0.42 + i * 0.05, s = spring(t, at, 2.6, 0.5), box = win(t, at - 0.12, at + 0.62, 0.1, 0.45); return <span key={i} style={{ position: 'relative', display: 'inline-block', marginLeft: i === 9 ? 32 : 0, letterSpacing: l.k === 1 ? '-0.02em' : '-0.04em', fontWeight: l.k === 1 ? 400 : 800, color: ['#fff', '#cbd5e1', '#f5a524'][l.k], whiteSpace: 'pre' }}><i style={{ position: 'absolute', left: 0, right: 0, top: 6, bottom: 2, border: '2px solid #60a5fa', opacity: box * 0.8, background: `rgba(96,165,250,${0.12 * box})` }} /><span style={{ display: 'inline-block', opacity: clamp(s * 2), transform: `translateY(${(1 - s) * -84}px)` }}>{l.c}</span></span>; })}</div>
      {t >= T.tag && <div style={{ position: 'absolute', left: lerp(from + tw / 2, 960, fly), top: lerp(992, 762, fly), transform: `translate(-50%,-50%) scale(${lerp(30.5 / 48, 1, fly)})`, font: '520 48px/1 Inter', letterSpacing: '-0.012em', color: '#eaf1fb', whiteSpace: 'pre' }}>{TAG}</div>}
    </div>
  </div>;
}

/* ---- After the end: the next cell. ---- */
const NEXT = cellBox('I21'), ROW = RECORD[20] as (string | number | null)[];
export function Sting({ t }: { t: number }) {
  const zoom = keys(t, [[T.cut, 7.1], [T.end, 6.7, E.lin]]), hair = 1.5 / zoom; const s = t < T.last8a ? '' : t < T.last8b ? '8' : '88', born = spring(t, T.lastBorn, 2.6, 0.38), n = nod(t, 'other'); const pop = t < T.last8b ? kick(t, T.last8a, 3, 14) : kick(t, T.last8b, 3, 14); const look = E.back(2)(prog(t, T.lastBorn + 0.12, 0.45)), yes = Math.max(0, kick(t, 114.4, 1.6, 3.2));
  return <div style={{ position: 'absolute', inset: 0, background: '#0b1220', overflow: 'hidden' }}>
    <Stage cam={{ x: cellBox('H21').x - 6, y: HOME.cy, zoom, lens: 20, cy: 500 }}>
      <Prop w={2} h={2}><Sheet day={0} hair={hair} ink={0} /></Prop>
      {(['G21', 'H21'] as const).map((r, i) => { const b = cellBox(r); return <Prop key={r} x={b.x} y={b.y} w={b.w} h={b.h}><div style={{ display: 'grid', placeItems: 'center', height: b.h, font: `600 ${b.h * 0.6}px/1 "Inter Big"`, letterSpacing: '-0.03em', color: '#48618f' }}>{String(ROW[6 + i])}</div></Prop>; })}
      <Prop x={HOME.x} y={HOME.y} w={HOME.w} h={HOME.h} origin="50% 100%"><Tile w={HOME.w} h={HOME.h} lift={HOME.h * (0.05 + yes * 0.5)} turn={7 * look} /></Prop>
      <Prop x={NEXT.x} y={NEXT.y} w={NEXT.w} h={NEXT.h} origin="50% 100%">{t < T.lastBorn ? <>
        <svg width={NEXT.w} height={NEXT.h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}><rect width={NEXT.w} height={NEXT.h} fill="#0f1a2e" stroke="#2fbf71" strokeWidth={hair * 3.2} /><rect x={NEXT.w - hair * 5} y={NEXT.h - hair * 5} width={hair * 10} height={hair * 10} fill="#2fbf71" stroke="#0b1220" strokeWidth={hair * 1.6} /></svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `750 ${NEXT.h * 0.74}px/1 "Inter Big"`, letterSpacing: '-0.035em', color: '#eaf1fb', transform: `scale(${1 + pop * 0.14})` }}>{s}<span style={{ width: hair * 3, height: NEXT.h * 0.66, marginLeft: s ? hair * 6 : 0, background: '#2fbf71', opacity: t > T.last8a || Math.floor((t - T.cut) * 2.2) % 2 === 0 ? 1 : 0 }} /></div>
      </> : <Tile text="88" color="#7fb4ff" w={NEXT.w} h={NEXT.h} life={clamp(0.45 + born * 1.2)} lift={NEXT.h * (born * 0.16 + n.hop * 2.4 + yes * 0.5 + Math.max(0, kick(t, 112.8, 1.6, 4)) * 0.35)} turn={n.turn - 5 * look} sx={(0.86 + 0.14 * born) * n.sx} sy={(1.16 - 0.16 * born) * n.sy} />}</Prop>
    </Stage>
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 46%, transparent 34%, rgba(4,8,18,.82) 100%)' }} />
  </div>;
}
