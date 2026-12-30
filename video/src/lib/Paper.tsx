/** The real SF9 / SF10 page on its own, taken cell by cell from the app. Any cell can be reached by its Excel name (AA9). */
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { SCREENS, SF10, SF9, type ScreenName } from '../captured';

const RULES = `.xp{position:relative;background:#fff;color:#000;overflow:hidden}.xp>*{position:absolute}.xp .xl-line{background:#000}.xp .xl-box{overflow:hidden;color:#000}.xp .xl-text{display:flex;overflow:visible;line-height:1.12;box-sizing:border-box}.xp .xl-missing{background:rgba(255,214,90,.38)}.xp .xl-image{max-width:none}`;
const cache = new Map<string, string>();
function paperHtml(screen: ScreenName, page: number) {
  const key = `${screen}|${page}`;
  if (!cache.has(key)) {
    const doc = new DOMParser().parseFromString(SCREENS[screen], 'text/html'); const el = doc.querySelectorAll<HTMLElement>('.xl-paper')[page];
    el.querySelectorAll('.xl-selected,.xl-input').forEach((x) => x.remove()); cache.set(key, el.innerHTML);
  }
  return cache.get(key)!;
}
export type Cells = { text: (ref: string) => HTMLElement | null; cell: (ref: string) => HTMLElement | null; root: HTMLElement };
interface Props { screen?: ScreenName; page?: number; patch?: (c: Cells) => void; style?: CSSProperties }
export function Paper({ screen = 'sf9-maria-full', page = 0, patch, style }: Props) {
  const ref = useRef<HTMLDivElement>(null); const size = screen === 'sf10-maria' ? SF10[page] : SF9; const maps = useRef<Cells | null>(null);
  useLayoutEffect(() => {
    const root = ref.current!; root.innerHTML = paperHtml(screen, page); const t = new Map<string, HTMLElement>(), c = new Map<string, HTMLElement>();
    root.querySelectorAll<HTMLElement>('[data-ref]').forEach((e) => t.set(e.dataset.ref!, e)); root.querySelectorAll<HTMLElement>('[data-cell]').forEach((e) => c.set(e.dataset.cell!, e));
    maps.current = { root, text: (r) => t.get(r) ?? null, cell: (r) => c.get(r) ?? null };
  }, [screen, page]);
  useLayoutEffect(() => { if (maps.current) patch?.(maps.current); });
  return <><style>{RULES}</style><div ref={ref} className="xp" style={{ width: size.w, height: size.h, ...style }} /></>;
}
