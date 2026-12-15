---
name: zero-job-update
description: Produce the daily Zero Job Update package of 5 faceless Reels/Shorts for Vadodara freshers (job roundups, easy-job series, company deep-dives, MNC/industry explainers, job maps) with motion graphics, synced captions, music and sound effects. The user only records the Hinglish voiceover. Use when asked for "today's package", "tomorrow's reels", a jobs reel, a series (Part 1 / Part 2), a company reel or an MNC reel.
---

# Zero Job Update: daily package

Output: the day folder `studio/<YYYY-MM-DD>/` (the date is only the folder name for ordering).
You write `_source/day.json` and `_source/research.md`; `studio.py build` makes everything else:
motion graphics, karaoke captions, background music, sound effects, covers, VO scripts, social captions, checklist.
**The user only records the voiceover (Hinglish) and posts manually. Never post anything.**

## House rules (learned from the user)
- **No dates anywhere in the videos, captions or zip name.** Content must stay evergreen. The top-right pill
  shows the series or format instead: `<b>PART 1</b> · 10 EASY JOBS`, `<b>COMPANY</b> DECODED`, `<b>JOB MAP</b> · VADODARA`.
- Do not copy the format of the user's old ad reels. Reuse only the brand: logo (`brand/logo.svg`),
  logo sting (`brand/intro_eruption.mp4`, auto-added as outro) and the palette in `brand/brand-guide.html`.
- High-CTR design: the hook is the first frame (big number or bold question, ≤ 6 words), payoff promised
  in the sub-line, one idea per scene, a save/share/comment ask at the end.
- Series ("Part 1 / Part 2"): Part 1 ends with a `next` teaser scene (blurred upcoming items + "comment PART 2");
  Part 2 opens with "Part 1 profile pe hai". Make both parts on the same day.
- Five reels a day. Typical mix: 1–2 job reels (roundup or easy-jobs series), 1–2 Company Decoded, 1 MNC/industry/job-map.

## 1. Research (web search)
- Job roundups: **entry-level / fresher openings in Vadodara** from the last ~30 days. Prefer employers' careers
  pages, then Unstop, Indeed, Naukri, LinkedIn, Glassdoor, Internshala, apna, WorkIndia, Jobhai.
  Capture company, role, eligibility, salary, 3 JD points, official apply route, posted date, source URL.
- Easy-job / category reels: use advertised **ranges** from several listings; show a conservative range, always "approx".
- Company reels: what they make, Vadodara plant/office, size, revenue, typical entry routes, skills, official careers page.
  When sources disagree (employee counts etc.) show the safer figure and say "approx".
- **Contact = official apply route only.** Never copy personal phone numbers or HR names from data brokers.
- Skip closed drives, experienced-only roles, anything asking candidates for money.
- Don't repeat content already in an earlier `studio/*/_source/day.json` unless it changed.
- Write `_source/research.md` with every source link, the evidence per number, and a ☐ verify box per item.
- Job boards often can't be fetched from the cloud; use search results and mark the item for the user to verify.

## 2. Write `day.json`
Copy the latest `studio/*/_source/day.json`. Top level: `date`, `name` (used for the zip name), `captions` (true), `videos`.
Per video: `id` (`v<n>-<slug>`), `label`, `pill`, `mood` (music: `bright` jobs, `drive` companies, `warm` explainers),
`palette` (3 brand colours for the background glow), `foot`, `coverAt` (s, after the hook has settled), `scenes`, `social`.

Scene types (`engine/engine.js` → `T`):
| type | use | key fields |
|---|---|---|
| hook | first scene | `kicker`, `big` (giant number, slams in with impact), `title`, `sub` |
| gig | easy job card | `n`, `of`, `icon` (emoji), `title`, `tag`, `pay` [k from, k to] (counts up), `payNote`, `ease` 1–5, `easeLabel`, `rows` [[emoji, label, text]×3] |
| job | real opening | `n`, `of`, `status`, `company`, `role`, `chips` (first = salary), `jd` (3), `apply` |
| stats | numbers | `items` [{`count` or `v`, `l`}] ×4 (years like 1962 are not comma-formatted) |
| list | 3–4 points | `items` [{`icon`, `t`, `d`}] |
| steps | how-to | `items` [{`t`, `d`}] ×3 |
| skills | chips | `items` [text], `sub` |
| skillmap | who → what | `items` [{`k`, `v`}] ×3–4 |
| companies | MNC grid | `items` [{`name`, `ind`, `what`}] |
| next | series teaser | `items` [{`n`, `t`}] (shown blurred), `sub` (the comment ask) |
| cta | last scene | `title`, `dm` |
- Markup: `*orange*`, `_periwinkle_`, `~red~`, `<b>bold</b>`, `\n` line break.
- **VO**: Hinglish in Roman script, punchy, ≤ 22 words per card scene, ≤ 60 s per reel (`build --no-render` prints lengths).
  Numbers the way they're spoken ("barah se atharah hazaar"). The VO text is also the on-screen karaoke caption,
  so write it exactly as it should be read.
- `social`: hook line, the facts with "approx", anti-scam line, Save / Share / Comment ask, 6–8 hashtags, YT title with #Shorts. No dates.

## 3. Build
```bash
python3 studio.py build <date> --no-render                                      # durations
node engine/render.mjs studio/<date>/_source/<id>/spec.json --preview 2.4,12    # look at frames (Read the PNGs)
python3 studio.py build <date>                                                   # render all (~5 min per minute of video, 2 at a time)
python3 studio.py pack <date>                                                    # zip (named after day.json "name")
```
Check preview frames of every new scene type before rendering everything; delete the preview PNGs after.
Build output per reel: `03_Visuals/<n>-<slug>.mp4` (graphics + music + SFX, no voice), `_cover.jpg`,
`03_Visuals/stems/*_music.m4a` + `*_sfx.m4a` (for CapCut users), `02_Scripts/*_VO.md`, `07_Captions/*.txt`.

### Sound (all generated by `engine/audio.py`, royalty-free, no licences)
- Music: synthesized per reel in its `mood`, exactly the reel's length, fades before the logo sting.
- SFX are placed automatically from the animation (`cues.json` written by render.mjs): whoosh on every scene wipe,
  impact + camera shake on the hook's big number, pops on chips/cards, ticks on counting numbers, blips on the
  ease meter, ding on the final ask. Override per element with `data-sfx` in a template.
- The user can drop their own track in `05_Music/`; it replaces the built-in music at mix time.

## 4. After the user records ("mix today's reels")
The user drops clips in `04_Voiceover/` (`<reel>-<scene>.m4a`, or one take `<reel>.m4a`). Run `python3 studio.py mix <date>`:
it measures each clip (length + where speech starts/ends), re-times scenes and captions to the voice, re-renders,
and mixes voice + SFX + ducked music at -14 LUFS into `06_Final/`. Report any reel skipped for missing clips.
If the user changed the wording a lot, update the scene's `vo` so captions match, then mix again.
If a job is closed, replace it in day.json and `build --only <id>`.
