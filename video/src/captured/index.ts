/** Screens filmed from the running app: its own HTML and CSS, with fictional learners. See scripts/capture. */
import css from './app.css';
import mobileCss from './app-mobile.css';
import uploadEmpty from './upload-empty.html';
import uploadReading from './upload-reading.html';
import uploadReady from './upload-ready.html';
import verification from './verification.html';
import sf9Maria from './sf9-maria.html';
import sf9MariaFull from './sf9-maria-full.html';
import sf9Helper from './sf9-helper.html';
import sf9Deciding from './sf9-deciding.html';
import sf9Missing from './sf9-missing.html';
import sf9Fixed from './sf9-missing-fixed.html';
import sf10Maria from './sf10-maria.html';
import ranking from './ranking.html';
import schoolSelected from './school-selected.html';
import schoolZipped from './school-zipped.html';
import settings from './settings.html';
import mobileBackup from './mobile-backup.html';
import mobileSf9 from './mobile-sf9.html';
import forms from './forms.json';
import record from './class_record.json';
import boxes from './boxes.json';

export const CSS = css, MOBILE_CSS = mobileCss;
export const SCREENS = {
  'upload-empty': uploadEmpty, 'upload-reading': uploadReading, 'upload-ready': uploadReady, verification, 'sf9-maria': sf9Maria, 'sf9-maria-full': sf9MariaFull, 'sf9-helper': sf9Helper, 'sf9-deciding': sf9Deciding,
  'sf9-missing': sf9Missing, 'sf9-fixed': sf9Fixed, 'sf10-maria': sf10Maria, ranking, 'school-selected': schoolSelected, 'school-zipped': schoolZipped, settings, 'mobile-backup': mobileBackup, 'mobile-sf9': mobileSf9
};
export type ScreenName = keyof typeof SCREENS;
type CellBox = [string, number, number, number, number];
export interface FormPage { w: number; h: number; cells: CellBox[] }
export const SF9 = forms.sf9 as unknown as FormPage, SF10 = forms.sf10 as unknown as FormPage[];
export const TEXTS = forms.texts as unknown as Record<string, Record<string, string>>;
const box = (p: FormPage) => { const m = new Map(p.cells.map(([r, x, y, w, h]) => [r, { x, y, w, h }])); return (ref: string) => m.get(ref)!; };
export const at9 = box(SF9), at10 = SF10.map(box);
export const RECORD = record.rows as (string | number | null)[][];
/** The 54 grade cells of an SF9 in reading order. */
export const GRADE_ROWS = [9, 10, 11, 12, 13, 16, 17, 18, 19, 31, 36, 37, 39, 40, 42, 44, 45, 46];
export const GRADE_CELLS = GRADE_ROWS.flatMap((r) => [`AA${r}`, `AC${r}`, `AD${r}`]);
/** Where a piece of the interface sits on its captured screen: [x, y, width, height] in window pixels, measured from the top of the page. */
export const ui = (screen: keyof typeof boxes, selector: string) => { const b = (boxes[screen] as unknown as Record<string, number[]>)[selector]; return { x: b[0], y: b[1], w: b[2], h: b[3], cx: b[0] + b[2] / 2, cy: b[1] + b[3] / 2 }; };
