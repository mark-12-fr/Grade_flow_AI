/** The narrator's captions, typed into a spreadsheet formula bar. The name box shows the real cell 91 is in at that moment. */
import { SCRIPT, T } from '../timeline';
import { clamp, E, keys, lerp, mix, prog, spring } from './math';
import { useT } from './film';
import { GROOVE } from '../scenes/Inside';

/** 0 = the bar sits on a dark picture, 1 = on a light one. */
const light = (t: number) => keys(t, [[4.55, 0], [4.85, 1], [T.rush + 1.3, 1], [T.rush + 1.6, 0], [T.rewind + 0.95, 0], [T.rewind + 1.2, 1], [T.splash, 1], [T.splash + 0.25, 0], [T.page + 0.1, 0], [T.page + 0.35, 1], [T.burst + 0.3, 1], [T.burst + 0.5, 0], [T.land - 0.3, 0], [T.land - 0.1, 1], [T.sf10, 1], [T.sf10 + 0.22, 0], [T.ranked - 0.05, 0], [T.ranked + 0.05, 1], [T.night + 0.68, 1], [T.night + 0.9, 0], [T.morning, 0], [T.morning + 0.2, 1], [T.morph + 0.28, 1], [T.morph + 0.5, 0]]);
/** At these cuts the old line goes away at once and the name box already shows the next cell. */
const CUTS = [T.land, T.groove, T.sf10, T.ranked, T.zipped, T.backed, T.night];
export function Bar() {
  const t = useT(); const day = light(t);
  const i = SCRIPT.findIndex((l, n) => t >= l.at - 0.02 && t < (SCRIPT[n + 1]?.at ?? T.end) - 0.02); const line = i < 0 ? null : SCRIPT[i];
  const typedStart = t < SCRIPT[0].at ? (t < T.key9 ? '' : t < T.key1 ? '9' : '91') : null;
  const lastAct = t >= T.cut && t < SCRIPT[SCRIPT.length - 1].at ? (t < T.last8a ? '' : t < T.last8b ? '8' : '88') : null;
  const url = t >= T.tag && t < T.cut; const cutAt = line ? CUTS.find((c) => c > line.at && t >= c - 0.12) : undefined; const typed = (s: string, at: number, dur: number) => s.slice(0, Math.floor(clamp((t - at) / dur) * s.length + 0.0001));
  const undo = E.io2(prog(t, T.rewind, 0.75)) * (t < T.fold + 0.05 ? 1 : 0); // Ctrl + Z also takes back the words
  const text = typedStart ?? lastAct ?? (url ? typed('grade-flow-ai-silk.vercel.app', T.url, 0.8) : line ? (undo > 0 ? line.text.slice(0, Math.ceil((1 - undo) * line.text.length)) : typed(line.text, line.at, Math.max(0.35, line.dur * 0.82))) : '');
  const full = line && t > line.at + line.dur; const gone = lastAct !== null ? 0 : line && !url ? Math.max(E.in2(prog(t, line.at + line.dur + 1.5, 0.4)), cutAt !== undefined ? prog(t, cutAt - 0.12, 0.12) : 0) : 0;
  const caret = (Math.floor(t * 2.2) % 2 === 0 || !full) ? 1 : 0; const cell = t < SCRIPT[0].at || (undo >= 1 && t < T.fold + 0.05) ? 'F21' : lastAct !== null ? 'I21' : url ? 'URL' : cutAt !== undefined && t >= cutAt ? (cutAt === T.groove ? [...GROOVE].reverse().find((n) => n.at <= t)?.ref ?? 'AA9' : SCRIPT[i + 1].cell) : line?.cell ?? '';
  // Hidden while the picture should be alone: the flight, and the last long look at the card.
  const show = Math.min(spring(t, 0.25, 1.6, 0.8), 1 - E.io3(prog(t, T.burst - 0.1, 0.5)) + E.out4(prog(t, T.land - 0.1, 0.6)), 1 - E.io2(prog(t, T.dark - 0.2, 0.5)) + E.io2(prog(t, T.morning + 0.2, 0.6)));
  const cta = url ? E.io4(prog(t, T.tag + 0.02, 0.62)) : 0; // for the web address the bar shortens and comes closer
  const swap = line ? 1 - E.out3(prog(t, line.at - 0.02, 0.28)) : 0; const c = (a: string, b: string) => mix(a, b, day), ink = (a: string, b: string) => (day > 0.5 ? b : a);
  return (
    <div style={{ position: 'absolute', left: lerp(340, 603, cta), top: 958, width: lerp(1240, 714, cta), height: 68, transform: `translateY(${(1 - clamp(show)) * 150 - 34 * cta}px) scale(${lerp(1, 1.62, cta)})`, borderRadius: 14, display: 'flex', alignItems: 'center', background: c('#101b2f', '#ffffff'), boxShadow: `0 0 0 1.5px ${c('#2a3d5f', '#d3dbe7')}, 0 18px 50px rgba(8,14,30,${0.5 - 0.32 * day})`, overflow: 'hidden', fontFamily: 'Inter,sans-serif' }}>
      <div style={{ width: 164, height: '100%', display: 'grid', placeItems: 'center', background: c('#16243d', '#f3f6fa'), borderRight: `1.5px solid ${c('#2a3d5f', '#d3dbe7')}`, color: ink('#f5a524', '#b45309'), font: '650 25px/1 Inter', letterSpacing: '.01em', fontVariantNumeric: 'tabular-nums' }}><span style={{ transform: `translateY(${swap * 26}px)`, opacity: 1 - swap }}>{cell}</span></div>
      <div style={{ width: 66, textAlign: 'center', font: 'italic 600 27px/1 Georgia,"Liberation Serif",serif', color: ink('#6f86ac', '#94a3b8') }}>fx</div>
      <div style={{ flex: 1, whiteSpace: 'pre', font: '520 30.5px/68px Inter', letterSpacing: '-0.012em', color: ink('#eaf1fb', '#0f172a'), opacity: 1 - gone }}>{text}<span style={{ display: 'inline-block', width: 2.5, height: 35, marginLeft: 3, verticalAlign: '-7px', background: ink('#f5a524', '#2563eb'), opacity: caret }} /></div>
    </div>
  );
}
