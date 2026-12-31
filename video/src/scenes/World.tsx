/** Scenes 1 to 4: the cell, the class record, moving by hand at night, the mistake, and the rewind. One set, one camera. */
import { AMBER, GREEN, INK, NAVY, RED, Tile } from '../lib/Tile';
import { Prop, Stage, type Cam } from '../lib/Stage';
import { HOME, NAME, SEAT, SHEET_H, SHEET_W, Sheet, cellBox } from '../lib/Sheet';
import { Paper, type Cells } from '../lib/Paper';
import { SF9, TEXTS, at9, GRADE_CELLS, RECORD } from '../captured';
import { clamp, E, keys, kick, lerp, mix, noise, prog, spring, tween, win } from '../lib/math';
import { nod } from '../lib/act';
import { T } from '../timeline';

const WALL_X = HOME.cx - SF9.w / 2, WALL_Y = -40; // the blank form stands along the top edge of the sheet
/** A cell of the form as a point of the standing wall. */
const onWall = (ref: string) => { const b = at9(ref); return { x: WALL_X + b.x, z: SF9.h - b.y - b.h, w: b.w, h: b.h }; };
const NAMES = Object.keys(TEXTS);
const DATA_REFS = ['D9', 'D10', 'K10', 'K12', 'AD24', 'AD50', ...['36', '38', '41'].flatMap((r) => 'D E F G H I J K L N O P'.split(' ').map((c) => c + r)), ...[51, 53, 56, 59, 62, 66, 69].flatMap((r) => ['M', 'N', 'O', 'P'].map((c) => c + r)), ...GRADE_CELLS];

/** Which report card the teacher is typing, and how many of its cells are done. */
export function handState(t: number) {
  if (t < 20.9) return { k: 0, n: t < T.hand + 0.4 ? 0 : t < 19.7 ? Math.floor((t - T.hand - 0.4) / 0.42) + 1 : Math.floor(lerp(5, 54, E.in2(prog(t, 19.7, 1.1)))), age: t - T.hand };
  const marks = [20.9, 21.55, 22.05, 22.45, 22.75, 23.0, 23.2, 23.4, 23.58, 23.76, 23.92, 24.06, 24.2, 24.3]; let k = 1; while (k < 13 && t >= marks[k]) k++;
  const a = marks[k - 1], b = marks[k] ?? 99; return { k, n: k === 13 ? 0 : Math.floor(prog(t, a + (b - a) * 0.12, (b - a) * 0.8) * 54.99), age: t - a };
}
const fill = (k: number, n: number) => (c: Cells) => { const own = TEXTS[NAMES[k]]; DATA_REFS.forEach((ref) => { const e = c.text(ref); if (!e) return; const g = GRADE_CELLS.indexOf(ref); const on = ref === 'D9' ? true : g >= 0 && g < n; e.style.visibility = on ? 'visible' : 'hidden'; if (on) e.textContent = own[ref] ?? ''; }); c.root.querySelectorAll<HTMLElement>('.xl-missing').forEach((e) => { e.style.background = 'none'; }); };

const camera = (t: number): Cam => ({
  x: keys(t, [[0, HOME.cx], [T.pull1, HOME.cx], [6.0, 402, E.io3], [T.pull2, 422, E.sine], [10.2, 1150, E.io3], [T.seat, 1270, E.lin], [13.1, 800, E.io4], [T.tip, 812, E.lin], [17.2, HOME.cx, E.io3], [17.5, HOME.cx + 4, E.lin], [18.7, 846, E.io2], [T.rush, 856, E.sine], [24.4, HOME.cx + 330, E.io2]]) + noise(t * 0.35, 1) * 2,
  y: keys(t, [[0, HOME.cy], [T.pull1, HOME.cy], [6.0, 588], [T.pull2, 580, E.sine], [10.2, 318], [T.seat, 318, E.lin], [13.1, 566, E.io4], [T.tip, 566], [17.3, 180], [24.4, 40, E.io2]]),
  z: keys(t, [[0, 0], [T.tip, 0], [17.2, 252], [17.5, 254, E.lin], [18.7, 408, E.io2], [T.rush, 416, E.sine], [24.4, 600, E.io2]]),
  zoom: keys(t, [[0, 12.2], [T.born, 11.7, E.lin], [T.pull1, 10.6, E.io2], [6.0, 2.62, E.io4], [T.pull2, 2.5, E.lin], [10.2, 0.92, E.io4], [T.seat, 0.84, E.lin], [13.1, 3.3, E.io4], [T.tip, 3.05, E.lin], [17.2, 0.8, E.io4], [17.5, 0.803, E.lin], [18.7, 1.16, E.io2], [T.rush, 1.2, E.lin], [24.4, 1.62, E.io2]]),
  pitch: keys(t, [[0, 0], [T.pull2, 0], [10.2, 34], [T.seat, 36, E.lin], [13.1, 0, E.io4], [T.tip, 0], [17.3, 79, E.io3], [24.4, 84, E.io2]]),
  yaw: keys(t, [[0, 0], [T.pull1, 0], [6.0, 5], [T.pull2, 7, E.lin], [10.2, 40], [T.seat, 43, E.lin], [13.1, 4, E.io4], [T.tip, 3], [17.3, 0]]),
  roll: keys(t, [[0, 0], [T.pull2, 0], [10.2, -14], [T.seat, -15, E.lin], [13.1, 0, E.io4]]),
  eye: keys(t, [[0, 2600], [T.pull2, 2600], [10.2, 1500], [T.seat, 1500], [13.1, 2600], [T.tip, 2600], [17.3, 1900]]), lens: keys(t, [[0, 26], [T.pull1, 26], [6.0, 14], [T.pull2, 14], [10.2, 8], [T.seat, 8], [13.1, 12], [17.3, 10]])
});
/** How far in front of the point looked at the 91 is: the wide shot of the class record keeps it sharp. */
const depth91 = (c: Cam) => { const r = Math.PI / 180, p = (c.pitch ?? 0) * r, y = (c.yaw ?? 0) * r; return ((HOME.cy - c.y) * Math.sin(p) - (HOME.cx - c.x) * Math.sin(y) * Math.cos(p)) * c.zoom; };

/** How open the tired eyes are. */
const lids = (t: number) => Math.min(1 - win(t, 22.25, 22.6, 0.13, 0.17), 1 - win(t, 23.2, 23.68, 0.16, 0.24), 1 - E.io2(prog(t, T.close, 0.42)) + (t > T.open ? 0.42 * win(t, T.open, T.open + 0.26, 0.12, 0.12) + E.io3(prog(t, T.open + 0.24, 0.42)) : 0));

function Hopper({ from, to, at, dur, text }: { from: string; to: string; at: number; dur: number; text: string }) {
  return (t: number) => { const p = E.io2(prog(t, at, dur)); if (t < at || p >= 1) return null; const a = cellBox(from), b = onWall(to); const up = Math.sin(p * Math.PI) * 170;
    return <Prop key={to} x={lerp(a.x, b.x, p)} y={lerp(a.y, WALL_Y + 4, p)} z={lerp(0, b.z, p) + up} w={62} h={28} origin="0 100%" turn={`translateY(-28px) rotateX(-90deg) scale(${lerp(1, b.w / 62, p)})`}><Tile text={text} w={62} h={28} color="#ffffff" /></Prop>; };
}
const HOPS = [['F8', 'AA9'], ['G8', 'AC9'], ['H8', 'AD9'], ['I8', 'AA10'], ['J8', 'AC10']].map(([from, to], i) => { const b = cellBox(from); void b; const c = from.charCodeAt(0) - 65; return Hopper({ from, to, at: T.hand + i * 0.42, dur: 0.44, text: String(RECORD[7][c]) }); });

export function World({ t }: { t: number }) {
  const cam = camera(t); cam.focus = 0.85 * depth91(cam) * E.io2(prog(t, 7.6, 1.6)) * (1 - E.io2(prog(t, 12.0, 0.9))); const hair = 1.5 / cam.zoom; const n = nod(t); const night = E.io2(prog(t, 19.8, 3.2)); const macro = t > T.swap - 0.12; const hand = handState(t);
  const lit = E.in2(prog(t, T.pull1 - 0.1, 3.0)) * 6200; const born = spring(t, T.born, 2.6, 0.38);
  // 91 on the sheet, then standing up on the floor, then jumping to the wall as the eyes close.
  const stand = E.io3(prog(t, 16.0, 0.8)), leap = E.io2(prog(t, 23.75, 0.95)), goal = onWall('AA9'); const proud = spring(t, 6.35, 2.2, 0.4) - spring(t, 7.4, 1.6, 0.7);
  const tx = lerp(HOME.x, goal.x, leap), ty = lerp(HOME.y, WALL_Y + 6 - 28, leap), tz = lerp(0, goal.z, leap) + Math.sin(leap * Math.PI) * 120;
  const look = tween(t, 12.9, 0.5, 0, 7, E.back(2)) - tween(t, 14.7, 0.5, 0, 7);
  return (
    <div style={{ position: 'absolute', inset: 0, background: mix(mix('#0b1220', '#e7edf6', E.io2(prog(t, 4.0, 2.2))), '#0a1020', night), overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, filter: t > 21.5 && !macro ? `blur(${(1 - lids(t)) * 9 + noise(t * 1.5, 8) * 1.2 * night + night * 0.8}px)` : undefined }}>
        {!macro && <Stage cam={cam}>
          <Prop w={SHEET_W} h={SHEET_H} near={t > 9 && t < 13 ? 1.6 : t > 16 ? 2 : 1}>
            {t < 7.8 && <Sheet day={0} hair={hair} ink={0} />}
            {t > T.pull1 - 0.1 && <Sheet day={1} hair={hair} reveal={{ x: HOME.cx, y: HOME.cy, r: lit, soft: Math.min(lit * 3, 60 + lit * 0.35) }} />}
            <Marks t={t} zoom={cam.zoom} />
          </Prop>
          {/* The blank form: her report card. */}
          {t > T.tip - 0.05 && <Prop x={WALL_X} y={WALL_Y - SF9.h} w={SF9.w} h={SF9.h} origin="50% 100%" turn={`rotateX(${-90 * E.io3(prog(t, T.tip + 0.1, 1.9))}deg)`} style={{ opacity: E.io2(prog(t, T.tip + 0.1, 0.5)) }}>
            <div style={{ position: 'absolute', inset: 0, boxShadow: '0 0 120px rgba(8,14,30,.28)' }} />
            {hand.k > 0 && hand.k < 14 && hand.age < 0.22 && <div style={{ position: 'absolute', inset: 0, transform: `translate(${-E.in2(hand.age / 0.22) * 900}px,${E.in2(hand.age / 0.22) * 120}px) rotate(${-E.in2(hand.age / 0.22) * 16}deg)`, opacity: 1 - E.in3(hand.age / 0.22) }}><Paper patch={fill(hand.k - 1, 54)} /></div>}
            <div style={{ transform: hand.k > 0 ? `translateY(${-(1 - E.out3(clamp(hand.age / 0.2))) * 46}px)` : undefined }}><Paper patch={fill(hand.k, hand.n)} /></div>
            <Glow on={win(t, 17.0, 18.6, 0.4, 0.7)} />
          </Prop>}
          {t > T.hand - 0.05 && t < 20.4 && HOPS.map((h) => h(t))}
          {/* 91 */}
          <Prop x={tx} y={ty} z={tz} w={HOME.w} h={HOME.h} origin="50% 100%" turn={`rotateX(${-90 * stand}deg) scale(${lerp(1, goal.w / HOME.w, leap)})`}>
            {t < T.born ? <Typing t={t} hair={hair} /> : <Tile w={HOME.w} h={HOME.h} life={clamp(0.45 + born * 1.2)} lift={HOME.h * (born * 0.16 + n.hop * 2.2 + Math.max(0, kick(t, 2.35, 1.6, 4)) * 0.35 + Math.max(0, kick(t, 16.0, 1.2, 3)) * 0.8)} turn={n.turn + look - 5 * kick(t, 3.1, 1.4, 4)} sx={(0.86 + 0.14 * born) * n.sx * (1 + proud * 0.16)} sy={(1.16 - 0.16 * born) * n.sy * (1 + proud * 0.16)} />}
          </Prop>
        </Stage>}
        {macro && <Wrong t={t} />}
      </div>
      {t < 7 && <Vignette o={1 - E.io2(prog(t, 4.0, 2))} />}
      {t > 19.7 && <Lamp t={t} night={night} macro={macro} />}
      <Count t={t} /><Clock t={t} />
      {t > 22 && t < 27 && <Lids open={lids(t)} />}
      {t > T.close + 0.35 && t < T.open + 0.1 && <Swap t={t} />}
    </div>
  );
}

function Typing({ t, hair }: { t: number; hair: number }) {
  const s = t < T.key9 ? '' : t < T.key1 ? '9' : '91'; const pop = t < T.key1 ? kick(t, T.key9, 3, 14) : kick(t, T.key1, 3, 14);
  return <>
    <svg width={HOME.w} height={HOME.h} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}><rect x={0} y={0} width={HOME.w} height={HOME.h} fill="#0f1a2e" stroke="#2fbf71" strokeWidth={hair * 3.2} /><rect x={HOME.w - hair * 5} y={HOME.h - hair * 5} width={hair * 10} height={hair * 10} fill="#2fbf71" stroke="#0b1220" strokeWidth={hair * 1.6} /></svg>
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', font: `750 ${HOME.h * 0.74}px/1 "Inter Big"`, fontVariationSettings: '"opsz" 32', letterSpacing: '-0.035em', color: '#eaf1fb', transform: `scale(${1 + pop * 0.14})` }}>{s}<span style={{ width: hair * 3, height: HOME.h * 0.66, marginLeft: s ? hair * 6 : 0, background: '#2fbf71', opacity: t > 1.7 || Math.floor((t + 0.1) * 2.2) % 2 === 0 || (t > T.key9 && t < 1.6) ? 1 : 0 }} /></div>
  </>;
}
/** Notes drawn on the sheet: whose grade this is, and the empty seat. */
function Marks({ t, zoom }: { t: number; zoom: number }) {
  const line = E.io3(prog(t, 4.9, 0.8)) * (1 - prog(t, 8.4, 0.4)), band = win(t, 4.7, 8.6, 0.5, 0.5), seat = win(t, 11.9, 15.6, 0.4, 0.4), px = 1 / zoom, pulse = 0.5 + 0.5 * Math.sin((t - 12) * Math.PI * 2);
  return <svg width={1600} height={700} style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible' }}>
    {band > 0 && <rect x={NAME.x} y={HOME.y} width={(HOME.x + HOME.w - NAME.x) * E.io3(prog(t, 4.6, 0.8))} height={HOME.h} fill={AMBER} opacity={0.2 * band} />}
    {line > 0 && <path d={`M${NAME.x + 4} ${NAME.y + 25}H${NAME.x + 4 + 134 * line}`} stroke={AMBER} strokeWidth={3 * px * 1.4} strokeLinecap="round" />}
    {seat > 0 && <><rect x={SEAT.x} y={SEAT.y} width={SEAT.w} height={SEAT.h} rx={3} fill={AMBER} opacity={0.12 * seat * pulse} /><rect x={SEAT.x} y={SEAT.y} width={SEAT.w} height={SEAT.h} rx={3} fill="none" stroke={mix('#b45309', '#f5a524', pulse)} strokeWidth={3.4 * px} strokeDasharray={`${11 * px} ${8 * px}`} strokeDashoffset={-t * 22 * px} opacity={seat} /></>}
  </svg>;
}
const Glow = ({ on }: { on: number }) => <div style={{ position: 'absolute', inset: 0, boxShadow: `inset 0 0 0 6px rgba(245,165,36,${on})`, background: `rgba(245,165,36,${on * 0.06})` }} />;
const Vignette = ({ o }: { o: number }) => <div style={{ position: 'absolute', inset: 0, opacity: o, background: 'radial-gradient(ellipse at 50% 48%, transparent 30%, rgba(4,8,18,.82) 100%)' }} />;
/** One desk lamp in a dark room. */
function Lamp({ t, night, macro }: { t: number; night: number; macro: boolean }) {
  const f = 1 + noise(t * 5, 3) * 0.012; const m = macro ? 1 : 0;
  return <><div style={{ position: 'absolute', inset: 0, mixBlendMode: 'multiply', opacity: night, background: `radial-gradient(ellipse ${lerp(64, 58, m) * f}% ${lerp(78, 72, m) * f}% at 56% ${lerp(38, 44, m)}%, #ffe3ae 0%, #e9b978 30%, #6b5a63 62%, #141c33 100%)` }} />
    <div style={{ position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: night * 0.32, background: 'radial-gradient(ellipse 46% 52% at 60% 30%, #ffb347 0%, transparent 100%)' }} /></>;
}
function Count({ t }: { t: number }) {
  const o = win(t, 8.85, T.seat + 0.35, 0.4, 0.35); if (o <= 0) return null; const v = Math.round(lerp(0, 863, E.out3(prog(t, 8.9, 1.6))));
  return <div style={{ position: 'absolute', left: 1130, top: 92, opacity: o, transform: `translateY(${(1 - o) * 30}px)`, color: INK, textAlign: 'right', width: 640 }}><div style={{ font: '780 190px/0.9 "Inter Big"', letterSpacing: '-0.055em', fontVariantNumeric: 'tabular-nums' }}>{v}</div><div style={{ font: '520 34px/1.3 Inter', color: '#475569', marginTop: 10, letterSpacing: '-0.015em' }}>grades in one class record</div></div>;
}
function Clock({ t }: { t: number }) {
  const o = win(t, T.hand - 0.3, T.ctrl + 3, 0.5, 0.4) * (1 - win(t, T.close, 29.4, 0.3, 0.55)); if (o <= 0) return null; const night = E.io2(prog(t, 19.8, 3.2));
  const m = keys(t, [[T.hand, 17 * 60 + 32], [T.rush, 18 * 60 + 40, E.lin], [24.3, 23 * 60 + 57, E.io2], [T.wrong, 23 * 60 + 58, E.lin]]); const h = Math.floor(m / 60), k = handState(t).k;
  return <div style={{ position: 'absolute', right: 96, top: 74, textAlign: 'right', opacity: o, color: mix('#334155', '#ffd58a', night), fontVariantNumeric: 'tabular-nums' }}><div style={{ font: '640 64px/1 "Inter Big"', letterSpacing: '-0.04em' }}>{((h + 11) % 12) + 1}:{String(Math.floor(m % 60)).padStart(2, '0')} PM</div><div style={{ font: '520 26px/1.4 Inter', opacity: 0.75, marginTop: 6 }}>Report card {Math.min(k, 13) + 1} of 16</div></div>;
}
const Lids = ({ open }: { open: number }) => { const h = (1 - clamp(open)) * 640; return <>{[0, 1].map((i) => <div key={i} style={{ position: 'absolute', left: -260, width: 2440, height: 900, [i ? 'top' : 'bottom']: i ? 1080 - h * 0.92 : 1080 - h, background: '#05070d', borderRadius: i ? '50% 50% 0 0 / 210px 210px 0 0' : '0 0 50% 50% / 0 0 260px 260px', boxShadow: '0 0 70px 40px #05070d' }} />)}</>; };
/** Eyes closed: only the two digits, trading places. */
function Swap({ t }: { t: number }) {
  const p = E.io3(prog(t, T.swap, 0.42)), o = win(t, T.close + 0.42, T.open + 0.05, 0.16, 0.1), d = 88;
  const digit = (s: string, dir: number) => <div style={{ position: 'absolute', left: 960, top: 500, font: '760 230px/1 "Inter Big"', letterSpacing: '-0.04em', transform: `translate(-50%,-50%) translate(${dir * lerp(-d, d, p)}px,${dir * Math.sin(p * Math.PI) * 74}px)`, color: mix('#f5a524', '#ef4444', p), textShadow: '0 0 60px rgba(245,120,36,.35)' }}>{s}</div>;
  return <div style={{ position: 'absolute', inset: 0, opacity: o * 0.92 }}>{digit('9', 1)}{digit('1', -1)}</div>;
}
/** The report card at midnight: a 19 where a 91 should be, and what it does to the rest. */
function Wrong({ t }: { t: number }) {
  const b = at9('AA9'), sad = E.io2(prog(t, 27.3, 0.9)), hit = spring(t, T.wrong - 0.05, 3.2, 0.3), shake = kick(t, T.wrong, 9, 7) * 5 + kick(t, T.wrong + 0.02, 13, 8) * 3; const n = nod(t);
  const patch = (c: Cells) => { fill(13, 0)(c); ([['AC9', '93'], ['AD9', t < 26.6 ? '92' : '56']] as const).forEach(([ref, v]) => { const e = c.text(ref)!; e.style.visibility = 'visible'; e.textContent = v; e.style.color = ref === 'AD9' && t >= 26.6 ? RED : ''; e.style.fontWeight = ref === 'AD9' && t >= 26.6 ? '700' : '400'; e.style.transform = ref === 'AD9' ? `scale(${1 + kick(t, 26.6, 2.4, 6) * 0.35})` : ''; }); c.text('AA9')!.style.visibility = 'hidden'; };
  return <Stage cam={{ x: keys(t, [[T.open, 1128], [26.4, 1126], [T.ctrl, 988, E.io2]]), y: keys(t, [[T.open, 139], [T.ctrl, 146, E.io2]]), zoom: keys(t, [[T.open, 6.2], [T.wrong, 6.6, E.out3], [26.4, 6.4, E.sine], [T.ctrl, 3.02, E.io2]]), lens: 14, cy: 480 }}>
    <Prop w={SF9.w} h={SF9.h}><Paper patch={patch} /></Prop>
    <Prop x={b.x} y={b.y} w={b.w} h={b.h} origin="50% 100%" turn={`translate(${shake}px,0) rotate(${-7 * sad + n.turn * 0.4}deg)`}><Tile text="19" w={b.w} h={b.h} hurt={1} sy={(1.3 - 0.3 * hit) * (1 - 0.1 * sad) * (1 + (n.sy - 1) * 0.5)} sx={0.8 + 0.2 * hit} lift={2} /></Prop>
  </Stage>;
}
void NAVY; void GREEN;
