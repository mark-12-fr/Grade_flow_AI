/** One screen of the real app, mounted as live HTML in its own shadow root so the app's CSS and the film's never mix. */
import { useLayoutEffect, useRef, type CSSProperties } from 'react';
import { CSS, MOBILE_CSS, SCREENS, type ScreenName } from '../captured';

/** The app's own entrance animations are stopped: the film moves things itself, frame by frame. */
const FREEZE = `*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important;scroll-behavior:auto!important}
.scroller{width:100%;height:100%;overflow:hidden}.sf10-list,.xl-scroll,.rank-scroll{overflow:hidden!important}.xl-scroll{scrollbar-gutter:auto!important}.reading-dots::after{content:"..."!important}`;
export type Root = ShadowRoot;
export const $ = <T extends HTMLElement = HTMLElement>(r: ParentNode, s: string) => r.querySelector<T>(s);
export const $$ = <T extends HTMLElement = HTMLElement>(r: ParentNode, s: string) => [...r.querySelectorAll<T>(s)];

interface Props { name: ScreenName; mobile?: boolean; dark?: boolean; scroll?: number; w?: number; h?: number; /** Changes made on this frame. Must set everything it touches, every time. */ patch?: (root: Root) => void; /** One-time preparation. */ prepare?: (root: Root) => void; style?: CSSProperties }
export function AppScreen({ name, mobile = false, dark = false, scroll = 0, w = mobile ? 390 : 1440, h = mobile ? 844 : 810, patch, prepare, style }: Props) {
  const host = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = host.current!; const root = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>${mobile ? MOBILE_CSS : CSS}</style><style>${FREEZE}</style><div class="scroller"><div class="gf-root" data-theme="light"><div class="gf-body">${SCREENS[name]}</div></div></div>`;
    prepare?.(root);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, mobile]);
  useLayoutEffect(() => {
    const root = host.current!.shadowRoot!; $(root, '.gf-root')!.dataset.theme = dark ? 'dark' : 'light';
    patch?.(root); $(root, '.scroller')!.scrollTop = scroll;
  });
  return <div ref={host} style={{ width: w, height: h, transform: 'translateZ(0)', overflow: 'hidden', background: dark ? '#0b1220' : '#f8fafc', ...style }} />;
}
