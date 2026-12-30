/** The narrator's captions, typed into a spreadsheet formula bar. The name box shows the real cell 91 is in at that moment. */
import { SCRIPT, T } from '../timeline';
import { clamp, E, keys, mix, prog, spring } from './math';
import { useT } from './film';

/** 0 = the bar sits on a dark picture, 1 = on a light one. */
const light = (t: number) => keys(t, [[4.2, 0], [6.2, 1], [T.rush, 1], [T.rush + 2.6, 0], [T.rewind + 0.5, 0], [T.rewind + 1.1, 1], [T.splash - 0.1, 1], [T.splash + 0.3, 0], [T.page - 0.1, 0], [T.page + 0.4, 1], [T.burst + 0.2, 1], [T.burst + 1.0, 0], [T.land - 0.4, 0], [T.land, 1], [T.sf10, 1], [T.sf10 + 0.4, 0], [T.ranked - 0.1, 0], [T.ranked + 0.1, 1], [T.night + 0.35, 1], [T.night + 0.7, 0], [T.morning, 0], [T.morning + 1.2, 1], [T.morph, 1], [T.logo - 0.3, 0]]);
export function Bar() {
  const t = useT(); const day = light(t);
  const i = SCRIPT.findIndex((l, n) => t >= l.at - 0.02 && t < (SCRIPT[n + 1]?.at ?? T.end) - 0.02); const line = i < 0 ? null : SCRIPT[i];
  const typedStart = t < SCRIPT[0].at ? (t < T.key9 ? '' : t < T.key1 ? '9' : '91') : null;
  const lastAct = t >= T.cut && t < SCRIPT[SCRIPT.length - 1].at ? (t < T.last8a ? '' : t < T.last8b ? '8' : '88') : null;
  const url = t >= T.logo + 3.7 && t < T.cut; const typed = (s: string, at: number, dur: number) => s.slice(0, Math.floor(clamp((t - at) / dur) * s.length + 0.0001));
  const text = typedStart ?? lastAct ?? (url ? typed('grade-flow-ai-silk.vercel.app', T.logo + 3.75, 0.8) : line ? typed(line.text, line.at, Math.max(0.35, line.dur * 0.82)) : '');
  const full = line && t > line.at + line.dur; const gone = line && !url ? E.in2(prog(t, line.at + line.dur + 1.5, 0.4)) : 0;
  const caret = (Math.floor(t * 2.2) % 2 === 0 || !full) ? 1 : 0; const cell = t < SCRIPT[0].at ? 'F21' : lastAct !== null ? 'I21' : url ? 'URL' : line?.cell ?? '';
  // Hidden while the picture should be alone: the flight, and the last long look at the card.
  const show = Math.min(spring(t, 0.25, 1.6, 0.8), 1 - E.io3(prog(t, T.burst - 0.1, 0.5)) + E.out4(prog(t, T.land - 0.1, 0.6)), 1 - E.io2(prog(t, T.dark - 0.2, 0.5)) + E.io2(prog(t, T.morning + 0.2, 0.6)));
  const swap = line ? 1 - E.out3(prog(t, line.at - 0.02, 0.28)) : 0; const c = (a: string, b: string) => mix(a, b, day);
  return (
    <div style={{ position: 'absolute', left: 340, top: 958, width: 1240, height: 68, transform: `translateY(${(1 - clamp(show)) * 150}px)`, borderRadius: 14, display: 'flex', alignItems: 'center', background: c('#101b2f', '#ffffff'), boxShadow: `0 0 0 1.5px ${c('#2a3d5f', '#d3dbe7')}, 0 18px 50px rgba(8,14,30,${0.5 - 0.32 * day})`, overflow: 'hidden', fontFamily: 'Inter,sans-serif' }}>
      <div style={{ width: 164, height: '100%', display: 'grid', placeItems: 'center', background: c('#16243d', '#f3f6fa'), borderRight: `1.5px solid ${c('#2a3d5f', '#d3dbe7')}`, color: c('#f5a524', '#b45309'), font: '650 25px/1 Inter', letterSpacing: '.01em', fontVariantNumeric: 'tabular-nums' }}><span style={{ transform: `translateY(${swap * 26}px)`, opacity: 1 - swap }}>{cell}</span></div>
      <div style={{ width: 66, textAlign: 'center', font: 'italic 600 27px/1 Georgia,"Liberation Serif",serif', color: c('#6f86ac', '#94a3b8') }}>fx</div>
      <div style={{ flex: 1, whiteSpace: 'pre', font: '520 30.5px/68px Inter', letterSpacing: '-0.012em', color: c('#eaf1fb', '#0f172a'), opacity: 1 - gone }}>{text}<span style={{ display: 'inline-block', width: 2.5, height: 35, marginLeft: 3, verticalAlign: '-7px', background: c('#f5a524', '#2563eb'), opacity: caret }} /></div>
    </div>
  );
}
