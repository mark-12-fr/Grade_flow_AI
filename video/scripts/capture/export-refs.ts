// Cell names and positions of the real forms, straight from the app's own geometry code (positions only, no sample text).
import { writeFileSync, readFileSync } from 'node:fs';
import { pageGeometry, cellText } from '@/lib/sheet/geometry';
import { SF10_PAGES, SF9_TEMPLATES, SF10_TEMPLATE, printArea } from '@/lib/sheet/template';
import { sf9Cells } from '@/lib/sheet/sf9Cells';
import { sf10Cells } from '@/lib/sheet/sf10Cells';
const state = JSON.parse(readFileSync(process.argv[2], 'utf8')); const PX = 4 / 3; const r2 = (n: number) => Math.round(n * PX * 100) / 100;
const t9 = SF9_TEMPLATES.HUMSS; const area = printArea(t9);
const g9 = (s: any) => { const { template, bindings } = sf9Cells(s, state); return pageGeometry(template, bindings, 0, area.rows, area.cols); };
const m = state.students.find((s: any) => s.name.startsWith('Santos'));
const one = g9(m); const page = (g: any) => ({ w: r2(g.width), h: r2(g.height), cells: g.cells.map((p: any) => [p.ref, r2(p.x), r2(p.y), r2(p.w), r2(p.h)]) });
const b10 = sf10Cells(m, state); const cols10 = printArea(SF10_TEMPLATE).cols;
const texts = Object.fromEntries(state.students.map((s: any) => { const { template, bindings } = sf9Cells(s, state); const g = pageGeometry(template, bindings, 0, area.rows, area.cols); return [s.name, Object.fromEntries(g.cells.map((p: any) => [p.ref, cellText(p.cell, bindings)]).filter((x: any) => x[1] !== ''))]; }));
writeFileSync(process.argv[3], JSON.stringify({ sf9: page(one), sf10: SF10_PAGES.map(([a, b]) => page(pageGeometry(b10.template, b10.bindings, a, b, cols10))), texts }));
const gradeRefs = one.cells.map((p) => p.ref).filter((r) => /^(AA|AC|AD)\d+$/.test(r) && /^\d+$/.test(texts[m.name][r] ?? '')); console.log('sf9', page(one).w, 'x', page(one).h, one.cells.length, 'cells; grade cells', gradeRefs.length, gradeRefs.join(' '));
console.log('AA9 =', texts[m.name].AA9, '| SF10 AT118 =', cellText(b10.template.cells.find((c) => c.r === 117 && c.c === 45)!, b10.bindings), '| awards J198 =', b10.bindings.get('J198')?.text, '| average', b10.bindings.get('BK197')?.text);
