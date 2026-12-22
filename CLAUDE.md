# Zero Job Update: content studio

Daily faceless Reels/Shorts for the "Zero Job Update" page (Vadodara fresher & MNC jobs).
Use the `zero-job-update` skill for anything content-related.

- `brand/`: logo.svg (vector recreation of the official logo), intro_eruption.mp4 (official logo animation, used as the outro sting), brand-guide.html/png
- `engine/`: motion graphics: stage.html (styles), engine.js (scene templates, captions, animation, SFX cues), render.mjs (Playwright → MP4), audio.py (generated music + sound effects)
- `studio.py`: `build` (day.json → visuals, scripts, captions, checklist), `mix` (user's VO + music → finished reels), `pack` (zip)
- `studio/<date>/`: one editing folder per day (00_CHECKLIST, 01_Research … 07_Captions, _source/day.json)

Requires Node + Playwright (Chromium), Python 3, ffmpeg.
Facts must come from sources listed in the day's research.md; mark salary estimates as "approx". No dates in videos or captions.

## Kagaz Qalam Dawaat (writing-school app)
- `kathakaar/`: offline bilingual (English/Hindi) self-paced writing school, live at kagaz-qalam-dawaat.netlify.app (the old kathakaar-writers-school address forwards there).
  Use the `kagaz-qalam-dawaat` skill for anything about it (structure, rules, tests, deploy). Show a preview and ask before every deploy.
