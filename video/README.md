# The Life of a 91

A two-minute film for GradeFlow AI (1920×1080, 60 fps, 1 min 55.5 s), made with [Remotion](https://www.remotion.dev).
The storyteller is a single grade: a 91 that belongs to Maria Clara Santos. We follow it from the class record, through a long night of typing by hand, to the report card in her mother's hands.

Nobody in it is real, and it should show at a glance:

- The 16 learners come from the novels, epics and folk tales Filipinos read at school: Maria Clara Santos and Crisostomo Ibarra (*Noli me tangere*), Placido Penitente (*El filibusterismo*), Florante and Laura, Labaw Donggon (*Hinilawod*, the epic of Panay), Maria Makiling, and of course Juan Dela Cruz.
- The 412 learners of the whole school are named after nature: Agila, Bituin, Ulap.
- Every LRN starts with zeros. The school, its ID, the teachers, the birthdays and the grades are invented too.
- The film says so on screen, at the start and next to the web address.

The screens, the SF9 and the SF10 are the app's own.

| Time | What happens |
|---|---|
| 0:00 | A 91 is typed into a cell and says hello |
| 0:04 | Its row, its neighbors: 863 grades in one class record. One seat is empty |
| 0:15 | Every grade is copied by hand, late into the night, until a 91 becomes a 19 |
| 0:30 | Ctrl + Z. The film runs backwards, and her teacher tries GradeFlow AI |
| 0:36 | One file, one drop. The app reads the short headers and knows what they mean |
| 0:46 | All 863 grades fly to 16 report cards at once |
| 0:58 | Observed values, drafted for the teacher to check |
| 1:04 | Each grade plays a note. The missing one leaves a hole in the bar, and the app asks for it |
| 1:14 | SF10, ranking, ZIP, backup, and lights out before midnight |
| 1:28 | Card day: printed, folded, opened by her mother |
| 1:43 | The highlighter on the 91 becomes the bar in the G of the logo |
| 1:51 | One more grade says hello |

## How it is built

- **`src/timeline.ts`** holds every moment and every line. 120 beats a minute: one bar is two seconds, and the big moments land on beats.
- **`src/captured/`** is the real app, saved as live HTML and CSS, so it stays sharp at any zoom. `lib/AppScreen.tsx` and `lib/Paper.tsx` bring it on stage, and any cell of the forms can be reached by its Excel name (`AA9`).
- **`src/scenes/`** has one file per part of the story. `Flight.tsx` (863 grades) and `CardDay.tsx` (paper, mat and sunlight) are three.js.
- Everything is a pure function of time. The renderer takes several exposures of each frame, spread over the shutter time and the lens, and averages them. That is where the motion blur and the depth of field come from.
- **`audio/`** makes the whole soundtrack in Python: an orchestra (FluidSynth), drums, paper, keys and crickets. The digits are notes: 8, 9 and 1 are steps of the D major scale.

## Make it

You need Node 22, FFmpeg, Python 3 with `numpy scipy soundfile pyloudnorm mido`, and FluidSynth with the FluidR3 sound font.

```bash
npm ci
```

```bash
npm run sound
```

```bash
npm run film
```

`npm run film` renders 221 small pieces, four at a time, and skips the ones that are done, so it can be stopped and started again. It takes a little over an hour on four cores. Then put the pieces and the sound together:

```bash
npm run join
```

The result is `out/gradeflow-film.mp4`. To look at single moments while you change something:

```bash
npm run peek -- out/look.jpg 8 26.5 101.8 --samples 8
```

After a change, delete the pieces it touches in `out/film/` and the old `out/bundle/`, and run `npm run film` again.

### Add a voice

The film also works without one, because every line is typed into the formula bar. To have it read aloud, use an ElevenLabs key:

```bash
ELEVENLABS_API_KEY=your-key npm run voice
```

```bash
npm run sound:mix-voice && npm run join
```

The music steps back under the voice. The script picks a fitting voice from the ones in your account. `npm run voice -- --list` shows them, and `--narrator "Name"` picks one yourself.

Free accounts cannot use Voice Library voices through the API, and the old default voices end on 31 December 2026, so a new account may have none. In that case, let the script make two voices for this film. It saves them in your account and puts every take in `out/voice/`, so you can listen and choose another one with `--take 2`:

```bash
ELEVENLABS_API_KEY=your-key npm run voice -- --design
```

### Film the app again

`scripts/capture/` runs the app on your own computer with a stand-in for the sign-in service, so nothing leaves the machine:

1. In a copy of the app, set `NEXT_PUBLIC_SUPABASE_URL=http://localhost:54321` and any text as the publishable key, then build it and start it on port 3210.
2. `node scripts/capture/mock-supabase.mjs`
3. `snap.cjs`, `snap-school.cjs`, `snap-sf10.cjs`, `snap-mobile.cjs`, then `flat-css.cjs`.
4. In the app's folder: `npx tsx export-refs.ts <state-complete.json> <refs.json>` for the names and places of the cells. Then `annotate.cjs`, `measure.cjs`, `cards.cjs` and `print.py`.

The class record comes from `data/make_class_record.py`. Never film with a real class: everything on these pages can be read in the video.
After the app has run, `refs.json` becomes `src/captured/forms.json`, the rows of `data/class_record.xlsx` become `src/captured/class_record.json`, and `out/capture/sf9-maria.pdf` goes to `data/`, where `print.py` reads it.
