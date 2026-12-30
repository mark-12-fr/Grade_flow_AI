/** 91. An amber cell with a number in it: the narrator of the film (and, at the end, the bar of the G). */
import type { CSSProperties } from 'react';
import { clamp, lerp, mix } from './math';

export const AMBER = '#f5a524', NAVY = '#14213d', INK = '#0f172a', RED = '#dc2626', BLUE = '#2563eb', GREEN = '#1a7f4b';
interface Props { text?: string; w: number; h: number; /** 0 = plain cell, 1 = fully alive amber. */ life?: number; /** 0 = amber, 1 = red. */ hurt?: number; color?: string; x?: number; y?: number; turn?: number; sx?: number; sy?: number; z?: number; lift?: number; radius?: number; textOpacity?: number; font?: string; style?: CSSProperties }
export function Tile({ text = '91', w, h, life = 1, hurt = 0, color, x = 0, y = 0, turn = 0, sx = 1, sy = 1, z = 0, lift = 0, radius, textOpacity = 1, font = '"Inter Big",Inter,sans-serif', style }: Props) {
  const base = color ?? (hurt > 0 ? mix('#f5a524', '#dc2626', hurt) : AMBER);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: w, height: h, transformOrigin: '50% 100%', transform: `translate3d(${x}px,${y - lift}px,${z}px) rotate(${turn}deg) scale(${sx},${sy})`, ...style }}>
      <div style={{ position: 'absolute', inset: 0, borderRadius: radius ?? h * 0.16, background: base, opacity: clamp(life), boxShadow: `inset 0 ${h * 0.035}px 0 rgba(255,255,255,.38), inset 0 -${h * 0.05}px 0 rgba(120,60,0,.16), 0 ${h * lerp(0.05, 0.28, clamp(lift / h))}px ${h * lerp(0.16, 0.7, clamp(lift / h))}px rgba(8,14,30,${0.28 * clamp(life)})` }} />
      <div style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', font: `750 ${h * 0.74}px/1 ${font}`, fontVariationSettings: '"opsz" 32', letterSpacing: '-0.035em', color: hurt > 0.5 ? '#fff' : NAVY, opacity: textOpacity, fontVariantNumeric: 'tabular-nums', paddingBottom: h * 0.01 }}>{text}</div>
    </div>
  );
}
