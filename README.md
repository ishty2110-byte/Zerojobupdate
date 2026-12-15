# Zero Job Update Studio

5 faceless reels a day for Instagram Reels + YouTube Shorts, in the Zero Job Update brand: job roundups,
easy-job series (Part 1 / Part 2), "Company Decoded", MNC explainers and job maps.
Every reel comes with motion graphics, word-by-word captions, background music and sound effects.
**You only record the voiceover.** No dates appear in the videos, so every reel stays evergreen.

## One folder per day: `studio/YYYY-MM-DD/`
```
00_CHECKLIST.md      ← today's to-do list (verify → record → mix → post)
01_Research/         ← sources + a ☐ verify box for every job
02_Scripts/          ← Hinglish VO script per reel, one row per scene
03_Visuals/          ← motion graphics with music + SFX (no voice), covers, stems/ for CapCut
04_Voiceover/        ← YOU DROP YOUR RECORDINGS HERE
05_Music/            ← optional: your own music (replaces the built-in track)
06_Final/            ← finished reels: visuals + captions + your voice + music + SFX, ready to post
07_Captions/         ← Instagram caption + YouTube title/description
_source/             ← day.json (all the content) + render files
```

## Daily routine (about 20 min)
1. **Verify:** open `01_Research/research.md` and tick the jobs that are still open.
2. **Record:** follow `02_Scripts/<reel>_VO.md`. Record **one short clip per row** and name them
   `1-1.m4a, 1-2.m4a …` (reel-scene). Any phone voice recorder works. Put them in `04_Voiceover/`.
   *(One full take per reel, named `1.m4a`, also works; the scenes stretch evenly to fit it.)*
3. **Music:** already built in (royalty-free, made for each reel). To use your own, put `music.mp3` in
   `05_Music/` (or `3-music.mp3` for reel 3 only). Music automatically ducks under your voice.
   Tip: on Instagram you can also add a trending audio at low volume in the app.
4. **Auto-edit:** `python3 studio.py mix 2026-12-15`. Each scene is re-timed to your actual voice, the
   captions are synced to where you actually speak, the voice is cleaned up (rumble cut, compression),
   music is ducked under it, sound effects stay in, and loudness is set to −14 LUFS.
   Output goes to `06_Final/`.
5. **Post:** use the `06_Final/` video, `07_Captions/` text and `03_Visuals/*_cover.jpg`. Tick it in the checklist.

## Making the next day
Open this folder in Claude Code and say **"make tomorrow's Zero Job Update package"**. Claude researches new
jobs, writes `_source/day.json` and builds the whole day folder.

```bash
python3 studio.py build 2026-12-16 [--no-render] [--only v2-xylem]   # visuals, scripts, captions, checklist
python3 studio.py mix   2026-12-16                                   # your VO + music → 06_Final
python3 studio.py pack  2026-12-16                                   # zip of the day
```
Requires Node + Playwright (Chromium), Python 3 + numpy + scipy, ffmpeg.

## Brand
`brand/brand-guide.png`: the palette from your logo (navy, royal blue, periwinkle, orange dot) plus Pantone 2026
"Cloud Dancer". `brand/logo.svg` is a vector recreation of your logo. Your logo animation (`intro_eruption.mp4`)
closes every reel, because the first 2 seconds are kept for the hook.

Rendered videos and recordings are not stored in git; keep the day's zip or the files on your device.
