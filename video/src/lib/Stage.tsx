/** A camera over a CSS 3D world. Text stays vector-sharp at any distance because the browser draws it again for every frame. */
import { createContext, useContext, type CSSProperties, type ReactNode } from 'react';
import { useFilm } from './film';

/**
 * The browser draws a tilted layer at its own layout size and then stretches it. So things are laid out as large as they will appear
 * (CSS zoom) and scaled back down in the world: letters stay sharp in the closest close-up.
 */
const Zoom = createContext(1);
const STEPS = [0.5, 1, 1.5, 2, 3, 4, 6, 8, 12, 16];
export const resFor = (zoom: number) => STEPS.find((s) => s >= zoom * 1.15) ?? 16;

export interface Cam {
  /** The point looked at, in world pixels. */ x: number; y: number; z?: number;
  /** Screen pixels per world pixel at that point. */ zoom: number;
  pitch?: number; yaw?: number; roll?: number;
  /** Distance of the eye in screen pixels: smaller is wider. */ eye?: number;
  /** Where the point sits on screen. */ cx?: number; cy?: number;
  /** Lens opening in screen pixels (only visible with several samples per frame). */ lens?: number;
  /** Depth in focus, in screen pixels in front of the point. */ focus?: number;
}
export function Stage({ cam, children, style }: { cam: Cam; children: ReactNode; style?: CSSProperties }) {
  const { lens } = useFilm(); const { x, y, z = 0, zoom, pitch = 0, yaw = 0, roll = 0, eye = 2600, cx = 960, cy = 540, focus = 0 } = cam;
  const jx = (lens[0] * (cam.lens ?? 0)) / eye, jy = (lens[1] * (cam.lens ?? 0)) / eye;
  const optics = jx || jy ? `matrix3d(1,0,0,0,0,1,0,0,${-jx},${-jy},1,0,${jx * focus},${jy * focus},0,1) ` : '';
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', perspective: eye, perspectiveOrigin: `${cx}px ${cy}px`, ...style }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformStyle: 'preserve-3d', transform: `translate3d(${cx}px,${cy}px,0) ${optics}rotateZ(${roll}deg) rotateX(${pitch}deg) rotateY(${yaw}deg) scale3d(${zoom},${zoom},${zoom}) translate3d(${-x}px,${-y}px,${-z}px)` }}><Zoom.Provider value={zoom}>{children}</Zoom.Provider></div>
    </div>
  );
}
/** Something placed in the world. `near` is how much larger than the point looked at it appears (for things close to the eye). */
export function Prop({ x = 0, y = 0, z = 0, w, h, turn = '', origin = '0 0', near = 1, children, style }: { x?: number; y?: number; z?: number; w?: number; h?: number; turn?: string; origin?: string; near?: number; children?: ReactNode; style?: CSSProperties }) {
  const res = resFor(useContext(Zoom) * near); const [ox, oy] = origin.split(' ').map((v, i) => (v.endsWith('%') ? (parseFloat(v) / 100) * ((i ? h : w) ?? 0) : parseFloat(v)));
  return <div style={{ position: 'absolute', left: 0, top: 0, width: (w ?? 0) * res, height: (h ?? 0) * res, transformOrigin: '0 0', transform: `translate3d(${x + ox}px,${y + oy}px,${z}px) ${turn} translate3d(${-ox}px,${-oy}px,0) scale(${1 / res})`, textRendering: 'geometricPrecision', ...style }}><div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, zoom: res }}>{children}</div></div>;
}
