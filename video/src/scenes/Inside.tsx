/** Scenes 7 and 8, on the app's real SF9 page: 91 in its cell, the observed values, and the beat that is missing until a teacher fills it. */
import { AppScreen, $, $$, type Root } from '../lib/AppScreen';
import { Cursor, cursorAt } from '../lib/Cursor';
import { Prop, Stage } from '../lib/Stage';
import { AMBER, BLUE, Tile } from '../lib/Tile';
import { SF9, TEXTS, at9, ui } from '../captured';
import { clamp, E, hash, keys, kick, lerp, prog, spring, win } from '../lib/math';
import { nod } from '../lib/act';
import { LAND_ZOOM } from './Flight';
import { T } from '../timeline';

/** The form is drawn a little smaller on the page than on paper. */
const K = ui('sf9-maria', '.xl-paper').w / SF9.w, PX = ui('sf9-maria', '.xl-paper').x; const NAMES = Object.keys(TEXTS);
const cell = (ref: string, top: number) => { const b = at9(ref); return { x: PX + b.x * K, y: top + b.y * K, w: b.w * K, h: b.h * K }; };
const SCROLL = 773, TOP = ui('sf9-maria', '.xl-paper').y - SCROLL; const HOME = cell('AA9', TOP), GAP = cell('AC11', TOP);
const VALUES = [51, 53, 56, 59, 62, 66, 69], QS = ['M', 'N', 'O', 'P'];
const ref = (r: Root, name: string) => $(r, `[data-ref="${name}"]`);

/* ---- The beat: 91 bounces over the grades like the ball in a sing-along. ---- */
export const LOOP_ROWS = [9, 10, 11, 12]; const S16 = 0.125; const STEPS = LOOP_ROWS.flatMap((r) => [`AA${r}`, `AC${r}`, `AD${r}`, '']);
/** Every note of the groove: when, which cell, and whether it is the empty one. */
export const GROOVE = Array.from({ length: 5 * 16 }, (_, i) => ({ at: T.groove + i * S16, ref: STEPS[i % 16] })).filter((n) => n.ref && n.at < T.sf10 - 0.3).map((n) => ({ ...n, gap: n.ref === 'AC11' && n.at < T.enter }));
const HITS = GROOVE.filter((n) => !(n.at > T.type8 - 0.55 && n.at < T.enter - 0.01));
function ball(t: number) {
  let i = HITS.findIndex((n) => n.at > t); if (i < 0) i = HITS.length; const a = HITS[Math.max(0, i - 1)], b = HITS[Math.min(HITS.length - 1, i)]; const p = a === b ? 1 : prog(t, a.at, b.at - a.at); const ca = cell(a.ref, TOP), cb = cell(b.ref, TOP);
  const up = 11 + Math.min(20, (b.at - a.at) * 34); const h = Math.sin(clamp(p) * Math.PI) * up; const sink = (a.gap ? (1 - p) * -9 : 0) + (b.gap ? p * -9 : 0); return { x: lerp(ca.x + ca.w / 2, cb.x + cb.w / 2, E.io2(p)), y: lerp(ca.y, cb.y, p) - h + sink, squash: a.gap ? 0 : Math.max(0, 1 - (t - a.at) / 0.08), over: a.gap ? 1 - p : b.gap ? p : 0 };
}

const camera = (t: number) => ({
  x: keys(t, [[T.land, HOME.x + HOME.w / 2 - 29 * K], [54.5, HOME.x + HOME.w / 2 - 20, E.out3], [56.9, HOME.x + 2, E.sine], [57.75, 720, E.io3], [58.25, 660, E.io2], [59.65, 720, E.sine], [60.05, 560, E.io3], [62.1, 575, E.lin], [62.55, 1020, E.io3], [63.3, 1030, E.lin], [64.0, 1128, E.io3], [68.3, 1136, E.lin], [68.75, 806, E.io3], [70.2, 806, E.lin], [70.75, GAP.x + 4, E.io3], [T.enter, GAP.x + 10, E.lin], [73.3, 1168, E.io2], [T.sf10, 1180, E.in2]]),
  y: keys(t, [[T.land, HOME.y + HOME.h / 2 + 3.5 * K], [54.5, HOME.y + 10, E.out3], [56.9, HOME.y + 14, E.sine], [57.75, 405, E.io3], [58.25, 292, E.io2], [59.65, 330, E.sine], [60.05, 598, E.io3], [62.1, 594, E.lin], [62.55, 268, E.io3], [63.3, 262, E.lin], [64.0, 300, E.io3], [68.3, 302, E.lin], [68.75, 246, E.io3], [70.2, 250, E.lin], [70.75, GAP.y + 8, E.io3], [T.enter, GAP.y + 8, E.lin], [73.3, 302, E.io2], [T.sf10, 300]]),
  zoom: keys(t, [[T.land, LAND_ZOOM / K], [54.5, 6.0, E.out3], [56.9, 4.7, E.sine], [57.75, 1.34, E.io3], [58.25, 1.9, E.io2], [59.65, 1.98, E.lin], [60.05, 2.75, E.io3], [62.1, 2.95, E.lin], [62.55, 2.0, E.io3], [63.3, 2.06, E.lin], [64.0, 3.42, E.io3], [68.3, 3.62, E.lin], [68.75, 1.64, E.io3], [70.2, 1.7, E.lin], [70.75, 7.4, E.io4], [T.enter, 7.9, E.lin], [73.3, 3.6, E.io3], [T.sf10, 4.4, E.in3]]),
  pitch: keys(t, [[59.7, 0], [60.05, 13, E.io3], [62.1, 10, E.lin], [62.55, 0, E.io3], [63.3, 0], [64.0, 15, E.io3], [68.3, 12, E.lin], [68.75, 0, E.io3], [70.2, 0], [70.75, 6, E.io3], [73.3, 14, E.io2]]),
  yaw: keys(t, [[59.7, 0], [60.05, -13, E.io3], [62.1, -9, E.lin], [62.55, 0, E.io3], [63.3, 0], [64.0, 13, E.io3], [68.3, 8, E.lin], [68.75, 0, E.io3], [70.2, 0], [70.75, -5, E.io3], [73.3, 8, E.io2]]), eye: 2300,
  lens: keys(t, [[54, 6], [56.9, 9], [57.75, 0], [59.7, 0], [60.05, 16], [62.1, 16], [62.55, 0], [63.3, 0], [64, 18], [68.3, 18], [68.75, 0], [70.2, 0], [70.75, 16]]), cy: keys(t, [[T.land, 540], [54.55, 500, E.out3], [56.9, 500], [57.75, 532, E.io3], [58.25, 500, E.io2]])
});

const DECIDE = ['Reading the grades', 'Rating the observed values', 'Filling the attendance', 'Saving to the report cards'];
/** The app's progress card while it drafts the observed values. */
const deciding = (t: number) => (r: Root) => {
  const p = Math.round(100 * E.io2(prog(t, 58.42, 1.12))), card = $(r, '.reading'); if (!card) return; const stage = p >= 100 ? 4 : [0, 22, 55, 82].filter((s) => p >= s).length - 1;
  card.classList.toggle('is-finished', p >= 100); $(card, '.reading-step')!.innerHTML = p >= 100 ? 'Done' : 'Deciding observed values and attendance<span class="reading-dots"></span>'; $(card, '.reading-file')!.textContent = `${Math.round((p / 100) * 16)} of 16 learners`; $(card, '.reading-time strong')!.textContent = `${p}%`; $(card, '.reading-bar span')!.style.width = `${p}%`;
  $$(card, '.reading-steps li').forEach((li, i) => { li.className = i < stage ? 'done' : i === stage ? 'current' : ''; li.textContent = DECIDE[i]; }); $(card, '.reading-spinner')!.style.transform = p >= 100 ? '' : `rotate(${t * 460}deg)`;
};
const valuesPatch = (t: number) => (r: Root) => {
  VALUES.forEach((row, i) => QS.forEach((q, k) => { const e = ref(r, `${q}${row}`); if (!e) return; const at = T.fill + k * 0.5 + i * 0.035, s = spring(t, at, 3.4, 0.45); e.style.opacity = String(clamp(s * 1.6)); e.style.transform = `scale(${lerp(1.9, 1, clamp(s, 0, 1.2))})`; e.style.fontWeight = t < at + 0.35 ? '700' : '400'; e.style.color = t < at + 0.4 ? '#b45309' : ''; }));
  const toast = $(r, '.toast'); if (toast) { const p = E.out4(prog(t, 60.1, 0.4)) * (1 - prog(t, 62.0, 0.2)); toast.className = 'toast show'; toast.style.opacity = String(p); toast.style.transform = `translateY(${(1 - p) * 20}px)`; }
};
/** One learner's own values on the page (used while the pager moves). */
const learner = (k: number, t: number) => (r: Root) => { const own = TEXTS[NAMES[k]];
  if (!ref(r, 'AC11')) { const like = ref(r, 'AC10')!.cloneNode(true) as HTMLElement, box = $(r, '[data-cell="AC11"]')!; like.dataset.ref = 'AC11'; like.style.top = box.style.top; like.style.height = box.style.height; ref(r, 'AC10')!.after(like); } $$(r, '.xl-text[data-ref]').forEach((e) => { const v = own[e.dataset.ref!]; if (v !== undefined && /^(D9|D10|K10|K12|AD24|AD50|(AA|AC|AD)\d+|[D-LNOP](36|38|41))$/.test(e.dataset.ref!) && e.textContent !== v) e.textContent = v; }); ref(r, 'AC11')!.textContent = k !== 11 ? own.AC11 : t > 73.55 ? '89' : ''; $(r, '.preview-who strong')!.textContent = NAMES[k]; $(r, '.preview-who span')!.textContent = own.K12; $$(r, '.student-pager span').forEach((e) => { e.textContent = `${k + 1} of 16`; }); };
/** Cells light up as 91 touches them. */
const glow = (t: number) => (r: Root) => { const on = new Map<string, number>(); HITS.forEach((n) => { if (!n.gap && t >= n.at && t < n.at + 0.7) on.set(n.ref, Math.exp(-(t - n.at) * 6)); }); LOOP_ROWS.flatMap((x) => [`AA${x}`, `AC${x}`, `AD${x}`]).forEach((name) => { const e = $(r, `[data-cell="${name}"]`); if (!e) return; const g = on.get(name) ?? 0; e.style.background = g > 0.02 ? `rgba(245,165,36,${g * 0.85})` : name === 'AC11' ? (t < 63.22 ? 'none' : t < T.enter ? `rgba(255,214,90,${0.38 + 0.3 * Math.max(0, Math.sin((t - T.groove) * Math.PI * 2))})` : 'none') : ''; const x = ref(r, name); if (x) x.style.fontWeight = g > 0.25 ? '700' : '400'; }); };

export function Inside({ t }: { t: number }) {
  const cam = camera(t); const n = nod(t); const day = '#e4ebf5';
  const act = t < 57.95 ? 'land' : t < 58.4 ? 'helper' : t < 62.32 ? 'values' : 'juan';
  const scroll = act === 'land' ? Math.round(keys(t, [[57.0, SCROLL], [57.75, SCROLL, E.lin], [57.95, 580, E.in2]])) : act === 'helper' ? 560 : act === 'values' ? Math.round(keys(t, [[59.68, 560], [60.05, 1262, E.io3]])) : Math.round(keys(t, [[68.35, SCROLL], [68.75, 690, E.io3], [70.2, 690], [70.7, SCROLL, E.io3]]));
  const shift = SCROLL - scroll, seat = spring(t, T.land, 3, 0.4); const b = ball(t); const pager = t < 62.72 ? 13 : t < 63.22 ? 12 : 11;
  const c1 = cursorAt(t, [{ at: 57.6, x: 900, y: 620 }, { at: 58.15, x: 610, y: 288 }, { at: 58.9, x: 640, y: 300 }]), c2 = cursorAt(t, [{ at: 62.3, x: 1100, y: 330 }, { at: 62.66, x: 1268, y: 118 }, { at: 63.3, x: 1268, y: 118 }, { at: 63.7, x: 1330, y: 40 }]), c3 = cursorAt(t, [{ at: 69.3, x: 700, y: 470 }, { at: 70.3, x: GAP.x + 26, y: GAP.y + 9 + (690 - 690) }, { at: 70.9, x: GAP.x + 27, y: GAP.y + 9 }, { at: 71.4, x: GAP.x + 70, y: GAP.y + 44 }]);
  const typed = t < T.type8 ? '' : t < T.type9 ? '8' : '89', hello = spring(t, T.enter, 2.6, 0.4), calm = E.io2(prog(t, 73.3, 0.5));
  return <div style={{ position: 'absolute', inset: 0, background: day }}>
    <Stage cam={cam}>
      <Prop w={1440} h={810} near={1.15}><div style={{ borderRadius: 10, boxShadow: '0 40px 120px rgba(15,23,42,.28)' }}>
        <AppScreen name={act === 'land' ? 'sf9-maria' : act === 'helper' ? 'sf9-helper' : act === 'values' ? 'sf9-deciding' : 'sf9-missing'} scroll={scroll} style={{ borderRadius: 10 }} patch={(r) => {
          if (act === 'land') { ref(r, 'AA9')!.style.visibility = 'hidden'; const avg = E.out3(prog(t, 54.55, 0.4)); ['AD24', 'AD50'].forEach((x) => { const e = ref(r, x); if (e) { e.style.opacity = String(avg); e.style.transform = `scale(${lerp(1.7, 1, avg)})`; } }); }
          if (act === 'values') { deciding(t)(r); valuesPatch(t)(r); $(r, '.xl-scroll')!.scrollTop = 56; }
          if (act === 'juan') { learner(pager, t)(r); glow(t)(r); const issues = $(r, '.sf10-issues'); if (issues) issues.style.transform = `scale(${1 + 0.02 * Math.max(0, kick(t, 68.85, 1.8, 3.5))})`; const paper = $(r, '.xl-slot'); if (paper) { const f = Math.max(1 - E.out3(prog(t, 62.72, 0.24)) - (t < 62.72 ? 1 : 0), 1 - E.out3(prog(t, 63.22, 0.24)) - (t < 63.22 ? 1 : 0)); paper.style.transform = `translateX(${-f * 60}px)`; paper.style.opacity = String(1 - f * 0.6); } }
        }} />
      </div></Prop>
      {/* 91 in the cell it was made for. */}
      {act === 'land' && <Prop x={HOME.x} y={HOME.y + shift} w={HOME.w} h={HOME.h} origin="50% 100%" near={1.2}><Tile w={HOME.w} h={HOME.h} lift={HOME.h * (0.1 * (1 - seat) + n.hop * 1.6 + Math.max(0, kick(t, 55.5, 1.3, 3)) * 0.5) * (1 - prog(t, 56.9, 0.6))} turn={n.turn * 0.8 * (1 - prog(t, 56.9, 0.6))} sx={(1.08 - 0.08 * seat) * n.sx} sy={(0.72 + 0.28 * seat) * n.sy} /></Prop>}
      {act === 'juan' && t > 63.6 && <>
        {/* The empty seat, and the grade the teacher types into it. */}
        {t > 70.55 && t < T.enter && <Prop x={GAP.x - 0.8} y={GAP.y - 0.8 + (SCROLL - scroll)} w={GAP.w + 1.6} h={GAP.h + 1.6} near={1.2}><div style={{ position: 'absolute', inset: 0, background: typed ? '#fff' : 'rgba(255,235,170,1)', border: '1.7px solid #1a7f4b', boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', font: `400 ${14.67 * K}px/1 Carlito`, color: '#000' }}>{typed}{Math.floor(t * 2.4) % 2 === 0 && typed.length < 2 && <span style={{ width: 0.7, height: 9.5, background: '#000', marginLeft: 0.6 }} />}</div></Prop>}
        {t >= T.enter && <Prop x={GAP.x} y={GAP.y} w={GAP.w} h={GAP.h} origin="50% 100%" near={1.2}><Tile text="89" color={BLUE} w={GAP.w} h={GAP.h} life={1 - calm} textOpacity={0} lift={GAP.h * (0.18 * hello + Math.max(0, kick(t, 72.5, 1.5, 3)) * 0.6) * (1 - calm)} sx={0.8 + 0.2 * hello} sy={1.25 - 0.25 * hello} /><div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', font: `750 ${GAP.h * 0.74}px/1 "Inter Big"`, letterSpacing: '-0.035em', color: '#fff', opacity: 1 - calm, transform: `translateY(${-GAP.h * (0.18 * hello + Math.max(0, kick(t, 72.5, 1.5, 3)) * 0.6) * (1 - calm)}px)` }}>89</div></Prop>}
        {/* 91, the bouncing ball. */}
        {(t < 68.4 || t > 70.6) && <Prop x={b.x - 18} y={b.y - 15.5 + (SCROLL - scroll)} w={36} h={16} origin="50% 100%" near={1.3} style={{ opacity: Math.min(prog(t, 63.75, 0.2), 1 - prog(t, 68.25, 0.12) + prog(t, 70.6, 0.2)) }}><Tile w={36} h={16} lift={2} turn={(b.over ? 9 * b.over : 0) + n.turn + (t > T.enter && t < 73.4 ? -8 * win(t, 72.35, 73.4, 0.2, 0.3) : 0)} sx={1 + b.squash * 0.16} sy={1 - b.squash * 0.26} /></Prop>}
      </>}
      {t > 57.6 && t < 59.0 && <Prop x={0} y={0} w={1440} h={810}><Cursor t={t} x={c1.x} y={c1.y} clicks={[58.3]} size={20} opacity={win(t, 57.6, 59.0, 0.2, 0.3)} /></Prop>}
      {t > 62.3 && t < 63.75 && <Prop w={1440} h={810}><Cursor t={t} x={c2.x} y={c2.y} clicks={[62.7, 63.2]} size={18} opacity={win(t, 62.3, 63.75, 0.15, 0.25)} /></Prop>}
      {t > 69.3 && t < 71.4 && <Prop w={1440} h={810} near={1.2}><Cursor t={t} x={c3.x} y={c3.y + (t < 70.7 ? SCROLL - scroll : 0)} clicks={[70.5]} size={keys(t, [[70.2, 18], [70.75, 7, E.io3]])} opacity={win(t, 69.3, 71.4, 0.2, 0.3)} /></Prop>}
    </Stage>
    {t < T.land + 0.35 && <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 53% 46%, rgba(255,214,130,.95), rgba(255,190,80,.0) 55%)', opacity: 0.8 * (1 - E.out2(prog(t, T.land, 0.35))) }} />}
  </div>;
}
void hash; void AMBER;
