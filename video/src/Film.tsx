import { AbsoluteFill } from 'remotion';
import { FilmClock, useFonts, useT } from './lib/film';
import { Bar } from './lib/Bar';
import { World } from './scenes/World';
import { Another } from './scenes/Another';
import { E, lerp, prog } from './lib/math';
import { T } from './timeline';

function Scenes() {
  const t = useT(); const rewound = t < T.rewind ? t : lerp(T.rewind, 11.4, E.io3(prog(t, T.rewind, 1.5)));
  return <AbsoluteFill style={{ background: '#0b1220' }}>
    {t < T.fold && <World t={rewound} />}
    {t >= T.fold && t < T.burst + 1.2 && <Another t={t} world={<World t={rewound} />} />}
    <Bar />
  </AbsoluteFill>;
}
export function Film({ samples }: { samples: number }) { const ready = useFonts(); return ready ? <FilmClock samples={samples}><Scenes /></FilmClock> : null; }
