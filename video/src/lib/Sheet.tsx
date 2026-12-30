/** The teacher's own class record: a wide, slightly messy spreadsheet. 81 columns, 16 learners, 863 grades and one empty seat. */
import { memo, type CSSProperties } from 'react';
import { RECORD } from '../captured';
import { mix } from './math';

export const HEAD_W = 46, HEAD_H = 26, ROW_H = 28;
const WIDTHS = [40, 200, 124, 44, 100]; export const COL_W = 62; export const COLS = 81, ROWS = 23;
export const colX = (c: number) => { let x = HEAD_W; for (let i = 0; i < c; i++) x += WIDTHS[i] ?? COL_W; return x; };
export const colW = (c: number) => WIDTHS[c] ?? COL_W;
export const rowY = (r: number) => HEAD_H + r * ROW_H;
export const SHEET_W = colX(COLS), SHEET_H = rowY(ROWS), GRADES_W = colX(59);
export const letters = (c: number) => { let n = c + 1, s = ''; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = (n - 1 - m) / 26; } return s; };
const colOf = (s: string) => [...s].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
/** 'F21' -> its box on the sheet. */
export const cellBox = (ref: string) => { const m = /^([A-Z]+)(\d+)$/.exec(ref)!; const c = colOf(m[1]), r = Number(m[2]) - 1; return { x: colX(c), y: rowY(r), w: colW(c), h: ROW_H, cx: colX(c) + colW(c) / 2, cy: rowY(r) + ROW_H / 2 }; };
export const HOME = cellBox('F21'), SEAT = cellBox('M19'), NAME = cellBox('B21');

const isGrade = (r: number, c: number) => r >= 7 && c >= 5 && c < 59;
const Texts = memo(function Texts({ skip }: { skip: string }) {
  const out = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const v = RECORD[r][c]; if (v === null || v === '') continue; const ref = letters(c) + (r + 1); if (ref === skip) continue;
    const head = r < 7, num = typeof v === 'number';
    out.push(<div key={ref} style={{ position: 'absolute', left: colX(c), top: rowY(r), width: head && r < 5 ? 900 : head && r === 5 ? colW(c) * (c > 4 ? 3 : 1) : colW(c), height: ROW_H, padding: '0 5px', boxSizing: 'border-box', lineHeight: `${ROW_H}px`, whiteSpace: 'pre', overflow: head && r === 5 ? 'visible' : 'hidden', textAlign: num ? 'right' : 'left', fontWeight: r === 0 || r === 1 || r === 5 || r === 6 ? 700 : 400, color: isGrade(r, c) ? 'var(--num)' : 'var(--ink)', fontSize: r === 0 ? 17 : r === 6 && c > 4 ? 12.6 : 15.5 }}>{String(v)}</div>);
  }
  return <>{out}</>;
});
const Heads = memo(function Heads() {
  return <>
    {Array.from({ length: COLS }, (_, c) => <div key={c} style={{ position: 'absolute', left: colX(c), top: 0, width: colW(c), height: HEAD_H, lineHeight: `${HEAD_H}px`, textAlign: 'center', fontSize: 13, color: 'var(--head)' }}>{letters(c)}</div>)}
    {Array.from({ length: ROWS }, (_, r) => <div key={r} style={{ position: 'absolute', left: 0, top: rowY(r), width: HEAD_W, height: ROW_H, lineHeight: `${ROW_H}px`, textAlign: 'center', fontSize: 13, color: 'var(--head)' }}>{r + 1}</div>)}
  </>;
});
const V = Array.from({ length: COLS + 1 }, (_, c) => `M${colX(c)} 0V${SHEET_H}`).join(''), H = Array.from({ length: ROWS + 1 }, (_, r) => `M0 ${rowY(r)}H${SHEET_W}`).join('');

interface Props { /** 0 = night, 1 = daylight. */ day: number; /** Line thickness in sheet pixels (so lines stay thin on screen at any zoom). */ hair: number; /** Shows only what is within this distance of a point. */ reveal?: { x: number; y: number; r: number; soft: number }; skip?: string; ink?: number; style?: CSSProperties }
export function Sheet({ day, hair, reveal, skip = 'F21', ink = 1, style }: Props) {
  const mask = reveal && reveal.r < 9000 ? `radial-gradient(circle at ${reveal.x}px ${reveal.y}px, #000 ${reveal.r}px, transparent ${reveal.r + reveal.soft}px)` : undefined;
  const vars = { '--ink': mix('#c7d3e6', '#1f2937', day), '--num': mix('#e3ebf8', '#0f172a', day), '--head': mix('#6f83a5', '#6b7280', day) } as CSSProperties;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: SHEET_W, height: SHEET_H, fontFamily: 'Carlito,Calibri,sans-serif', WebkitMaskImage: mask, maskImage: mask, ...vars, ...style }}>
      <div style={{ position: 'absolute', inset: 0, background: mix('#0b1220', '#ffffff', day) }}>
        <div style={{ position: 'absolute', inset: `0 0 auto 0`, height: HEAD_H, background: mix('#111c2e', '#eef1f5', day) }} />
        <div style={{ position: 'absolute', inset: `0 auto 0 0`, width: HEAD_W, background: mix('#111c2e', '#eef1f5', day) }} />
        <div style={{ position: 'absolute', left: HEAD_W, right: 0, top: rowY(5), height: ROW_H * 2, background: mix('#13213a', '#e6eefc', day) }} />
      </div>
      <svg width={SHEET_W} height={SHEET_H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}><path d={V + H} fill="none" stroke={mix('#22324f', '#cfd6e0', day)} strokeWidth={hair} /></svg>
      <div style={{ position: 'absolute', inset: 0, opacity: ink }}><Heads /><Texts skip={skip} /></div>
    </div>
  );
}
