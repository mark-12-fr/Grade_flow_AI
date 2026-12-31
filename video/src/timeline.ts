/** When everything happens, in seconds. 120 beats a minute, so one bar is two seconds and every big moment lands on a beat. */
export const BEAT = 0.5, BAR = 2;
export const T = {
  // 1. Hello
  key9: 0.9, key1: 1.2, born: 2.0,
  // 2. The class record
  pull1: 3.9, pull2: 7.6, seat: 12.0,
  // 3. By hand
  tip: 15.0, hand: 17.5, rush: 20.0, close: 24.3, swap: 24.95, open: 25.5, wrong: 26.0,
  // 4. Undo, and another way
  ctrl: 30.0, z: 30.25, rewind: 30.5, fold: 32.1, splash: 32.5, amber: 34.0, page: 35.0, drop: 36.0,
  // 5. It reads the file
  read: 36.3, words: 38.0, wordsEnd: 43.0, hundred: 44.0,
  // 6. The flight
  burst: 46.0, land: 54.0,
  // 7 and 8. The real SF9, observed values, the missing beat
  app: 57.0, decide: 58.0, fill: 60.0, pager: 62.5, groove: 64.0, ask: 68.5, type8: 71.0, type9: 71.25, enter: 72.0,
  // 9. The permanent record
  sf10: 74.0,
  // 10. Ranked, zipped, backed up, asleep
  ranked: 78.0, zipped: 80.0, backed: 82.0, night: 84.0, dark: 87.0,
  // 11. Card day
  morning: 88.0, foldPaper: 90.4, unfold: 92.0, look: 94.0, mark: 101.4,
  // 12 and 13. The name, and one more grade
  morph: 103.0, logo: 104.0, tag: 107.25, url: 107.9, cut: 111.0, last8a: 111.6, last8b: 111.9, lastBorn: 112.5, end: 115.5
} as const;

export interface Line { at: number; dur: number; text: string; say?: string; cell: string; who?: 'other' }
/** The narrator's lines. `text` is typed into the formula bar, `say` is how the voice reads it, `cell` is where 91 is. */
export const SCRIPT: Line[] = [
  { at: 2.35, dur: 1.5, text: 'Hi. I’m a 91.', say: 'Hi. I’m a ninety-one.', cell: 'F21' },
  { at: 4.2, dur: 3.3, text: 'I belong to Maria Clara Santos. She worked hard for me.', cell: 'B21' },
  { at: 7.9, dur: 4.2, text: 'These are my neighbors. 863 grades, one class record.', say: 'These are my neighbors. Eight hundred sixty-three grades, one class record.', cell: 'A1:CC23' },
  { at: 12.5, dur: 2.3, text: 'One seat is empty. Hold that thought.', cell: 'M19' },
  { at: 15.4, dur: 4.2, text: 'Every year, we all move. From this sheet, to this form. By hand.', cell: 'F21' },
  { at: 20.0, dur: 4.5, text: 'Late at night. One by one. Until one tired keystroke turns a 91…', say: 'Late at night. One by one. Until one tired keystroke turns a ninety-one…', cell: 'AA9' },
  { at: 25.7, dur: 1.1, text: '…into a 19.', say: '…into a nineteen.', cell: 'AA9' },
  { at: 27.6, dur: 2.2, text: 'Maria Clara did not earn a 19.', say: 'Maria Clara did not earn a nineteen.', cell: 'AA9' },
  { at: 32.2, dur: 2.2, text: 'So her teacher tried GradeFlow AI.', cell: 'A1' },
  { at: 34.9, dur: 1.6, text: 'One file. One drop.', cell: 'A1' },
  { at: 37.0, dur: 4.0, text: 'It read our messy little headers, and knew what every one of them meant.', cell: 'F6' },
  { at: 43.3, dur: 2.5, text: 'Then we moved. All of us. At once.', cell: 'F21' },
  { at: 54.4, dur: 2.5, text: 'I landed right here. Still a 91.', say: 'I landed right here. Still a ninety-one.', cell: 'AA9' },
  { at: 58.2, dur: 3.5, text: 'Observed values. Drafted in seconds, for her teacher to check.', cell: 'M51:P69' },
  { at: 66.1, dur: 2.2, text: 'Hear that gap? One of us is missing.', cell: 'AC11' },
  { at: 68.6, dur: 1.9, text: 'It didn’t guess. It asked.', cell: 'AC11' },
  { at: 72.4, dur: 1.1, text: 'Hello, 89.', say: 'Hello, eighty-nine.', cell: 'AC11' },
  { at: 74.3, dur: 1.8, text: 'I even got a permanent record.', cell: 'AT118' },
  { at: 76.6, dur: 0.9, text: 'The good kind.', cell: 'J198' },
  { at: 78.1, dur: 0.9, text: 'Ranked.', cell: 'Nº 3' },
  { at: 80.1, dur: 0.9, text: 'Zipped.', cell: 'ZIP' },
  { at: 82.1, dur: 1.1, text: 'Backed up.', cell: '✓' },
  { at: 84.2, dur: 2.6, text: 'And her teacher? Asleep before midnight.', cell: 'Zzz' },
  { at: 88.5, dur: 4.2, text: 'On card day I was printed, folded, and placed in her mother’s hands.', cell: 'AA9' },
  { at: 94.5, dur: 2.6, text: 'She looked at me for a long, long time.', cell: 'AA9' },
  { at: 98.5, dur: 4.1, text: 'I’m only a number. But I got here exactly the way she earned me.', cell: 'AA9' },
  { at: 104.4, dur: 3.2, text: 'GradeFlow AI. Every grade, right where it belongs.', cell: 'AI' },
  { at: 112.8, dur: 1.5, text: 'Hi. I’m an 88.', say: 'Hi. I’m an eighty-eight.', cell: 'I21', who: 'other' }
];
