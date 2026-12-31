/** Film time. One output frame can be made of several samples (shutter + lens), so fast moves blur and close-ups have real depth of field. */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

/** `index` of `total`: which part of the lens this sample looks through. In slow shots two frames share one full lens (`phases`), and the renderer blends them. */
export interface Film { t: number; lens: [number, number]; sample: number; samples: number; index: number; total: number }
const Ctx = createContext<Film>({ t: 0, lens: [0, 0], sample: 0, samples: 1, index: 0, total: 1 });
export const useFilm = () => useContext(Ctx);
export const useT = () => useContext(Ctx).t;
export const FPS = 60;
/** Fraction of the frame the shutter is open. */
export const SHUTTER = 0.62;

export function FilmClock({ samples, phases = 1, children }: { samples: number; phases?: number; children: ReactNode }) {
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const frame = Math.floor(f / samples), k = f % samples;
  const t = (frame + (samples > 1 ? ((k + 0.5) / samples - 0.5) * SHUTTER : 0)) / (fps / samples);
  // Sunflower pattern on the lens disc, so every sample looks from a slightly different point.
  const index = k * phases + (frame % phases), total = samples * phases, r = samples > 1 ? Math.sqrt((index + 0.5) / total) : 0, a = index * 2.399963;
  return <Ctx.Provider value={{ t: Math.max(0, t), lens: [r * Math.cos(a), r * Math.sin(a)], sample: k, samples, index, total }}>{children}</Ctx.Provider>;
}
/** Runs its children at another moment (used by the Ctrl+Z rewind). */
export function At({ t, children }: { t: number; children: ReactNode }) { const f = useFilm(); return <Ctx.Provider value={{ ...f, t }}>{children}</Ctx.Provider>; }

const FACES: [string, string, FontFaceDescriptors][] = [
  ['Inter', 'InterText.woff2', { weight: '100 900' }], ['Inter Big', 'Inter.woff2', { weight: '100 900' }],
  ['Carlito', 'Carlito-Regular.ttf', { weight: '400' }], ['Carlito', 'Carlito-Bold.ttf', { weight: '700' }], ['Carlito', 'Carlito-Italic.ttf', { weight: '400', style: 'italic' }],
  ['Liberation Sans', 'LiberationSans-Regular.ttf', { weight: '400' }], ['Liberation Sans', 'LiberationSans-Bold.ttf', { weight: '700' }], ['Liberation Sans', 'LiberationSans-Italic.ttf', { weight: '400', style: 'italic' }],
  ['Liberation Sans Narrow', 'LiberationSansNarrow-Regular.ttf', { weight: '400' }], ['Liberation Sans Narrow', 'LiberationSansNarrow-Bold.ttf', { weight: '700' }]
];
let fonts: Promise<unknown> | null = null;
export function useFonts() {
  const [ready, setReady] = useState(false); const [handle] = useState(() => delayRender('fonts'));
  useEffect(() => { fonts ??= Promise.all(FACES.map(async ([family, file, d]) => { const f = new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, d); await f.load(); document.fonts.add(f); })); fonts.then(() => { setReady(true); continueRender(handle); }); }, [handle]);
  return ready;
}
