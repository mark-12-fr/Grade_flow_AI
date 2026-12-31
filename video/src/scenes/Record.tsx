/** Scene 9: the SF10, a learner's permanent record, seen from its feet. Real two-page form, real cells. */
import { Paper, type Cells } from '../lib/Paper';
import { Prop, Stage } from '../lib/Stage';
import { Tile } from '../lib/Tile';
import { SF10, at10 } from '../captured';
import { clamp, E, keys, kick, prog, spring } from '../lib/math';
import { nod } from '../lib/act';
import { T } from '../timeline';

const GAP = 190, X2 = SF10[0].w + GAP; const HOME = at10[1]('AT118'), HONORS = at10[1]('J198');
export function Record({ t }: { t: number }) {
  const n = nod(t); const cx = X2 + HOME.x + HOME.w / 2, cy = HOME.y + HOME.h / 2, hx = X2 + 415, hy = HONORS.y + 12, words = HONORS.w / 2 - 57; const a = T.sf10;
  const cam = {
    x: keys(t, [[a, 1500], [a + 1.35, cx - 330, E.io3], [a + 2.35, cx - 300, E.lin], [a + 2.95, hx, E.io4], [T.ranked, hx + 12, E.lin]]), y: keys(t, [[a, 2290], [a + 1.35, 330, E.io3], [a + 2.35, 300, E.lin], [a + 2.95, hy - 10, E.io4], [T.ranked, hy - 16, E.lin]]),
    zoom: keys(t, [[a, 0.66], [a + 1.35, 1.28, E.io3], [a + 2.35, 1.42, E.lin], [a + 2.95, 2.1, E.io4], [T.ranked, 2.2, E.lin]]), pitch: keys(t, [[a, -58], [a + 1.35, -20, E.io3], [a + 2.35, -15, E.lin], [a + 2.95, 0, E.io3]]), yaw: keys(t, [[a, -10], [a + 1.35, 9, E.io3], [a + 2.35, 6, E.lin], [a + 2.95, 0, E.io3]]), eye: keys(t, [[a, 1150], [a + 1.35, 1700], [a + 2.95, 2600]]), lens: keys(t, [[a, 16], [a + 2.35, 14], [a + 2.95, 6]]), cy: 470
  };
  const rise = (d: number) => (1 - E.out4(prog(t, a - 0.1 + d, 0.9))) * 2600; const mark = E.io3(prog(t, a + 2.75, 0.55));
  const patch = (c: Cells) => { const e = c.text('AT118'); if (e) e.style.visibility = 'hidden'; const h = c.text('J198'); if (h) { h.style.background = `linear-gradient(90deg, rgba(245,165,36,.78), rgba(245,165,36,.78)) no-repeat ${words}px 70% / ${mark * 114}px 86%`; h.style.fontWeight = '700'; h.style.transformOrigin = '50% 70%'; h.style.transform = `scale(${1 + 0.14 * Math.max(0, kick(t, a + 2.95, 1.9, 4))})`; } };
  return <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 70% 90% at 50% 0%, #2a4070 0%, #13203a 42%, #0b1220 100%)' }}>
    <Stage cam={cam}>
      {[0, 1].map((p) => <Prop key={p} x={p ? X2 : 0} y={rise(p * 0.12)} w={SF10[p].w} h={SF10[p].h}><div style={{ boxShadow: '0 0 180px rgba(120,160,255,.22), 0 60px 160px rgba(0,0,0,.5)' }}><Paper screen="sf10-maria" page={p} patch={p ? patch : undefined} /><div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(11,18,32,0) 45%, rgba(11,18,32,${0.42 * (1 - prog(t, a + 2.3, 0.6))}) 100%)` }} /></div></Prop>)}
      <Prop x={X2 + HOME.x} y={HOME.y + rise(0.12)} w={HOME.w} h={HOME.h} origin="50% 100%" near={1.2}><Tile w={HOME.w} h={HOME.h} lift={HOME.h * (0.12 + n.hop * 1.6 + 0.5 * Math.max(0, kick(t, a + 1.2, 1.3, 3)))} turn={n.turn} sx={n.sx * (0.9 + 0.1 * spring(t, a + 0.6))} sy={n.sy} /></Prop>
    </Stage>
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(150,185,255,.16), transparent 46%)', opacity: clamp(1 - prog(t, a + 2.4, 0.5)) }} />
  </div>;
}
