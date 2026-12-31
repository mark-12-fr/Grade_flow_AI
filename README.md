# GradeFlow AI

Report cards (SF9) and permanent records (SF10) for Senior High School (Grades 11–12).
The teacher uploads the spreadsheet they already have. AI reads it, and the teacher previews the SF9 and SF10 for any learner (picked by LRN) and downloads or prints the PDFs.

Built with **Next.js (App Router) + React + TypeScript**. The AI import runs in Next.js API routes, so there is one app and one command to run.

## Run it

```bash
npm install
touch .env              # then add your AI key, see docs/ENV.md
npm run dev              # http://localhost:3000
```

Production: `npm run build && npm start`.

Free AI keys (one provider is enough; to serve more teachers at once, add keys for several providers or several comma-separated keys in `.env` and the app switches to the next when one is busy or out of quota, see `docs/ENV.md`): Gemini https://aistudio.google.com/apikey, Groq https://console.groq.com/keys, OpenRouter https://openrouter.ai/keys. Ollama (https://ollama.com) needs no key and runs on your own computer.

## Documentation

- [docs/CODE_MAP.md](docs/CODE_MAP.md): "where do I change X?" table
- [docs/STRUCTURE.md](docs/STRUCTURE.md): folder layout (frontend, backend, docs, secrets)
- [docs/AI_IMPORT.md](docs/AI_IMPORT.md): how the AI import works
- [docs/ENV.md](docs/ENV.md): every `.env` variable (AI keys, limits)
- [docs/SECURITY.md](docs/SECURITY.md): API keys, limits and what is git-ignored

## Promo reel

**The film in [`video/`](video/README.md) is the one to post.** The three reels below are older: they show an earlier version of the app, its default principal, and invented LRNs that look like real ones.

`public/reel/index.html` is a 34-second, 1920×1080 promo with six scenes: identity, promise, how to use, SF9 and SF10, no guessing, and the closing card. It uses only fictional learners.

`public/reel/vertical.html` is a 26-second, 1080×1920 cut for Facebook Reels and TikTok. It opens with a hook ("Still encoding SF9s by hand?"), cuts on every bar at 120 BPM with whip transitions, and uses big word-pop captions and punch zooms on the same real screens and PDFs. Its text stays clear of the bottom of the frame, where Reels and TikTok draw their own captions. Export it with `npm run reel:vertical`. It accepts the same flags as `npm run reel`.

`public/reel/ad.html` is a 45-second, 1080×1920 ad and quick tutorial in bright blue and white, with soft upbeat music.
- **The scenes:**
  - The hook is an illustrated teacher at a desk covered in papers, with a spinning clock: "Hirap mag-encode ng SF9 at SF10?"
  - Then the logo, "Your grades, ready in a few clicks."
  - Then four steps on the current app:
    1. Piliin ang learner: the list, and the sticky learner bar.
    2. Kumpletuhin ang kulang: the Fill in missing details panel opens, and the highlighted blank grades are typed in.
    3. I-preview at i-edit agad: the editable SF9 front and back, then the SF10 record.
    4. I-download: the Download PDF toast and the finished forms.
  - It ends with the same teacher, relaxed with a coffee: "Less paperwork. More teaching."
- **The teacher is an original SVG illustration.** The app scenes are filmed from the real app by `npm run reel:capture-ad` (`scripts/capture-ad.mjs`, output in `public/reel/shots-ad/`).
- **Export:** `npm run reel:ad -- --url your-site`. `--srt ad.srt` also writes subtitles for the voiceover lines.
- **Voiceover:** the English lines are in `VOICE` in `ad.html`. Record them, then mix them in with `npm run reel:ad -- --voice vo.wav` (one recording from 0 s) or `--voice vo/` (one file per line, sorted by name, each placed at its line's time). The music dips under the voice.

All three run on `public/reel/engine.js` (timeline, tracks, the window over the captures, the player) and `public/reel/reel.css`.

- **The app scenes are real.** Scenes 3 to 5 show screenshots of the running app, not mockups: the Upload page, the progress indicator frame by frame, the LRN search one key at a time, the SF9 page, the download toast, the SF10 page, and a blank grade flagged "2 to check". They also show the SF9 and SF10 PDFs the app downloads, page for page. The cursor and camera are animated on top of the captures.
- **After a UI change, film it again:** run `npm run build`, then `npm run reel:capture-ad` for the ad. `npm run reel:capture` films the 16:9 and 9:16 reels, which follow the UI as of 7 Nov 2026. On today's SF9 page it stops without touching the committed captures, because captures are written to a `.new` folder and swapped in only at the end. `scripts/capture-reel.mjs` starts the built app with no AI key, uploads `samples/template_class.xlsx` (fictional learners, read by the built-in template reader, so no data leaves the machine), and writes the captures, element positions and PDF pages to `public/reel/shots/`. It needs Playwright, ffmpeg and `pdftoppm` (poppler-utils). `python3 samples/make_template_class.py` rebuilds the sample.
- The captures show what the app shows, including the school name and seal set in `src/lib/store.ts` and `public/assets/`.

- **Watch it:** run `npm run dev` and open http://localhost:3000/reel/index.html, or just open the file in a browser. Keys: Space play/pause, ← → seek, R restart, M sound, F fullscreen.
- **Options:** `?url=your-app.vercel.app` puts your address in the closing pill. `?once` plays it once instead of looping.
- **Music:** `public/reel/soundtrack.js` synthesizes an original score (no samples, no third-party music, nothing to license) from the reel's own timeline. Every cut gets a hit, and the UI moments get small sounds: file drop, check pings, key clicks for the LRN search, the download click. The sound starts off because browsers block autoplay with sound, so press the speaker button or M. The track is built on first use, which takes about a second.
- **Export an MP4:** `npm run reel` writes `gradeflow-ai-reel.mp4` with the soundtrack (needs Playwright with Chromium and ffmpeg). Every frame is drawn at an exact time, so the video has no dropped frames. Other options:
  - `npm run reel -- out.mp4 --fps 60 --url your-app.vercel.app` changes the defaults.
  - `--music track.mp3` uses your own track instead. It loops if it is shorter than the reel and fades out at the end. Use only music you have the rights to.
  - `--no-music` makes a silent video.
  - `--wav soundtrack.wav` writes only the soundtrack.
  - `--still 12.5 frame.png` saves one frame.

## Tests

```bash
npm test          # server logic: mapping, SF10 validation, limits, AI client
npm run typecheck
```
