/** Scenes 4 and 5: the class record becomes one file, GradeFlow AI opens, the file is dropped, and its messy headers are read. */
import { AppScreen, $, $$, type Root } from '../lib/AppScreen';
import { Prop, Stage } from '../lib/Stage';
import { NAVY, Tile } from '../lib/Tile';
import { RECORD, ui } from '../captured';
import { clamp, E, keys, kick, lerp, noise, prog, spring, win } from '../lib/math';
import { nod } from '../lib/act';
import { T } from '../timeline';
import { useFilm } from '../lib/film';
import { Fragment, type ReactNode } from 'react';

const FILE = 'Grade 12 HUMSS-A.xlsx';
/** The G of GradeFlow, drawn the way the app draws it when it opens. */
export function Mark({ size, ring, bar, pop = 1, tile = '#24375f' }: { size: number; ring: number; bar: number; pop?: number; tile?: string }) {
  return <svg width={size} height={size} viewBox="0 0 64 64" style={{ overflow: 'visible', transform: `scale(${pop})` }}>
    <rect width="64" height="64" rx="16" fill={tile} />
    {ring > 0 && <path d="M44.3 23.4A15 15 0 1 0 47 32" pathLength={1} fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 2" strokeDashoffset={1 - ring} />}
    {bar > 0 && <path d="M34 32h13" pathLength={1} fill="none" stroke="#f5a524" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 2" strokeDashoffset={1 - bar} />}
  </svg>;
}
export const Name = ({ size, light = true }: { size: number; light?: boolean }) => <span style={{ font: `800 ${size}px/1 Inter`, letterSpacing: '-0.04em', color: light ? '#fff' : NAVY, whiteSpace: 'nowrap' }}>Grade<span style={{ fontWeight: 400, letterSpacing: '-0.02em', color: light ? '#cbd5e1' : NAVY }}>Flow</span><b style={{ marginLeft: size * 0.22, color: light ? '#f5a524' : '#c27803', fontWeight: 800, letterSpacing: 0 }}>AI</b></span>;

/** The app's opening animation (same drawing, same order), a little larger. */
function Splash({ t }: { t: number }) {
  const out = E.io2(prog(t, T.page - 0.15, 0.45)); if (t < T.fold || out >= 1) return null; const a = T.splash;
  return <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 42%, #1b2b4d 0%, #0b1220 68%)', opacity: 1 - out }}>
    <div style={{ position: 'absolute', left: 960, top: 330, transform: `translate(-50%,-50%) scale(${lerp(0.7, 1, spring(t, a, 2, 0.55))})`, opacity: prog(t, a, 0.25), filter: 'drop-shadow(0 30px 60px rgba(0,0,0,.45))' }}><Mark size={236} ring={E.io3(prog(t, a + 0.35, 0.85))} bar={E.out3(prog(t, T.amber - 0.06, 0.26))} pop={1 + kick(t, T.amber, 2.2, 5) * 0.09} /></div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 500, textAlign: 'center', transform: `translateY(${(1 - E.out3(prog(t, a + 0.75, 0.5))) * 28}px)`, opacity: prog(t, a + 0.75, 0.4) }}><Name size={84} /></div>
    <div style={{ position: 'absolute', left: 750, top: 634, width: 420, height: 7, borderRadius: 9, background: 'rgba(148,163,184,.2)', overflow: 'hidden', opacity: prog(t, a + 0.5, 0.3) }}><div style={{ height: '100%', width: `${E.io2(prog(t, a + 0.35, 2.1)) * 100}%`, background: 'linear-gradient(90deg,#2563eb,#60a5fa)', borderRadius: 9 }} /></div>
  </div>;
}

/** The class record as a file on its way to the app; 91 rides along. */
function FileCard({ t }: { t: number }) {
  const n = nod(t); const hop = spring(t, 33.05, 2.2, 0.45);
  return <div style={{ position: 'absolute', inset: 0, borderRadius: 18, background: '#fff', boxShadow: '0 0 0 1.5px #dbe3ee, 0 30px 70px rgba(8,14,30,.35)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px' }}>
    <span style={{ width: 66, height: 66, borderRadius: 15, display: 'grid', placeItems: 'center', background: '#eef8f2', border: '1.5px solid #dcefe3' }}><svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#047857" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M8 13h8" /><path d="M8 17h8" /><path d="M12 11v8" /></svg></span>
    <div style={{ flex: 1, font: '650 27px/1.25 Inter', color: '#0f172a', letterSpacing: '-0.02em' }}>{FILE}<div style={{ font: '500 20px/1.3 Inter', color: '#56657b' }}>863 grades inside</div></div>
    <div style={{ position: 'relative', width: 96, height: 44 }}><Tile w={96} h={44} life={clamp(hop * 2)} lift={6 + (1 - hop) * 170 + n.hop * 90} turn={n.turn * 1.4 - 7 * kick(t, T.drop, 2, 4)} sx={n.sx} sy={n.sy * (1 - 0.3 * Math.max(0, kick(t, T.drop, 2.4, 7)))} /></div>
  </div>;
}

/** What the server says while it reads the file, at the app's own percentages. */
const percent = (t: number) => Math.round(keys(t, [[T.read, 0], [36.9, 25, E.out2], [37.5, 31, E.lin], [38.0, 47, E.io2], [T.wordsEnd, 58, E.lin], [43.35, 74, E.io2], [43.75, 96, E.io2], [T.hundred, 100, E.out2]]));
const readingPatch = (t: number) => (r: Root) => {
  const p = percent(t); const label = p < 25 ? 'Uploading your file' : p < 40 ? 'Reading the sheet' : p < 90 ? 'Finding the learners and subjects' : p < 100 ? 'Copying the grades into the report cards' : 'Done';
  const stage = p >= 100 ? 4 : [0, 25, 40, 90].filter((s) => p >= s).length - 1; const card = $(r, '.reading'); if (!card) return;
  const step = $(card, '.reading-step')!; step.innerHTML = label + (p < 100 ? '<span class="reading-dots"></span>' : ''); $(card, '.reading-time strong')!.textContent = `${p}%`; $(card, '.reading-bar span')!.style.width = `${p}%`;
  $$(card, '.reading-steps li').forEach((li, i) => { li.className = i < stage ? 'done' : i === stage ? 'current' : ''; }); $(card, '.reading-spinner')!.style.transform = `rotate(${t * 420}deg)`;
  const grow = spring(t, T.drop + 0.04, 2.6, 0.62); card.style.transformOrigin = '50% 0'; card.style.transform = `scale(${lerp(0.93, 1, grow)},${lerp(0.3, 1, grow)})`; card.style.opacity = String(prog(t, T.drop + 0.02, 0.14));
};
const cam = (t: number) => ({
  x: keys(t, [[T.page, 560], [37.8, 546, E.io2], [43.0, 546], [44.95, 720, E.io3], [45.25, 720], [T.burst, 548, E.in3]]), y: keys(t, [[T.page, 330], [T.drop, 345, E.io2], [37.8, 418, E.io3], [44.0, 424, E.lin], [44.95, 436, E.io3], [45.25, 434], [T.burst, 356, E.in3]]),
  zoom: keys(t, [[T.page, 1.62], [T.drop, 1.78, E.io2], [37.8, 2.7, E.io3], [44.0, 2.78, E.lin], [44.95, 1.27, E.io3], [45.25, 1.28, E.lin], [T.burst, 3.3, E.in3]]), yaw: keys(t, [[T.page, -7], [T.drop, 0, E.io2]]), pitch: keys(t, [[T.page, 9], [T.drop, 0, E.io2]]),
  cy: keys(t, [[T.page, 520], [37.8, 500], [44.95, 478], [T.burst, 500]]), lens: 6
});

export function Another({ t, world }: { t: number; world: ReactNode }) {
  const { sample } = useFilm(); void sample; const c = cam(t); const s = E.io4(prog(t, T.fold, 0.85));
  const row = ui('upload-empty', '.docs-row.upload-inline'), done = t >= T.hundred + 0.35; const cw = 760, ch = 118;
  // The file card: from the whole screen, to a card, over the drop area, and down.
  const go = E.io3(prog(t, T.page - 0.05, 0.75)), fall = E.in3(prog(t, T.drop - 0.27, 0.27)); const sx = 960 + (row.cx - c.x) * c.zoom, sy = c.cy + (row.cy - c.y) * c.zoom;
  const x = lerp(960, sx, go), y = lerp(lerp(540, 800, s), lerp(sy - 215, sy, fall), t < T.page - 0.05 ? 0 : go) + Math.sin((t - T.page) * 5) * 6 * go * (1 - fall); const landed = E.out2(prog(t, T.drop + 0.02, 0.16));
  const over = t > T.page + 0.45 && t < T.drop + 0.03;
  return <>
    <Splash t={t} />
    {t > T.page - 0.2 && <div style={{ position: 'absolute', inset: 0, opacity: E.io2(prog(t, T.page - 0.15, 0.45)), background: '#e4ebf5' }}><Stage cam={c}>
      <Prop w={1440} h={810}><div style={{ borderRadius: 10, overflow: 'hidden', boxShadow: '0 40px 120px rgba(15,23,42,.28)' }}>
        <AppScreen name={t < T.drop ? 'upload-empty' : done ? 'upload-ready' : 'upload-reading'} patch={(r) => { $(r, '.upload-inline')?.classList.toggle('dragover', over); const o = $(r, '.upload-inline'); if (o) o.style.outlineOffset = `${8 + Math.sin(t * 9) * 1.5}px`; if (!done && t >= T.drop) readingPatch(t)(r); if (done) readyPatch(t)(r); }} />
      </div></Prop>
    </Stage></div>}
    {t < T.drop + 0.2 && <div style={{ position: 'absolute', left: 0, top: 0, width: lerp(1920, cw, s), height: lerp(1080, ch, s), borderRadius: lerp(0, 18, s), overflow: 'hidden', transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(${lerp(1, 0.86, fall) * (1 - 0.1 * landed)}, ${lerp(1, 0.86, fall) * (1 - 0.35 * landed)}) rotate(${Math.sin((t - T.page) * 4) * 1.2 * go * (1 - fall)}deg)`, opacity: 1 - landed, ...(s >= 1 ? { overflow: 'visible' } : {}) }}>
      {s < 0.98 && <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transformOrigin: '0 0', transform: `scale(${lerp(1920, cw, s) / 1920},${lerp(1080, ch, s) / 1080})`, opacity: 1 - E.io2(prog(t, T.fold + 0.36, 0.3)) }}>{world}</div>}
      <div style={{ position: 'absolute', inset: 0, opacity: E.io2(prog(t, T.fold + 0.3, 0.32)) }}><FileCard t={t} /></div>
    </div>}
    {t > T.words - 0.35 && t < T.wordsEnd + 0.6 && <Words t={t} />}
  </>;
}
/** Read: the app's own "Ready" card and message, and the grades inside getting restless. */
const readyPatch = (t: number) => (r: Root) => {
  const at = T.hundred + 0.35, toast = $(r, '.toast'), info = $(r, '#file-info'); if (toast) { const p = E.out4(prog(t, at + 0.2, 0.45)); toast.style.opacity = String(p); toast.style.transform = `translateY(${(1 - p) * 24}px)`; }
  if (info) { const s = E.in2(prog(t, 45.0, 1.0)); info.style.transform = `translate(${noise(t * 26, 1) * 3 * s}px,${noise(t * 24, 2) * 2.4 * s}px) scale(${1 + s * 0.03 + 0.04 * Math.max(0, kick(t, at, 2.4, 6))})`; info.style.boxShadow = `0 ${10 * s}px ${50 * s}px rgba(245,165,36,${0.55 * s})`; info.style.borderColor = s > 0.1 ? '#f5a524' : ''; }
};

/* ---- The headers ---------------------------------------------------------------------------------------------- */
type Word = [head: string, rest: string];
const HEADERS: { short: string; words: Word[] }[] = [
  { short: 'MIL', words: [['M', 'edia'], ['', 'and'], ['I', 'nformation'], ['L', 'iteracy']] },
  { short: 'CPAR', words: [['C', 'ontemporary'], ['P', 'hilippine'], ['A', 'rts'], ['', 'from'], ['', 'the'], ['R', 'egions']] },
  { short: 'III', words: [['I', 'nquiries,'], ['I', 'nvestigations'], ['', 'and'], ['I', 'mmersion']] },
  { short: 'DIASS', words: [['D', 'isciplines'], ['', 'and'], ['I', 'deas'], ['', 'in'], ['', 'the'], ['A', 'pplied'], ['S', 'ocial'], ['S', 'ciences']] }
];
const ALL: [string, string][] = [['MIL', 'Media and Information Literacy'], ['Intro to Philo', 'Introduction to Philosophy of the Human Person'], ['CPAR', 'Contemporary Philippine Arts from the Regions'], ['Phys Sci', 'Physical Science'], ['PE & Health 1', 'Physical Education and Health'], ['Research 2', 'Research in Daily Life 2'], ['Pagsulat sa Filipino', 'Pagsulat sa Filipino sa Piling Larang'], ['Creative Writing', 'Creative Writing/Malikhaing Pagsulat'], ['DIASS', 'Disciplines and Ideas in the Applied Social Sciences'], ['PE & Health 2', 'Physical Education and Health'], ['Entrep', 'Entrepreneurship'], ['III', 'Inquiries, Investigations and Immersion'], ['Empowerment Tech', 'Empowerment Technologies'], ['Creative Nonfiction', 'Creative Nonfiction: The Literary Essay'], ['PPG', 'Philippine Politics and Governance'], ['Trends', 'Trends, Networks and Critical Thinking'], ['CSC', 'Community Engagement, Solidarity and Citizenship'], ['Culminating Activity', 'Culminating Activity']];
void RECORD;
let ruler: CanvasRenderingContext2D | null = null; const widths = new Map<string, number>();
/** Width of a piece of text set in 1px type. */
const em = (s: string) => { if (!s) return 0; if (!widths.has(s)) { ruler ??= document.createElement('canvas').getContext('2d')!; ruler.font = '760 100px "Inter Big"'; widths.set(s, ruler.measureText(s).width / 100 - s.length * 0.035); } return widths.get(s)!; };
const STEP = 1; export const wordAt = (i: number) => T.words + i * STEP;
function Header({ words, p, size }: { words: Word[]; p: number; size: number }) {
  return <span style={{ display: 'inline-flex', whiteSpace: 'pre', font: `760 ${size}px/1.2 "Inter Big"`, fontVariationSettings: '"opsz" 32', letterSpacing: '-0.035em', color: '#0f172a' }}>{words.map(([a, b], i) => <span key={i} style={{ display: 'inline-flex' }}>
    {i > 0 && <span style={{ width: size * 0.24 * p }} />}<span style={{ color: '#c26a06' }}>{a}</span><span style={{ width: em(b) * size * p, overflow: 'hidden', opacity: clamp(p * 1.6 - 0.4) }}>{b}</span></span>)}</span>;
}
function Words({ t }: { t: number }) {
  const wide = Math.min(E.io3(prog(t, T.words - 0.34, 0.34)), 1 - E.io3(prog(t, T.wordsEnd, 0.34))), o = Math.min(prog(t, T.words - 0.34, 0.1), 1 - prog(t, T.wordsEnd + 0.24, 0.12)), list = E.out3(prog(t, wordAt(HEADERS.length) - 0.02, 0.3)), leave = E.in2(prog(t, wordAt(HEADERS.length) - 0.2, 0.19)); const now = Math.min(HEADERS.length - 1, Math.floor((t - T.words) / STEP));
  return <div style={{ position: 'absolute', inset: 0, opacity: o, background: '#f1f5fc', clipPath: wide < 1 ? `inset(${lerp(222, 0, wide)}px ${lerp(272, 0, wide)}px ${lerp(326, 0, wide)}px ${lerp(206, 0, wide)}px round ${lerp(34, 0, wide)}px)` : undefined }}>
    {/* Behind: the app's own list of which column went where. */}
    <div style={{ position: 'absolute', inset: 0, opacity: 0.62 * (1 - list * 0.8) }}><Stage cam={{ x: 830, y: 620 + (t - T.words) * 150, zoom: 1.75, pitch: 38, yaw: -10, roll: 5, eye: 1500, lens: 22 }}><Prop w={1440} h={2769}><AppScreen name="verification" h={2769} prepare={(r) => { $$(r, '.ai-notes .table-scroll').forEach((e) => { e.style.maxHeight = 'none'; e.style.overflow = 'visible'; }); $$(r, '.sidebar,.topbar').forEach((e) => { e.style.display = 'none'; }); }} /></Prop></Stage></div>
    <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 75% 60% at 50% 46%, rgba(241,245,252,.94) 30%, rgba(241,245,252,.25) 100%)' }} />
    {HEADERS.map((h, i) => {
      const a = wordAt(i); if (t < a - 0.12) return null; const p = E.io4(prog(t, a + 0.17, 0.4)); const total = h.words.reduce((s, [x, y], k) => s + em(x) + em(y) + (k ? 0.24 : 0), 0); const big = Math.min(128, 1560 / total); const size = lerp(212, big, p);
      const up = Math.max(0, now - i) + (i < now ? 0 : 0); const slide = i < HEADERS.length - 1 ? E.io4(prog(t, wordAt(i + 1) - 0.1, 0.36)) + (i < HEADERS.length - 2 ? E.io4(prog(t, wordAt(i + 2) - 0.1, 0.36)) : 0) + (i < HEADERS.length - 3 ? E.io4(prog(t, wordAt(i + 3) - 0.1, 0.36)) : 0) : 0; void up;
      const pop = spring(t, a - 0.08, 3, 0.5); const k = 1 - 0.42 * clamp(slide) - 0.06 * Math.max(0, slide - 1);
      return <div key={h.short} style={{ position: 'absolute', left: 960, top: 470, transform: `translate(-50%,-50%) translateY(${-clamp(slide) * 168 - Math.max(0, slide - 1) * 92}px) scale(${k * lerp(0.7, 1, pop) * (1 - 0.06 * leave)})`, opacity: clamp(pop * 2) * (1 - clamp(slide) * 0.5) * (1 - leave) }}>
        <div style={{ padding: '18px 46px 24px', background: '#fff', borderRadius: 10, boxShadow: `inset 0 0 0 4px ${slide > 0.4 ? '#cbd8ec' : '#2563eb'}, 0 26px 60px rgba(30,58,110,${0.2 * (1 - clamp(slide))})` }}><Header words={h.words} p={p} size={size} /></div>
      </div>;
    })}
    {list > 0 && <div style={{ position: 'absolute', left: 78, right: 40, top: 92, opacity: list }}>
      <div style={{ font: '760 78px/1 "Inter Big"', letterSpacing: '-0.045em', color: '#0f172a', marginBottom: 36 }}>81 columns, all understood</div>
      <div style={{ display: 'flex', gap: 62 }}>{[0, 1].map((half) => <div key={half} style={{ display: 'grid', gridTemplateColumns: 'max-content 24px max-content', gridAutoRows: 74, columnGap: 15, alignItems: 'center', font: '560 24px/1 Inter', letterSpacing: '-0.018em', color: '#0f172a', whiteSpace: 'nowrap' }}>{ALL.slice(half * 9, half * 9 + 9).map(([a, b], i) => { const q = E.out3(prog(t, wordAt(HEADERS.length) + 0.03 + i * 0.03 + half * 0.06, 0.3)); const st = { opacity: q, transform: `translateX(${(1 - q) * 46}px)` }; return <Fragment key={i}><span style={{ ...st, textAlign: 'right', color: '#b45309', fontWeight: 700 }}>{a}</span><svg style={st} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg><span style={st}>{b}</span></Fragment>; })}</div>)}</div>
    </div>}
  </div>;
}
