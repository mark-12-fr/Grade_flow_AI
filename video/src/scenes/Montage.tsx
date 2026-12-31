/** Scene 10: ranked, zipped, backed up, and a teacher who is finally asleep. All four are the app's own pages. */
import { AppScreen, $, $$, type Root } from '../lib/AppScreen';
import { Cursor, cursorAt } from '../lib/Cursor';
import { Prop, Stage } from '../lib/Stage';
import { ui } from '../captured';
import { clamp, E, hash, keys, kick, lerp, mix, prog, spring, win } from '../lib/math';
import { T } from '../timeline';

const Window = ({ children, dark = 0 }: { children: React.ReactNode; dark?: number }) => <div style={{ borderRadius: 12, overflow: 'hidden', boxShadow: `0 40px 120px rgba(15,23,42,${0.28 + dark * 0.4})` }}>{children}</div>;

function Ranked({ t }: { t: number }) {
  const a = T.ranked, row = ui('ranking', '.rank-table tbody tr:nth-child(3)');
  const patch = (r: Root) => {
    $$(r, '.rank-stat').forEach((e, i) => { const p = spring(t, a - 0.06 + i * 0.05, 2.6, 0.55); e.style.transform = `translateY(${(1 - p) * -90}px)`; e.style.opacity = String(clamp(p * 1.4)); });
    $$(r, '.rank-table tbody tr').forEach((tr, i) => { const p = E.out4(prog(t, a + 0.04 + i * 0.065, 0.5)); tr.style.transform = `translateX(${(1 - p) * 900}px)`; tr.style.opacity = String(p); if (i === 2) { const h = E.io2(prog(t, a + 0.85, 0.35)); tr.style.background = `linear-gradient(90deg, rgba(245,165,36,.34) ${h * 100}%, transparent ${h * 100}%)`; const m = $(tr, '.rank-badge')!; m.style.transform = `scale(${1 + 0.7 * Math.max(0, kick(t, a + 0.9, 1.9, 4))})`; } });
  };
  return <Stage cam={{ x: keys(t, [[a, 800], [a + 0.8, 780, E.out3], [a + 2, row.x + 470, E.io2]]), y: keys(t, [[a, 400], [a + 0.8, 420], [a + 2, row.cy - 14, E.io2]]), zoom: keys(t, [[a, 1.42], [a + 0.8, 1.52, E.out3], [a + 2, 2.35, E.io2]]), pitch: keys(t, [[a, 30], [a + 2, 14, E.io2]]), yaw: keys(t, [[a, -24], [a + 2, -8, E.io2]]), roll: keys(t, [[a, 5], [a + 2, 1, E.io2]]), eye: 1900, lens: 12, cy: 470 }}><Prop w={1440} h={810} near={1.3}><Window><AppScreen name="ranking" patch={patch} /></Window></Prop></Stage>;
}

const FOLDERS: [string, string[]][] = [['ABM', ['ABM12-A', 'ABM12-B', 'ABM12-C']], ['GAS', ['GAS12-A', 'GAS12-B']], ['HEALTH', ['HEALTH12-A']], ['HUMSS', ['HUMSS12-A', 'HUMSS12-B', 'HUMSS12-C', 'HUMSS12-D']], ['STEM', ['STEM12-A', 'STEM12-B', 'STEM12-C']]];
function Zipped({ t }: { t: number }) {
  const a = T.zipped, btn = ui('school-selected', '.sf10-actions .btn:nth-of-type(1)'), n = Math.min(13, Math.floor(prog(t, a + 0.16, 0.95) * 13.99)), pack = E.in3(prog(t, a + 1.22, 0.3)), done = spring(t, a + 1.5, 2.8, 0.5);
  const patch = (r: Root) => { const b = $(r, '.sf10-actions .btn:nth-of-type(1)')!; const label = t < a + 0.16 ? 'Download ZIP by strand (412)' : n < 13 ? `Preparing section ${n + 1} of 13…` : 'Download ZIP by strand (412)'; b.lastChild!.textContent = ` ${label}`; b.style.background = t < a + 0.3 ? 'var(--ice)' : ''; };
  return <>
    <Stage cam={{ x: keys(t, [[a, btn.cx], [a + 2, btn.cx - 60, E.lin]]), y: keys(t, [[a, btn.cy - 10], [a + 0.4, btn.cy - 200, E.io3], [a + 2, btn.cy - 214, E.lin]]), zoom: keys(t, [[a, 2.7], [a + 0.4, 1.5, E.io3], [a + 2, 1.44, E.lin]]), pitch: keys(t, [[a, 0], [a + 0.4, 12, E.io3]]), lens: 8, cy: 480 }}><Prop w={1440} h={810}><Window><AppScreen name="school-selected" patch={patch} /></Window></Prop></Stage>
    <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(228,235,245,.35), rgba(228,235,245,.88) 55%)', opacity: E.io2(prog(t, a + 0.25, 0.3)) }} />
    {FOLDERS.map(([name, files], i) => { const before = FOLDERS.slice(0, i).reduce((s, f) => s + f[1].length, 0); const p = spring(t, a + 0.24 + i * 0.07, 2.8, 0.55); const x = lerp(960 + (i - 2) * 352, 960, pack), y = lerp(430 + Math.abs(i - 2) * 14, 470, pack);
      return <div key={name} style={{ position: 'absolute', left: x, top: y, width: 326, transform: `translate(-50%,-50%) translateY(${(1 - p) * 420}px) scale(${lerp(1, 0.2, pack)}) rotate(${(i - 2) * 1.4 * (1 - pack)}deg)`, opacity: clamp(p * 2) * (1 - E.in3(pack)), borderRadius: 20, background: '#fff', boxShadow: '0 0 0 1.5px #dbe3ee, 0 26px 60px rgba(15,23,42,.2)', padding: '22px 24px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, font: '750 32px/1 "Inter Big"', letterSpacing: '-0.03em', color: '#0f172a' }}><svg width="38" height="38" viewBox="0 0 24 24" fill="#f5a524" stroke="#d98a0b" strokeWidth="1.2" strokeLinejoin="round"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" /></svg>{name}</div>
        <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>{files.map((f, k) => { const q = n > before + k ? 1 : 0, at = a + 0.16 + ((before + k + 1) / 13.99) * 0.95, s = spring(t, at, 3.4, 0.5); return <div key={f} style={{ font: '560 21px/1.2 Inter', color: '#334155', letterSpacing: '-0.02em', opacity: q, transform: `translateY(${(1 - s) * -26}px)`, whiteSpace: 'nowrap' }}><span style={{ color: '#b91c1c', fontWeight: 700, fontSize: 16, marginRight: 8 }}>PDF</span>SF9_{f}</div>; })}</div>
      </div>; })}
    {done > 0 && <div style={{ position: 'absolute', left: 960, top: 470, transform: `translate(-50%,-50%) scale(${lerp(0.5, 1, done)})`, opacity: clamp(done * 2), background: '#0f1b33', color: '#fff', borderRadius: 24, padding: '34px 48px', boxShadow: '0 40px 90px rgba(8,14,30,.4)', textAlign: 'center', whiteSpace: 'nowrap' }}><div style={{ font: '750 44px/1.1 "Inter Big"', letterSpacing: '-0.035em' }}>SF9_Grade-12-All-sections_412-Reports<span style={{ color: '#f5a524' }}>.zip</span></div><div style={{ font: '520 27px/1.3 Inter', color: '#b8c7e0', marginTop: 12 }}>412 report cards · one folder per strand · one PDF per section</div></div>}
  </>;
}

function Backed({ t }: { t: number }) {
  const a = T.backed, card = ui('settings', '.workspace-card:nth-child(2)'), up = spring(t, a + 0.12, 1.9, 0.6);
  const patch = (r: Root) => { const i = $(r, '.workspace-cloud-status .history-icon'); if (i) i.style.transform = `scale(${1 + 0.35 * Math.max(0, kick(t, a + 0.1, 1.6, 3)) + 0.2 * Math.max(0, kick(t, a + 1.0, 1.6, 3))})`; };
  return <>
    <Stage cam={{ x: keys(t, [[a, card.x + 330], [a + 2, card.x + 400, E.lin]]), y: card.y + 128, zoom: keys(t, [[a, 2.0], [a + 0.5, 2.16, E.out3], [a + 2, 2.22, E.lin]]), yaw: keys(t, [[a, 26], [a + 0.6, 15, E.out3], [a + 2, 12, E.lin]]), pitch: 5, eye: 1900, lens: 10, cy: 470 }}><Prop w={1440} h={810}><Window><AppScreen name="settings" patch={patch} /></Window></Prop></Stage>
    <div style={{ position: 'absolute', left: 1330, top: 96, width: 414, height: 868, transform: `perspective(1800px) translateY(${(1 - up) * 1100}px) rotateY(-16deg) rotateX(4deg) rotateZ(2deg)`, transformOrigin: '50% 60%', borderRadius: 62, background: '#0b1220', boxShadow: '0 0 0 3px #33415a, 0 70px 140px rgba(8,14,30,.45)', padding: 12, boxSizing: 'border-box' }}><AppScreen name="mobile-backup" mobile style={{ borderRadius: 50 }} scroll={Math.round(E.io3(prog(t, a + 0.75, 0.8)) * 210)} /></div>
  </>;
}

/** The switch to dark mode spreads from the button that was pressed; then the lid comes down. */
function Night({ t }: { t: number }) {
  const a = T.night, moon = ui('settings', '.theme-toggle'), press = a + 0.36, r = E.io3(prog(t, press, 0.75)) * 1720, shut = E.in3(prog(t, a + 1.75, 0.95)), m = 21 * 60 + 47; void m;
  const c = cursorAt(t, [{ at: a, x: 1180, y: 190 }, { at: press - 0.04, x: moon.cx, y: moon.cy }, { at: press + 0.6, x: moon.cx + 6, y: moon.cy + 10 }]);
  return <><div style={{ position: 'absolute', inset: 0, background: '#070c17', opacity: E.io2(prog(t, press, 0.7)) }} />
    <Stage cam={{ x: keys(t, [[a, 1010], [press, 1030, E.lin], [press + 0.95, 720, E.io3]]), y: keys(t, [[a, 210], [press, 200], [press + 0.95, 405, E.io3]]), zoom: keys(t, [[a, 2.0], [press, 2.12, E.lin], [press + 0.95, 1.12, E.io3], [T.dark, 1.02, E.lin]]), eye: 1700, cy: 470 }}>
      <Prop w={1440} h={810} origin="50% 100%" turn={`rotateX(${-89.5 * shut}deg)`} style={{ opacity: 1 - prog(t, a + 2.68, 0.22) }}><div style={{ boxShadow: `0 0 0 14px #0f1623, 0 0 0 16px #2a3550, 0 0 ${160 * (1 - shut)}px rgba(96,165,250,${0.28 * prog(t, press, 0.7)})`, borderRadius: 12, position: 'relative' }}>
        <AppScreen name="sf9-fixed" style={{ borderRadius: 12 }} />
        <div style={{ position: 'absolute', inset: 0, clipPath: `circle(${r}px at ${moon.cx}px ${moon.cy}px)`, borderRadius: 12, overflow: 'hidden' }}><AppScreen name="sf9-fixed" dark /></div>
        <div style={{ position: 'absolute', inset: 0, borderRadius: 12, background: '#02050b', opacity: E.io2(prog(t, a + 1.55, 1.0)) * 0.75 }} />
      </div></Prop>
      {t < press + 0.8 && <Prop w={1440} h={810}><Cursor t={t} x={c.x} y={c.y} clicks={[press]} size={20} opacity={1 - prog(t, press + 0.4, 0.3)} /></Prop>}
    </Stage>
    <Hour t={t} />
  </>;
}
/** The clock of that night: 9:47 PM, and then the hours nobody had to work. */
function Hour({ t }: { t: number }) {
  const m = Math.round(lerp(21 * 60 + 47, 30 * 60 + 30, E.io2(prog(t, 86.95, 1.2)))), h = Math.floor(m / 60) % 24;
  return <div style={{ position: 'absolute', right: 96, top: 74, textAlign: 'right', color: mix('#cfe0ff', '#fff1d6', E.io2(prog(t, 87.2, 0.9))), opacity: win(t, T.night + 0.91, 88.75, 0.4, 0.4), font: '640 64px/1 "Inter Big"', letterSpacing: '-0.04em', fontVariantNumeric: 'tabular-nums' }}>{((h + 11) % 12) + 1}:{String(m % 60).padStart(2, '0')} {h < 12 ? 'AM' : 'PM'}</div>;
}
/** One second of sleep: the sky turns while the clock runs. The printer wakes up in this light. */
export function Dawn({ t }: { t: number }) {
  const p = prog(t, T.dark, 1.5), up = E.io2(p); const sky = (a: string, b: string, c: string) => (p < 0.5 ? mix(a, b, E.sine(p * 2)) : mix(b, c, E.sine(p * 2 - 1)));
  return <><div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${sky('#070c17', '#141c3a', '#4c6394')} 0%, ${sky('#070c17', '#2b2b56', '#8b93b8')} 46%, ${sky('#070c17', '#6b4560', '#f0b98a')} 82%, ${sky('#070c17', '#a85d4e', '#ffd9a0')} 100%)` }} />
    <div style={{ position: 'absolute', left: 960, top: lerp(1330, 980, up), width: 1500, height: 1500, transform: 'translate(-50%,-50%)', background: 'radial-gradient(circle, rgba(255,214,140,.95) 0%, rgba(255,170,84,.5) 18%, rgba(255,150,80,.16) 42%, rgba(255,150,80,0) 66%)', opacity: E.io2(prog(t, T.dark + 0.1, 1.0)) }} />
    <Hour t={t} /></>;
}
export function Montage({ t }: { t: number }) {
  const s = t < T.zipped ? 0 : t < T.backed ? 1 : t < T.night ? 2 : 3; const at = [T.ranked, T.zipped, T.backed, T.night][s], bump = 1 + 0.035 * (1 - E.out4(prog(t, at, 0.4)));
  return <div style={{ position: 'absolute', inset: 0, background: '#e4ebf5', overflow: 'hidden' }}><div style={{ position: 'absolute', inset: 0, transform: `scale(${bump})` }}>{s === 0 ? <Ranked t={t} /> : s === 1 ? <Zipped t={t} /> : s === 2 ? <Backed t={t} /> : <Night t={t} />}</div></div>;
}
void hash;
