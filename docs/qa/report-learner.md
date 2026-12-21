# QA report: English beginner, laptop (1366x900), full learning journey

Site: https://kathakaar-writers-school.netlify.app (tested 2026-12-21, Chromium via Playwright). Scripts: `t1.js` … `t9.js` in this folder. Screenshots are in this folder.

Coverage: first visit and intro, home, all 37 nav routes, all 17 tracks x 3 level tabs (255 modules were checked for structure: steps, examples, Fix it pair with exactly one correct answer, self-check, quiz with exactly one correct answer, references, plus every internal `#/` reference link), module interactions, level check, track quiz, planner and calendar export (.ics, .txt, print to PDF in both themes), weekly tasks, sprint, desk with Language Lens, Beat Board, Qalam Saathi, settings (theme, fonts, name), backup export, import and reset, reload persistence, streak and level-up.

No JS errors on any normal route. All 255 modules are complete. All internal module links resolve. Each route rendered in about 360–420 ms.

## Issues

| # | Severity | Page/route | Steps to reproduce | Expected | Actual | Screenshot | Likely cause |
|---|---|---|---|---|---|---|---|
| 1 | blocker | #/me | Settings, then "Reset all", then OK | Fresh state, page re-renders | `TypeError: Cannot read properties of undefined (reading 'read')`. The page stays as it was, and the top bar still shows the old XP (55 XP). Going to #/desk afterwards throws `(reading 'desk')` and the view does not change. Only a manual reload recovers. | 34-after-reset.png | app.js:668 sets `S=blank()`, but `blank()` (app.js:13) has no `font`. `S.font` is only initialised once at boot (app.js:1179). |
| 2 | major | all pages (bottom-right) | Click the "Qalam Saathi" floating button | The guide panel opens | The Netlify badge iframe (`#nl-badge-frame`, "Powered by Netlify") sits on top of the button. `elementFromPoint` at the button's centre returns the iframe, and a normal click times out. Only the button's far-right edge can be clicked. | 01-intro.png, r__track_story.png, 33-track-light.png | Badge injected by Netlify. Either turn the badge off in the Netlify site settings or move `#qsBtn` up or left. |
| 3 | major | #/planner → "Wall calendar → PDF" | Default night theme. Create a plan, click Wall calendar → PDF, and turn on "Background graphics" as the on-page tip says | White printable calendar | Every page prints dark navy with dark text, which is unreadable. Light (paper) theme prints correctly. | calhi-2.png vs callight-2.png, calendar.pdf | index.html:176 `[data-theme="dark"] body{background:…}` is more specific than the print rule `body{background:#fff}` (index.html:275). Card and cell colours also inherit the dark-theme variables. |
| 4 | major | #/weekly, #/works, #/readroom | Tick a task, untick it, tick it again | XP is awarded once | +15 XP on every re-tick. Unticking a task in a completed week and re-ticking it gives "Perfect week" +50 again (measured: 240 → 305 XP). Unticking never takes XP back. | 12-weekly.png | app.js:457, 333, 736: `if (c.checked) addXP(...)` with no "already awarded" key. Module quizzes and Fix it already use `S.ticks` guards correctly. |
| 5 | major | #/track/* | Mark a module complete, or finish all 5 Beginner modules | Header "x/15 modules", header bar and level tab "x/5 done" update | Header and tab counts stay stale until the next render. After completing the whole Beginner level, the header said 1/15 and the tab said 1/5 while the sidebar said 33% and the +60 level bonus had fired. | 21-module-after-interact.png | app.js:276-282: the complete handler updates only the button and the sidebar (`renderSide`), not `.lvtabs`/`.thead`. |
| 6 | major | #/planner | Set a start date that is not a Monday (e.g. Saturday) | Week 1 starts on that day with lesson 1 | Week 1's dates before the start are dropped and the remaining Sat/Sun are rest days. Lesson 1 ("What a story really is") never appears as a task, and the weekly page opens at "Week 2 of 8". | 10-planner-made.png, dl-kagaz-qalam-dawaat-plan.txt | app.js:151-172: weeks are anchored to `monday(start)`. Day index `d` decides active/rest, so a late-week start only gets the rest days. |
| 7 | major | #/me → Import backup | Import any JSON object that is not a backup, e.g. `{"xp":"lots","done":5}` | File rejected, progress untouched | Toast says "That file isn't a backup from this app", but the data is already saved: the top bar shows "lots XP" after reload. A valid but older backup replaces everything without asking first. | — | app.js:667: `S=Object.assign(...)` and `save()` run before `go()` throws. There is no shape validation and no confirm. |
| 8 | minor | #/tests (sprint) | Start a sprint, type, open another page, come back | Sprint continues or you get a warning | The timer stops and the text is lost without warning | — | app.js:98 `stopSprint()` on every route change. The text is not kept. |
| 9 | minor | #/tests (sprint) | Start, then immediately Finish now with 0 words, then Save | No XP for an empty sprint | "0 words", save is allowed, +30 XP, and an empty entry is added to the portfolio | — | app.js:508-514 |
| 10 | minor | #/planner | Click "Wall calendar → PDF" repeatedly | XP once | +10 XP every click | — | app.js:426 |
| 11 | minor | header / home | Last activity 11 days ago, open the app | Streak shows 0 or "broken" | Shows 🔥9 (the stale count) on home, sidebar and emblem stars until the next XP action resets it to 1 | — | Streak is only recomputed in `touchStreak` (app.js:55) on XP. It is not checked on load. |
| 12 | minor | #/track/* modules | Answer Fix it or Quick check, then reload | Shows the answer you gave | The answered state is gone and the buttons can be clicked again (XP is guarded correctly). The learner can't see what they already got right or wrong. | — | app.js:1133-1143 store only correct answers in `S.ticks` and never restore the UI. |
| 13 | minor | #/track/* | Click "Where should I start?", tick boxes, Show my level | Time to read the advice | The modal closes by itself after 1.6 s. The pick is also saved permanently in `S.lvPick`, so in every new session the track reopens on that level, even after the level is finished. | 22-placement.png | app.js:1160, curLevel app.js:1030 |
| 14 | minor | #/track/story Advanced tab | Open the Advanced tab | Module numbering is consistent | The circle shows "6" while the badge says "Advanced · Module 1/5" | — | modCard uses `i+1` for `.num` |
| 15 | minor | #/weekly | Tick a day | "0/7 done" counter updates | The counter stays at 0/7 until re-render | 12-weekly.png | app.js:457 doesn't refresh the count |
| 16 | minor | #/weekly "Open lesson →" | Click it | Opens that week's module | Opens the top of the track (on whatever level tab is current). The learner has to find the module by hand. | — | VIEWS.weekly links `#/track/${w.tid}` without a module index |
| 17 | minor | #/track/nope | Unknown track id in the URL | Home or a not-found page, no error | Home renders, but a pageerror is thrown: `Cannot read properties of undefined (reading 'mods')` | — | app.js:273 `AFTER.track` doesn't check `T[id]` |
| 18 | minor | #/me "Download portfolio" | Write in a Method (Atlas) or Forms exercise | The download includes everything shown on the page | The page lists method/form entries (`m:`/`f:` keys), but the downloaded .txt skips them | — | app.js:669-671 handles only `T[t]` keys |
| 19 | polish | everywhere after XP | Earn XP | — | The "A first line to open your day" card covers the middle of the content for about 4 s (it hid tasks on Weekly). It and the ink sparkle are not hidden in print, so they can end up in the calendar PDF. | 12-weekly.png, callight-2.png | index.html:259 `.kq-scroll` has no print rule (only `#qsBtn` and `#qsPanel` are hidden at index.html:341) |
| 20 | polish | #/weekly | Look at the checkboxes | Same size | Days with long task text have shrunken checkboxes | 12-weekly.png | flex shrink on `input` inside `.day` |
| 21 | polish | #/tests quiz tabs | — | Distinct icons | 🎞️ is used for both Microdrama and Short, and 🎥 for both Documentary and Content | 23-track-quiz.png | track icons in data.js |
| 22 | polish | home | — | Consistent terms | "0/255 lessons" next to "15 in-depth modules". The "TODAY" label appears even with no plan. There is no name or onboarding step on first visit (the name can only be set in Planner or Settings, so the greeting stays "Namaste, writer"). | 02-home-top.png | VIEWS.home |
| 23 | polish | all | — | No horizontal scroll | The document is 1 px wider than the viewport on most pages (`scrollWidth` 1367) | — | `#view.turn` animation or scrollbar rounding |

Counts: blocker 1, major 6, minor 11, polish 5.

## What worked well
- No JS errors across all 37 routes in normal use. Pages render in about 0.4 s. First load took about 0.8 s.
- Content is complete: all 17 tracks x 3 levels x 5 modules have every section filled in. Each Fix it has exactly one stronger option and each quiz has exactly one correct answer. All 40+ internal cross-links resolve.
- Module XP guards: Fix it and Quick check give XP once. "Mark complete" can't be farmed. The +60 level bonus and the sidebar % work.
- Reload persistence: exercise text, self-check boxes, completion, plan, weekly ticks, quiz best score, theme, fonts and name all survive a reload.
- Planner: validation ("Pick at least one track"), .ics (valid VCALENDAR with escaped commas) and .txt export work. Print in paper theme gives a clean poster plus monthly calendar pages.
- Track quiz scoring, best score, and the personal-best-only XP rule work. The level-up intro ("Shishya → Lekhak") fires correctly.
- Language Lens analyser gives sensible output (sentence length per format, end-focus words, repetition, negations, passives, stock phrases). Fountain preview, logline builder and Beat Board export work.
- Backup export and import round-trip restores XP, name and work.
- Qalam Saathi answers well and handles nonsense gracefully (once you can open it).

## UX suggestions
1. Add a 10-second first-visit onboarding step: name, pick 1–2 tracks, then "Create my plan" or "Just explore". Right now a beginner lands on 37 nav items.
2. Force light colours in `@media print` (or set `data-theme=light` while printing) and hide all floating overlays.
3. Re-render the track header and tabs after "Mark complete". Show a small "Level complete → go to Advanced" call to action when a level is finished.
4. Remember the answer chosen in Fix it and Quick check, and show "You got 4/5 quick checks right" per level.
5. Make "Open lesson" on Weekly and Home deep-link to the module (e.g. `#/track/story?m=3`, auto-open and scroll to it, switching level tab).
6. Anchor plans to the actual start day, or snap the start to the next Monday with a note.
7. Award checkbox XP once per item (`S.ticks["xp:"+key]`). Warn before leaving a running sprint, or keep the draft in sessionStorage.
8. Validate imported backups (`typeof xp==="number"`, `done` is an object), confirm before overwriting, and save only after the new state renders.
9. Move the Saathi button above the Netlify badge, or turn the badge off.
10. Let the level-check modal stay open with a "Go to this level" button instead of auto-closing.
