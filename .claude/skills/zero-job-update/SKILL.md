---
name: zero-job-update
description: Produce the daily Zero Job Update package of 5 faceless Reels/Shorts for Vadodara freshers (5-jobs roundup, 3 company deep-dives, 1 MNC/industry explainer), with Hinglish VO scripts, captions and covers. Use when asked for "today's package", "tomorrow's reels", a jobs reel, a company reel or an MNC reel.
---

# Zero Job Update: daily package

Output: the day folder `studio/<YYYY-MM-DD>/`. You write `_source/day.json` and `_source/research.md`;
`studio.py build` creates 00_CHECKLIST.md, 01_Research, 02_Scripts, 03_Visuals, 07_Captions.
The user records the voiceover in Hinglish and posts manually. Never post anything.

## 1. Research (web search)
- Find **5 entry-level / fresher openings located in Vadodara** posted in the last ~30 days.
  Prefer employers' own careers pages, then Unstop, Indeed, Naukri, LinkedIn, Glassdoor, Internshala.
- For each, capture: company, role, eligibility, salary (mark "approx" for estimates), 3 JD points,
  how to apply (official portal or the original listing), posted date, and source URL.
- **Contact = official apply route only.** Never copy personal phone numbers or HR names from data brokers.
- Skip closed drives, experienced-only roles, and anything asking candidates for money.
- Do not repeat a job already in an earlier `studio/*/_source/day.json` unless it was re-posted.
- Pick 3 companies for deep-dives (prefer MNCs or big employers from today's list), and one
  MNC/industry theme for video 5 (e.g. "Pharma MNCs of Vadodara", "Savli GIDC companies", "IT companies").
- Write `_source/research.md` with every source link and a ☐ verify box per job.

## 2. Write `day.json`
Copy the structure of the latest `studio/*/_source/day.json`. Scene types: hook, job, title, stats, list,
steps, skills, companies, skillmap, cta (see `engine/engine.js` → `T`).
- **Hook first** (≤ 6 words on screen, number + city + payoff). No intro, since the logo sting is added at the end.
- Markup: `*orange*`, `_periwinkle_`, `~red~`, `<b>bold</b>` inside chips. First chip of a job = salary.
- VO in Hinglish (Roman script), punchy, ≤ 22 words per job scene, ≤ 60 s total per video
  (`studio.py build` prints lengths). Numbers spelled the way they are spoken ("saadhe teen LPA").
- Every video ends with a cta scene and a single comment keyword ask.
- Captions: hook line, the facts, the anti-scam line, "Save / Share / Comment", 6–8 hashtags.

## 3. Build
```bash
python3 studio.py build <date> --no-render                                  # check durations
node engine/render.mjs studio/<date>/_source/<id>/spec.json --preview 3,12  # look at frames
python3 studio.py build <date>                                               # render all
python3 studio.py pack <date>                                                # zip
```
Look at a few preview frames before rendering everything, then delete the preview PNGs.

## 4. After the user records ("mix today's reels")
The user drops clips in `04_Voiceover/` (`<reel>-<scene>.m4a`, or one take `<reel>.m4a`) and optional music
in `05_Music/`. Run `python3 studio.py mix <date>`: it re-times scenes to the recording, re-renders,
mixes voice + ducked music at -14 LUFS into `06_Final/`. Report any reel skipped for missing clips.
If a job turns out to be closed, replace it in day.json and run `build --only v1-fresher-jobs`.
