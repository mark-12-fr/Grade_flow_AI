import { AbsoluteFill } from 'remotion';
import { FilmClock, useFonts, useT } from './lib/film';
import { Bar } from './lib/Bar';
import { World } from './scenes/World';
import { Another } from './scenes/Another';
import { Flight } from './scenes/Flight';
import { Inside } from './scenes/Inside';
import { Record } from './scenes/Record';
import { Montage } from './scenes/Montage';
import { CardDay } from './scenes/CardDay';
import { E, lerp, prog } from './lib/math';
import { T } from './timeline';

function Scenes({ quality }: { quality: number }) {
  const t = useT(); const rewound = t < T.rewind ? t : lerp(T.rewind, 11.4, E.io3(prog(t, T.rewind, 1.5)));
  return <AbsoluteFill style={{ background: '#0b1220' }}>
    {t < T.fold && <World t={rewound} />}
    {t >= T.fold && t < T.burst + 0.65 && <Another t={t} world={<World t={rewound} />} />}
    {t >= T.land - 0.02 && t < T.sf10 && <Inside t={t} />}
    {t >= T.sf10 && t < T.ranked && <Record t={t} />}
    {t >= T.ranked && t < T.dark && <Montage t={t} />}
    {t >= T.dark && t < T.logo + 0.4 && <CardDay t={t} quality={quality} />}
    {t >= T.burst && t < T.land && <Flight t={t} quality={quality} />}
    <Bar />
  </AbsoluteFill>;
}
/** `samples`: exposures per frame for the HTML scenes. `quality`: exposures per frame inside the 3D scenes. */
export function Film({ samples, quality }: { samples: number; quality: number }) { const ready = useFonts(); return ready ? <FilmClock samples={samples}><Scenes quality={quality} /></FilmClock> : null; }
