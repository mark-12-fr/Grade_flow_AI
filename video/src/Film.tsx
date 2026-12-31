import { AbsoluteFill } from 'remotion';
import { FilmClock, useFonts, useT } from './lib/film';
import { Bar } from './lib/Bar';
import { World } from './scenes/World';
import { Another } from './scenes/Another';
import { Flight } from './scenes/Flight';
import { Inside } from './scenes/Inside';
import { Record } from './scenes/Record';
import { Dawn, Montage } from './scenes/Montage';
import { CardDay } from './scenes/CardDay';
import { Logo, Sting, UndoKeys } from './scenes/Ending';
import { E, lerp, prog } from './lib/math';
import { T } from './timeline';

/** Nobody should wonder whether these are real learners: said before the first name appears, and again next to the web address. */
function Notice() {
  const t = useT(); const start = E.io2(prog(t, 0.4, 0.5)) * (1 - E.io2(prog(t, 3.4, 0.35))), finish = t < T.cut ? E.io2(prog(t, T.url + 0.35, 0.5)) : 0;
  const a = Math.max(start, finish); return a > 0 ? <div style={{ position: 'absolute', left: 0, right: 0, top: 1033, textAlign: 'center', opacity: a }}><span style={{ display: 'inline-block', padding: '7px 16px', borderRadius: 9, background: '#0b1326', font: '500 22px/1 Inter', color: '#a9bbd8' }}>All names, LRNs and grades are fictional. The app is real.</span></div> : null;
}

function Scenes({ quality }: { quality: number }) {
  const t = useT(); const rewound = t < T.rewind ? t : lerp(T.rewind, 11.4, E.io3(prog(t, T.rewind, 1.5)));
  return <AbsoluteFill style={{ background: '#0b1220' }}>
    {t < T.fold && <World t={rewound} />}
    {t >= T.fold && t < T.burst + 0.65 && <Another t={t} world={<World t={rewound} />} />}
    {t >= T.land - 0.02 && t < T.sf10 && <Inside t={t} />}
    {t >= T.sf10 && t < T.ranked && <Record t={t} />}
    {t >= T.ranked && t < T.dark && <Montage t={t} />}
    {t >= T.dark && t < T.morning + 0.8 && <Dawn t={t} />}
    {t >= T.morning && t < T.logo && <div style={{ position: 'absolute', inset: 0, filter: t > T.morph + 0.1 ? `blur(${E.in2(prog(t, T.morph + 0.1, 0.8)) * 16}px)` : undefined }}><CardDay t={t} quality={quality} /></div>}
    {t < T.fold + 0.4 && <UndoKeys t={t} />}
    {t >= T.morph && t < T.cut && <Logo t={t} />}
    {t >= T.burst && t < T.land && <Flight t={t} quality={quality} />}
    {t >= T.cut && <Sting t={t} />}
    <Notice />
    <Bar />
    {t > 114.9 && <div style={{ position: 'absolute', inset: 0, background: '#000', opacity: E.io2(prog(t, 114.95, 0.4)) }} />}
  </AbsoluteFill>;
}
/** `samples`: exposures per frame for the HTML scenes. `quality`: exposures per frame inside the 3D scenes. */
export function Film({ samples, quality, phases = 1 }: { samples: number; quality: number; phases?: number }) { const ready = useFonts(); return ready ? <FilmClock samples={samples} phases={phases}><Scenes quality={quality} /></FilmClock> : null; }
